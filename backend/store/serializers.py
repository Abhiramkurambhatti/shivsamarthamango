from rest_framework import serializers
from .models import Product, Order, Enquiry

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = "__all__"

class OrderSerializer(serializers.ModelSerializer):
    def validate_pincode(self, value):
        from .delivery import MAHARASHTRA_PINS
        value = value.strip().translate(str.maketrans("०१२३४५६७८९", "0123456789"))
        if value not in MAHARASHTRA_PINS:
            raise serializers.ValidationError("Delivery is available only to valid Maharashtra PIN codes.")
        return value

    def validate_phone(self, value):
        import re
        if not re.fullmatch(r"(?:\+91[ -]?)?[6-9][0-9]{9}", value.strip()):
            raise serializers.ValidationError("Enter a valid Indian mobile number.")
        return value.strip()

    class Meta:
        model = Order
        fields = "__all__"
        read_only_fields = ("order_number", "created_at")

class EnquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = Enquiry
        fields = "__all__"
        read_only_fields = ("created_at",)
