from django.db import migrations


def update_varieties(apps, schema_editor):
    products = apps.get_model("store", "Product").objects.using(schema_editor.connection.alias)
    products.filter(slug__in=["ratnagiri-hapus", "mango-gift-box"]).update(is_active=False)
    varieties = [
        ("payri", "Payri", "पायरी", 1500, "250–300", "crate-straw"),
        ("devgad-hapus-alphonso", "Alphonso", "हापूस", 2200, "250–300", "devgad-hapus"),
        ("ratna", "Ratna", "रत्ना", 1200, "300–350", "crate-straw"),
        ("kesar-mango", "Kesar", "केसर", 1200, "250–300", "kesar-mango"),
    ]
    for slug, name, marathi, price, grams, photo in varieties:
        image = f"/images/{photo}.jpg"
        products.update_or_create(slug=slug, defaults={
            "name": name, "name_mr": marathi,
            "category": "hapus" if name == "Alphonso" else "other",
            "price": price, "compare_at_price": None,
            "available_units": ["dozen"], "unit_prices": {"dozen": price},
            "description": f"{grams} g per mango.",
            "description_mr": f"प्रति आंबा {grams} ग्रॅम.",
            "weight_kg": 3.9 if name == "Ratna" else 3.3,
            "image_url": image, "is_active": True, "is_featured": True,
        })


class Migration(migrations.Migration):
    dependencies = [("store", "0004_product_images")]
    operations = [migrations.RunPython(update_varieties, migrations.RunPython.noop)]
