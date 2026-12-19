import uuid
from django.db import models
from django.utils.text import slugify

class Product(models.Model):
    CATEGORY_CHOICES = [("hapus", "Hapus"), ("other", "Other mango"), ("gift", "Gift box"), ("kaju", "Kaju")]
    name = models.CharField(max_length=180)
    name_mr = models.CharField(max_length=180, blank=True)
    slug = models.SlugField(unique=True, blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="hapus")
    description = models.TextField(blank=True)
    description_mr = models.TextField(blank=True)
    weight_kg = models.DecimalField(max_digits=6, decimal_places=2, default=5)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    compare_at_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    stock_quantity = models.PositiveIntegerField(default=0)
    image_url = models.CharField(max_length=500, blank=True)
    images = models.JSONField(default=list, blank=True, help_text='List of photo URLs for gallery slider')
    available_units = models.JSONField(default=list, blank=True, help_text='List of allowed units, e.g. ["box","dozen","kg","500g","grams"]')
    mango_ranges = models.JSONField(null=True, blank=True)
    unit_prices = models.JSONField(default=dict, blank=True, help_text='Per-unit pricing, e.g. {"dozen": 2400, "grams": 600}')
    is_featured = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
            if self.category == "kaju":
                self.slug = f"kaju-{self.slug[:33]}-{int(self.weight_kg * 1000)}g"
        if not self.images and self.image_url:
            self.images = [self.image_url]
        elif self.images and not self.image_url:
            self.image_url = self.images[0]
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name

class Order(models.Model):
    STATUS_CHOICES = [
        ("new", "New"), ("confirmed", "Confirmed"), ("processing", "Processing"),
        ("shipped", "Shipped"), ("completed", "Completed"), ("cancelled", "Cancelled"),
    ]
    PAYMENT_CHOICES = [("whatsapp", "WhatsApp")]
    order_number = models.CharField(max_length=24, unique=True, blank=True)
    customer_name = models.CharField(max_length=160)
    phone = models.CharField(max_length=20)
    email = models.EmailField(blank=True)
    address = models.TextField()
    city = models.CharField(max_length=100)
    pincode = models.CharField(max_length=10)
    items = models.JSONField(default=list)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES, default="whatsapp")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    notes = models.TextField(blank=True)
    courier_name = models.CharField(max_length=100, blank=True)
    tracking_number = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.order_number:
            import uuid
            self.order_number = "SSH-" + uuid.uuid4().hex[:8].upper()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.order_number

class Enquiry(models.Model):
    whatsapp_sender = models.CharField(max_length=32, unique=True, null=True, editable=False)
    STATUS_CHOICES = [
        ("new", "New"),
        ("in_progress", "In Progress"),
        ("resolved", "Resolved"),
    ]
    name = models.CharField(max_length=160)
    phone = models.CharField(max_length=20, blank=True)
    email = models.EmailField(blank=True)
    subject = models.CharField(max_length=200, blank=True)
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="new")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name


class WhatsAppMessage(models.Model):
    message_id = models.CharField(max_length=255, unique=True)
    enquiry = models.ForeignKey(Enquiry, on_delete=models.CASCADE, related_name="whatsapp_messages")
    sent_at = models.PositiveBigIntegerField()
    body = models.TextField()

    class Meta:
        ordering = ["sent_at", "pk"]


class PetiPack(models.Model):
    nameEn = models.CharField("English name", max_length=160)
    nameMr = models.CharField("Marathi name", max_length=160)
    price = models.PositiveIntegerField("Selling price (₹)")
    weightKg = models.FloatField("Packed weight (kg)", default=3.5)
    originalPrice = models.PositiveIntegerField("Original price (₹)")
    weight = models.CharField("Weight range", max_length=60)
    boxTypeEn = models.CharField("English packaging label", max_length=160)
    boxTypeMr = models.CharField("Marathi packaging label", max_length=160)
    grade = models.CharField(max_length=80, default="Grade A+ (250g+)")
    popular = models.BooleanField(default=False)
    active = models.BooleanField(default=True)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["position", "pk"]

    def __str__(self):
        return self.nameEn


class HapusGuideEntry(models.Model):
    title_en = models.CharField(max_length=160)
    title_mr = models.CharField(max_length=160)
    body_en = models.TextField()
    body_mr = models.TextField()
    image = models.CharField("Image path or URL", max_length=500)
    position = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["position", "pk"]

    def __str__(self):
        return self.title_en


class DeliveryPin(models.Model):
    from django.core.validators import RegexValidator
    pincode = models.CharField(max_length=6, unique=True, validators=[
        RegexValidator(r"^[1-9][0-9]{5}$", "Enter a six-digit Indian PIN code.")
    ])
    available = models.BooleanField(default=True)

    def __str__(self):
        return self.pincode


class ProductPhoto(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    content = models.BinaryField()


class PortalMember(models.Model):
    user = models.OneToOneField("auth.User", on_delete=models.CASCADE, related_name="membership")
    role = models.CharField(max_length=8, choices=[("MANAGER", "Manager"), ("STAFF", "Staff")])
    products = models.ManyToManyField(Product, blank=True)
    orders = models.ManyToManyField(Order, blank=True)
    pricing = models.BooleanField(default=False)
    content = models.BooleanField(default=False)
    revision = models.PositiveIntegerField(default=1)


class PortalEvent(models.Model):
    actor = models.ForeignKey("auth.User", on_delete=models.SET_NULL, null=True)
    action = models.CharField(max_length=180)
    target = models.CharField(max_length=100)
    created = models.DateTimeField(auto_now_add=True)
