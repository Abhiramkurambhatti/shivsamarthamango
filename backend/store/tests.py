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

        endpoint = "/api/orders/track/"
        number = first.data["order_number"]
        summary = self.client.post(endpoint, {"number": "#" + number.lower()})
        self.assertEqual(set(summary.data), {"order_number", "created_at", "status"})
        self.assertEqual(summary.data["status"], "new")
        self.assertEqual(self.client.post(endpoint, {}).status_code, 400)
        self.assertEqual(self.client.post(endpoint, {"number": "invalid"}).status_code, 400)
        self.assertEqual(self.client.post(endpoint, {"number": "SSH-" + "F"*20}).status_code, 404)
        self.assertEqual(self.client.post(endpoint, {"number": number, "phone": "8111111111"}).status_code, 404)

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

    def test_kaju_packs_and_mixed_checkout(self):
        staff = get_user_model().objects.create_user("catalog-editor", is_staff=True,is_superuser=True)
        self.client.force_authenticate(staff)
        packs = []
        for weight in ("0.25", "0.50"):
            response = self.client.post("/api/products/", dict(
                name="QA cashews", category="kaju", weight_kg=weight,
                price="125.50", stock_quantity=3), format="json")
            self.assertEqual(response.status_code, 201, response.data)
            packs.append(response.data)
        self.assertNotEqual(packs[0]["slug"], packs[1]["slug"])
        self.client.force_authenticate(None)
        line = dict(product_id=packs[0]["id"], quantity=2, unit="dozen")
        self.payload["items"].append(line)
        self.payload["subtotal"] = 451
        self.assertEqual(self.submit().status_code, 400)
        line["unit"] = "pack"
        order = self.submit()
        self.assertEqual(order.status_code, 201, order.data)
        self.assertEqual(Product.objects.get(pk=packs[0]["id"]).stock_quantity, 1)
        self.assertEqual(Product.objects.get(pk=packs[1]["id"]).stock_quantity, 3)
        result = self.client.post("/api/orders/track/", {
            "number": order.data["order_number"], "phone": self.payload["phone"]})
        self.assertIn("250 g", result.data["items"][1]["name"])
        self.assertEqual(self.submit().status_code, 400)

    def test_peti(self):
        pack=PetiPack.objects.filter(active=True).first()
        self.payload.update(items=[dict(product_id=-pack.pk,quantity=1,unit="peti")],subtotal=pack.price)
        self.assertEqual(self.submit().status_code,201)

    def test_public_catalogue_search(self):
        self.assertEqual(len(self.client.get("/api/products/", {"search":"QA fruit"}).data),1)

    def test_owner_crud_and_cancellation(self):
        order=self.submit().data
        user=get_user_model().objects.create_user("qa-staff",password="fixture-only",is_staff=True,is_superuser=True)
        self.assertEqual(self.client.post("/api/admin/login/",{"username":user.username,"password":"fixture-only"}).status_code,200)
        url="/api/products/"+self.product.slug+"/"
        self.assertEqual(self.client.patch(url, {"description":"QA"}).status_code,200)
        for _ in range(2):
            self.assertEqual(self.client.patch("/api/orders/%s/"%order["id"],{"status":"cancelled"}).status_code,200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity,5)
        self.assertEqual(self.client.delete(url).status_code,204)
        self.assertEqual(self.client.post("/api/admin/logout/").status_code,200)
        self.assertEqual(self.client.get("/api/admin/verify/").status_code,403)

    def test_permission_policy(self):
        from .views import ProductViewSet,OrderViewSet,EnquiryViewSet,admin_summary,upload_product_image
        from .portal import Owner, Operations
        for cls in [ProductViewSet,OrderViewSet,EnquiryViewSet]:
            view=cls()
            view.action="destroy"
            self.assertIsInstance(view.get_permissions()[0],Operations)
        for view in [admin_summary,upload_product_image]:
            self.assertIn(Owner,view.cls.permission_classes)

    def test_contact_and_staff_followup(self):
        response=self.client.post("/api/enquiries/",dict(name="QA fixture",phone="9000000000",message="Test message"))
        self.assertEqual(response.status_code,201)
        self.client.force_authenticate(get_user_model().objects.create_user("manager",is_staff=True,is_superuser=True))
        url="/api/enquiries/%s/"%response.data["id"]
        self.assertEqual(self.client.patch(url,{"notes":"QA follow-up","status":"resolved"}).data["status"],"resolved")
        self.assertEqual(self.client.get("/api/admin/summary/").status_code,200)

    def test_product_creation_and_stock(self):
        self.client.force_authenticate(get_user_model().objects.create_user("manager",is_staff=True,is_superuser=True))
        response=self.client.post("/api/products/",dict(name="Fixture crate",price="900.00",stock_quantity=3),format="json")
        self.assertEqual(response.status_code,201,response.data)
        url="/api/products/"+response.data["slug"]+"/"
        self.assertEqual(self.client.post(url+"update_stock/",{"stock_quantity":7}).data["stock_quantity"],7)
        self.assertFalse(self.client.post(url+"toggle_active/").data["is_active"])
        self.assertEqual(self.client.get(url).data["stock_quantity"],7)

    def test_image_upload(self):
        from io import BytesIO
        from PIL import Image
        from django.core.files.uploadedfile import SimpleUploadedFile
        self.client.force_authenticate(get_user_model().objects.create_user("uploader",is_staff=True,is_superuser=True))
        image=BytesIO()
        Image.new("RGB",(4,4)).save(image,format="PNG")
        response = self.client.post("/api/upload/image/", {
            "file": SimpleUploadedFile("fixture.png", image.getvalue(), content_type="image/png")
        })
        self.assertEqual(response.status_code, 200, response.data)
        self.client.force_authenticate(None)
        photo = self.client.get(response.data["url"])
        self.assertEqual(photo.status_code, 200)
        self.assertEqual(photo["Content-Type"], "image/webp")
        self.assertEqual(Image.open(BytesIO(photo.content)).size, (4, 4))

    def test_mango_ranges_and_history(self):
        self.client.defaults["REMOTE_ADDR"] = "192.0.2.20"
        from .serializers import ProductSerializer
        rows = [dict(low=250, high=300, active=True, price=2200), dict(low=300, high=350, active=False)]
        editor = ProductSerializer(self.product, data=dict(
            mango_ranges=rows, unit_prices={"dozen": 2200, "kg": 400}), partial=True)
        self.assertTrue(editor.is_valid(), editor.errors)
        self.assertEqual(editor.save().available_units, ["dozen"])
        line = self.payload["items"][0]
        self.payload["subtotal"] = 4400
        for unit in ("kg", "grams", "box", "dozen"):
            line.update(unit=unit, fruit_range="300–350")
            self.assertEqual(self.submit().status_code, 400)
        line.update(fruit_range="250–300")
        self.assertEqual(self.submit().status_code, 201)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 3)
        rows[0]["active"] = False
        editor = ProductSerializer(self.product, data=dict(mango_ranges=rows), partial=True)
        self.assertTrue(editor.is_valid(), editor.errors)
        self.assertEqual(editor.save().available_units, [])
        self.assertEqual(self.submit().status_code, 400)
        order = Order.objects.get()
        self.assertIn("250–300", order.items[0]["name"])
        self.assertEqual(order.subtotal, 4400)

    def test_different_mango_rates(self):
        self.client.defaults["REMOTE_ADDR"] = "192.0.2.21"
        self.product.mango_ranges = [
            dict(low=150, high=250, active=True, price=1500),
            dict(low=250, high=350, active=True, price=2200),
            dict(low=350, high=450, active=True, price=None),
        ]
        self.product.available_units = ["dozen"]
        self.product.unit_prices = {"dozen": 1500}
        self.product.save()
        line = self.payload["items"][0]
        line.update(unit="dozen", fruit_range="350–450")
        self.payload["subtotal"] = 3000
        self.assertEqual(self.submit().status_code, 400)
        line["fruit_range"] = "250–350"
        self.assertEqual(self.submit().status_code, 400)
        self.payload["items"].append(dict(line, fruit_range="150–250", quantity=1))
        self.payload["subtotal"] = 5900
        self.assertEqual(self.submit().status_code, 201)
        self.assertEqual([i["price"] for i in Order.objects.get().items], [2200,1500])
