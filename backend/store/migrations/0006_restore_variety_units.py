from django.db import migrations


def restore_units(apps, schema_editor):
    products = apps.get_model("store", "Product").objects.using(schema_editor.connection.alias)
    for product in products.filter(slug__in=["payri", "devgad-hapus-alphonso", "ratna", "kesar-mango"]):
        product.available_units = list(dict.fromkeys([
            "dozen", "box", "kg", "grams", *product.available_units,
        ]))
        product.save(update_fields=["available_units"])


class Migration(migrations.Migration):
    dependencies = [("store", "0005_current_varieties")]
    operations = [migrations.RunPython(restore_units, migrations.RunPython.noop)]
