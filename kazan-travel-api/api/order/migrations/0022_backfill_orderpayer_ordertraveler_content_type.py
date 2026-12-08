# Generated manually: backfill content_type and object_id for OrderPayer/OrderTraveler with tour_order set.

from django.db import migrations


def backfill_content_type(apps, schema_editor):
    ContentType = apps.get_model('contenttypes', 'ContentType')
    OrderPayer = apps.get_model('order', 'OrderPayer')
    OrderTraveler = apps.get_model('order', 'OrderTraveler')
    TourOrder = apps.get_model('order', 'TourOrder')

    tour_order_ct = ContentType.objects.get_for_model(TourOrder)

    for payer in OrderPayer.objects.filter(tour_order_id__isnull=False):
        if payer.content_type_id is None:
            payer.content_type = tour_order_ct
            payer.object_id = payer.tour_order_id
            payer.save(update_fields=['content_type_id', 'object_id'])

    for traveler in OrderTraveler.objects.filter(tour_order_id__isnull=False):
        if traveler.content_type_id is None:
            traveler.content_type = tour_order_ct
            traveler.object_id = traveler.tour_order_id
            traveler.save(update_fields=['content_type_id', 'object_id'])


def noop(apps, schema_editor):
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('contenttypes', '0002_remove_content_type_name'),
        ('order', '0021_generic_payer_traveler_remove_cruise_duplicates'),
    ]

    operations = [
        migrations.RunPython(backfill_content_type, noop),
    ]
