from django.db import migrations


def remove_ratnagiri_card(apps, schema_editor):
    entries = apps.get_model("store", "HapusGuideEntry").objects.using(schema_editor.connection.alias)
    entries.filter(title_en="Ratnagiri Hapus", image="/images/varieties/ratnagiri-hapus-selection.jpg").delete()


class Migration(migrations.Migration):
    dependencies = [("store", "0008_homepage_editors")]
    operations = [migrations.RunPython(remove_ratnagiri_card, migrations.RunPython.noop)]
