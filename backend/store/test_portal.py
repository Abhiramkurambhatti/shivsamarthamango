import secrets
from django.core import mail
from django.test import override_settings
from django.core.cache import cache
from django.contrib.sessions.models import Session
from django.utils.timezone import now
from rest_framework.test import APITestCase, APIClient
from .models import Product, Order, PortalMember, PortalEvent
from .portal import User


class PortalTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient(enforce_csrf_checks=True)
        self.password = secrets.token_urlsafe(20)
        self.owner = self.user("owner", is_superuser=True, is_staff=True)
        self.item = Product.objects.create(name="Orchard", price=100)
        self.order = Order.objects.create(customer_name="Delivery", status="confirmed", subtotal=200)
        self.url = f"/api/orders/{self.order.pk}/"
        self.product = f"/api/products/{self.item.slug}/"

    def user(self, name, **kwargs):
        return User.objects.create_user(name, email=name+"@example.org", password=self.password, **kwargs)

    def csrf(self):
        self.client.credentials(HTTP_X_CSRFTOKEN=self.client.get("/api/admin/session/").data["csrf"])

    def signin(self, user, status=200):
        self.csrf()
        r = self.client.post("/api/admin/login/", {"email":user.email, "password":self.password})
        self.assertEqual(r.status_code, status, r.data)
        if status == 200:
            self.client.credentials(HTTP_X_CSRFTOKEN=r.data["csrf"])
            self.assertNotIn("token", r.data)

    def test_session(self):
        self.assertEqual(self.client.post("/api/admin/login/").status_code,403)
        self.signin(self.owner)
        self.assertEqual(self.client.get("/api/admin/summary/").status_code,200)
        self.client.credentials()
        self.assertEqual(self.client.patch(self.product, {"price":101}).status_code,403)
        self.csrf()
        cookie = self.client.cookies["farm_session"].value
        self.assertEqual(self.client.post("/api/admin/logout/").status_code,200)
        self.client.cookies["farm_session"] = cookie
        self.assertEqual(self.client.get("/api/admin/summary/").status_code,403)
        self.signin(self.owner)
        Session.objects.update(expire_date=now())
        self.assertEqual(self.client.get("/api/admin/summary/").status_code,403)

    def test_denied_and_limits(self):
        self.signin(self.user("customer"),403)
        self.signin(self.user("unassigned",is_staff=True),403)
        for path in ("orders/", "enquiries/", "products/?all=true", "admin/summary/", "admin/team/", "admin/events/", "admin/packs/", "admin/guides/", "admin/pins/"):
            self.assertEqual(self.client.get("/api/"+path).status_code,403,path)
        self.assertEqual(self.client.post(self.product+"update_stock/", {"stock_quantity":5}).status_code,403)
        for i in range(7):
            result=self.client.post("/api/admin/login/", {"username":"invalid","password":"wrong"})
            self.assertEqual(result.status_code, 401 if i<6 else 429)

    def test_staff(self):
        user=self.user("staff")
        staff=PortalMember.objects.create(user=user,role="STAFF")
        self.signin(user)
        self.assertEqual(self.client.get(self.url).status_code,404)
        staff.orders.add(self.order)
        self.assertNotIn("subtotal",self.client.get(self.url).data)
        self.assertEqual(self.client.patch(self.url,{"status":"processing"},format="json").status_code,200)
        self.assertEqual(self.client.patch(self.url,{"status":"cancelled"}).status_code,403)
        self.assertEqual(self.client.post("/api/admin/team/").status_code,403)
        self.assertEqual(self.client.patch(self.product,{"price":500}).status_code,403)
        self.assertEqual(self.client.get("/api/enquiries/").status_code,403)

    def test_manager(self):
        user=self.user("manager")
        member=PortalMember.objects.create(user=user,role="MANAGER")
        self.signin(user)
        self.assertEqual(self.client.patch(self.product,{"stock_quantity":1},format="json").status_code,404)
        member.products.add(self.item)
        self.assertEqual(self.client.patch(self.product,{"stock_quantity":2},format="json").status_code,200)
        self.assertEqual(self.client.patch(self.product,{"price":500},format="json").status_code,403)
        self.assertEqual(self.client.get("/api/admin/packs/").status_code,403)
        member.content=True
        member.save()
        self.assertEqual(self.client.get("/api/admin/packs/").status_code,403)
        member.pricing=True
        member.save()
        self.assertEqual(self.client.patch(self.product,{"price":500},format="json").status_code,200)
        self.assertEqual(self.client.get("/api/admin/packs/").status_code,200)
        self.assertTrue(PortalEvent.objects.filter(action__contains="price").exists())
        self.assertEqual(self.client.get("/api/admin/events/").status_code,403)

    @override_settings(PORTAL_ORIGIN="https://shop.example.org")
    def test_invite_and_reset(self):
        self.signin(self.owner)
        path="/api/admin/team/"
        res=self.client.post(path,dict(role="STAFF",email="team@example.org",active=True,orders=[self.order.pk]),format="json")
        self.assertEqual(res.status_code,200,res.data)
        self.assertTrue(res.data["invited"])
        self.client.post("/api/admin/logout/")
        self.csrf()
        uid,token=mail.outbox[-1].body.split("#reset=")[1].split(".")
        payload=dict(uid=uid,token=token,password=self.password)
        for expected in (200,400):
            self.assertEqual(self.client.post("/api/admin/reset/",payload).status_code,expected)
        self.signin(User.objects.get(pk=uid))
        old=self.client.cookies["farm_session"].value
        self.client.cookies.clear()
        self.signin(self.owner)
        updated=self.client.patch(path,dict(id=res.data["id"],active=False,role="MANAGER"),format="json")
        self.assertEqual(updated.status_code,200,updated.data)
        self.client.cookies["farm_session"]=old
        self.assertEqual(self.client.get("/api/orders/").status_code,403)

    @override_settings(PORTAL_ORIGIN="https://shivsamarthhapus.vercel.app")
    def test_forgot_password_email(self):
        self.csrf()
        path = "/api/admin/forgot/"
        unknown = self.client.post(path, {"email": "missing@example.org"})
        self.assertEqual(len(mail.outbox), 0)
        known = self.client.post(path, {"email": self.owner.email})
        self.assertEqual(known.status_code, 200)
        self.assertEqual(unknown.data, known.data)
        self.assertEqual(len(mail.outbox), 1)
        message = mail.outbox[0]
        self.assertEqual(message.to, [self.owner.email])
        self.assertIn("https://shivsamarthhapus.vercel.app/admin#reset=", message.body)
        uid, token = message.body.split("#reset=")[1].strip().split(".")
        self.assertEqual(uid, str(self.owner.pk))
        self.password = secrets.token_urlsafe(20)
        payload = dict(uid=uid, token=token, password=self.password)
        for expected in (200, 400):
            self.assertEqual(self.client.post("/api/admin/reset/", payload).status_code, expected)
        self.signin(self.owner)
