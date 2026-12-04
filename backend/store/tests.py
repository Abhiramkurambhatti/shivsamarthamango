import uuid
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .delivery import MAHARASHTRA_PINS
from .models import Product, Order, PetiPack


class StoreRegression(APITestCase):
    def setUp(self):
        self.product = Product.objects.create(name="QA fruit", price=100, stock_quantity=5)
        self.payload = dict(customer_name="QA fixture", phone="9000000000", address="Test street",
                            city="Mumbai", pincode="400001", items=[dict(product_id=self.product.pk,
                            quantity=2, unit="box")], subtotal=200)

    def submit(self, **headers):
        return self.client.post("/api/orders/", self.payload, format="json", **headers)

    def test_directory(self):
        for pin in MAHARASHTRA_PINS:
            self.assertRegex(pin, r"^[1-9][0-9]{5}$")
        for pin in ["400001","411038","416612","415612","440001","416003","422001","416613"," 400001 ","४००००१"]:
            with self.subTest(pin=pin):
                self.assertEqual(self.client.get("/api/delivery/availability/", {"pincode":pin}).data["status"], "available")

    def test_unavailable(self):
        for pin in ["560001","110001","999999"]:
            self.assertEqual(self.client.get("/api/delivery/availability/", {"pincode":pin}).data["status"],"unavailable")
            self.payload["pincode"] = pin
            self.assertEqual(self.submit().status_code,400)

    def test_malformed(self):
        for pin in ["","40000","4000011","abcdef"]:
            self.assertEqual(self.client.get("/api/delivery/availability/", {"pincode":pin}).status_code,400)

    def test_customer_fields(self):
        for field in ["customer_name","phone","address","city","pincode"]:
            with self.subTest(field=field):
                original=self.payload[field]
                self.payload[field]=""
                self.assertEqual(self.submit().status_code,400)
                self.payload[field]=original

    def test_checkout_retry_and_tracking(self):
        headers={"HTTP_IDEMPOTENCY_KEY":str(uuid.uuid4())}
        first=self.submit(**headers)
        self.assertEqual(first.status_code,201,first.data)
        self.assertEqual(self.submit(**headers).data["order_number"],first.data["order_number"])
        self.assertEqual(Order.objects.count(),1)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity,3)
        self.assertEqual(self.client.post("/api/orders/track/", {"number":first.data["order_number"],"phone":self.payload["phone"]}).data["status"],"new")

    def test_insufficient_stock_rolls_back(self):
        self.payload["items"] *= 3
        self.assertEqual(self.submit().status_code,400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity,5)
        self.assertFalse(Order.objects.exists())

    def test_changed_price(self):
        self.payload["subtotal"]=199
        self.assertEqual(self.submit().status_code,400)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity,5)

    def test_peti(self):
        pack=PetiPack.objects.filter(active=True).first()
        self.payload.update(items=[dict(product_id=-pack.pk,quantity=1,unit="peti")],subtotal=pack.price)
        self.assertEqual(self.submit().status_code,201)

    def test_public_catalogue_search(self):
        self.assertEqual(len(self.client.get("/api/products/", {"search":"QA fruit"}).data),1)

    def test_staff_crud_and_cancellation(self):
        order=self.submit().data
        user=get_user_model().objects.create_user("qa-staff",password="fixture-only",is_staff=True)
        token=self.client.post("/api/admin/login/",{"username":user.username,"password":"fixture-only"}).data["token"]
        self.client.cookies.clear()
        self.client.credentials(HTTP_AUTHORIZATION="Bearer "+token)
        url="/api/products/"+self.product.slug+"/"
        self.assertEqual(self.client.patch(url, {"description":"QA"}).status_code,200)
        for _ in range(2):
            self.assertEqual(self.client.patch("/api/orders/%s/"%order["id"],{"status":"cancelled"}).status_code,200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity,5)
        self.assertEqual(self.client.delete(url).status_code,204)
        self.assertEqual(self.client.post("/api/admin/logout/").status_code,200)
        self.assertNotEqual(self.client.get("/api/admin/verify/").status_code,200)

    def test_permission_policy(self):
        from .views import ProductViewSet,OrderViewSet,EnquiryViewSet,admin_summary,upload_product_image
        from rest_framework.permissions import IsAdminUser
        for cls in [ProductViewSet,OrderViewSet,EnquiryViewSet]:
            view=cls()
            view.action="destroy"
            self.assertIsInstance(view.get_permissions()[0],IsAdminUser)
        for view in [admin_summary,upload_product_image]:
            self.assertIn(IsAdminUser,view.cls.permission_classes)

    def test_contact_and_staff_followup(self):
        response=self.client.post("/api/enquiries/",dict(name="QA fixture",phone="9000000000",message="Test message"))
        self.assertEqual(response.status_code,201)
        self.client.force_authenticate(get_user_model().objects.create_user("manager",is_staff=True))
        url="/api/enquiries/%s/"%response.data["id"]
        self.assertEqual(self.client.patch(url,{"notes":"QA follow-up","status":"resolved"}).data["status"],"resolved")
        self.assertEqual(self.client.get("/api/admin/summary/").status_code,200)

    def test_product_creation_and_stock(self):
        self.client.force_authenticate(get_user_model().objects.create_user("manager",is_staff=True))
        response=self.client.post("/api/products/",dict(name="Fixture crate",price="900.00",stock_quantity=3),format="json")
        self.assertEqual(response.status_code,201,response.data)
        url="/api/products/"+response.data["slug"]+"/"
        self.assertEqual(self.client.post(url+"update_stock/",{"stock_quantity":7}).data["stock_quantity"],7)
        self.assertFalse(self.client.post(url+"toggle_active/").data["is_active"])
        self.assertEqual(self.client.get(url).data["stock_quantity"],7)

    def test_image_upload(self):
        from tempfile import TemporaryDirectory
        from pathlib import Path
        from io import BytesIO
        from PIL import Image
        from django.core.files.uploadedfile import SimpleUploadedFile
        self.client.force_authenticate(get_user_model().objects.create_user("uploader",is_staff=True))
        image=BytesIO()
        Image.new("RGB",(4,4)).save(image,format="PNG")
        with TemporaryDirectory() as directory, self.settings(BASE_DIR=Path(directory)/"backend",MEDIA_ROOT=Path(directory)/"media"):
            response=self.client.post("/api/upload/image/", {"file":SimpleUploadedFile("fixture.png",image.getvalue(),content_type="image/png")})
            self.assertEqual(response.status_code,200,response.data)
            self.assertTrue((Path(directory)/"frontend/public"/response.data["url"].lstrip("/")).is_file())
