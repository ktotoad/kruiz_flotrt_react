from django.db import migrations


def seed_demo_partner(apps, schema_editor):
    Partner = apps.get_model("widget_api", "Partner")
    Partner.objects.get_or_create(
        key="PARTNER_KEY_123",
        defaults={
            "name": "Demo partner",
            "allowed_origins": ["*"],
            "is_active": True,
            "theme": "light",
            "max_limit": 8,
        },
    )


def unseed_demo_partner(apps, schema_editor):
    Partner = apps.get_model("widget_api", "Partner")
    Partner.objects.filter(key="PARTNER_KEY_123").delete()


class Migration(migrations.Migration):
    dependencies = [
        ("widget_api", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_demo_partner, unseed_demo_partner),
    ]
