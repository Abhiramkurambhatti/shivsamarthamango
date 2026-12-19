from decimal import Decimal, ROUND_HALF_UP

from django.db.models import F
from rest_framework.exceptions import ValidationError

from .models import PetiPack, Product


def reserve_items(items):
    if not isinstance(items, list) or not items:
        raise ValidationError({"items": "Choose at least one product."})
    lines = []
    subtotal = Decimal(0)
    for item in items:
        if not isinstance(item, dict):
            raise ValidationError({"items": "Invalid item."})
        pk = item.get("product_id", item.get("id"))
        quantity = item.get("quantity", item.get("qty", 1))
        if type(pk) is not int or type(quantity) is not int or not 1 <= quantity <= 9999:
            raise ValidationError({"items": "Invalid product or quantity."})
        unit = item.get("unit", "box")
        if not isinstance(unit, str):
            raise ValidationError({"items": "Invalid unit."})
        if pk < 0:
            pack = PetiPack.objects.filter(pk=-pk, active=True).first()
            if not pack or unit != "peti":
                raise ValidationError({"items": "Peti unavailable."})
            name, price = pack.nameEn, Decimal(pack.price)
        else:
            product = Product.objects.filter(pk=pk, is_active=True).first()
            if not product:
                raise ValidationError({"items": "Product unavailable."})
            units = ["pack"] if product.category == "kaju" else product.available_units or ["box", "dozen", "kg", "grams"]
            fruit = ""
            if product.category in ("hapus", "other") and product.mango_ranges is not None:
                choices = {f"{r['low']}–{r['high']}": r["price"] for r in product.mango_ranges
                           if r["active"] and r.get("price")}
                fruit = item.get("fruit_range", next(iter(choices)) if len(choices) == 1 else None)
                if unit != "dozen" or unit not in product.available_units or not isinstance(fruit, str) or fruit not in choices:
                    raise ValidationError({"items": "Mango size unavailable. Please select again."})
            if unit not in units:
                raise ValidationError({"items": "Product or unit unavailable."})
            if not Product.objects.filter(pk=pk, stock_quantity__gte=quantity).update(stock_quantity=F("stock_quantity") - quantity):
                raise ValidationError({"items": "Insufficient stock."})
            name = product.name + (f" · 12 mangoes · {fruit} g each" if fruit else "")
            if product.category == "kaju":
                name = f"{name} · {int(product.weight_kg * 1000)} g"
                price = product.price
                if price <= 0:
                    raise ValidationError({"items": "Pack unavailable."})
            elif fruit:
                price = Decimal(str(choices[fruit]))
            else:
                price = Decimal(str(product.unit_prices.get(unit) or 0))
            if price <= 0:
                weight = product.weight_kg or Decimal(5)
                price = product.price
                if unit == "dozen":
                    price *= Decimal("0.6")
                elif unit in ("grams", "500g", "kg", "1kg"):
                    price = price / weight * (Decimal("0.5") if unit in ("grams", "500g") else 1)
                if unit != "box":
                    price = price.quantize(Decimal(1), rounding=ROUND_HALF_UP)
        total = price * quantity
        lines.append(dict(product_id=pk, reserved=pk > 0, name=name, unit=unit, quantity=quantity,
                          price=float(price), line_total=float(total)))
        subtotal += total
    return lines, subtotal
