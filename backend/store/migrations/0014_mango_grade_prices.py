from django.db import migrations


def grade_prices(apps, schema_editor):
    products = apps.get_model("store", "Product").objects.using(schema_editor.connection.alias)
    for product in products.filter(category__in=["hapus", "other"], mango_ranges__isnull=False):
        rows = product.mango_ranges
        rate = product.unit_prices.get("dozen")
        if len(rows) == 1 and rows[0]["active"] and (rows[0]["low"], rows[0]["high"]) in [(250, 300), (300, 350)]:
            rows = [dict(low=low, high=high, active=True, price=rate if low == 250 else None)
                    for low, high in [(150, 250), (250, 350), (350, 450), (450, 550), (550, 600)]]
        else:
            for row in rows:
                row.setdefault("price", rate)
        products.filter(pk=product.pk).update(mango_ranges=rows)


class Migration(migrations.Migration):
    dependencies = [("store", "0013_mango_ranges")]
    operations = [migrations.RunPython(grade_prices, migrations.RunPython.noop)]
