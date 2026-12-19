from rest_framework import serializers
from .models import Product, Order, Enquiry

class ProductSerializer(serializers.ModelSerializer):
    def validate(self, attrs):
        def value(key):
            return attrs.get(key, getattr(self.instance, key, None))

        if value("category") == "kaju":
            if not value("weight_kg") or value("weight_kg") <= 0 or value("price") <= 0:
                raise serializers.ValidationError("Enter positive pack weight and price.")
            attrs.update(available_units=["pack"], unit_prices={})
            if Product.objects.filter(category="kaju", name__iexact=value("name"),
                                      weight_kg=value("weight_kg")).exclude(pk=getattr(self.instance, "pk", None)).exists():
                raise serializers.ValidationError("This pack already exists.")
        elif value("category") in ("hapus", "other"):
            ranges = value("mango_ranges")
            if ranges is None and getattr(self.instance, "mango_ranges", None) is not None:
                raise serializers.ValidationError("Disable ranges individually.")
            if ranges is not None:
                if not isinstance(ranges, list):
                    raise serializers.ValidationError("Invalid mango ranges.")
                active = []
                rates = []
                for r in ranges:
                    if (not isinstance(r, dict) or type(r.get("active")) is not bool
                            or type(r.get("low")) is not int or type(r.get("high")) is not int
                            or not 0 < r["low"] < r["high"]):
                        raise serializers.ValidationError("Enter increasing whole grams for each range.")
                    rate = r.get("price")
                    if rate is not None and (type(rate) not in (float, int) or not 0 < rate < 100000000 or round(rate, 2) != rate):
                        raise serializers.ValidationError("Enter a positive price with at most two decimals or leave it blank.")
                    if r["active"]:
                        if rate is not None:
                            rates.append(rate)
                        if any(r["low"] < hi and r["high"] > lo for lo, hi in active):
                            raise serializers.ValidationError("Active mango ranges overlap.")
                        active.append((r["low"], r["high"]))
                attrs["available_units"] = ["dozen"] if rates else []
                if rates:
                    attrs["unit_prices"] = {**(value("unit_prices") or {}), "dozen": min(rates)}
                    attrs["price"] = min(rates)
        return attrs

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
