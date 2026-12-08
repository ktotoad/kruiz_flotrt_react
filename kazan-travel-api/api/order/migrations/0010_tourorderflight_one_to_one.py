# TourOrderFlight.tour_order: ForeignKey -> OneToOneField (один вариант перелёта на заявку)

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('order', '0009_orderpayer'),
    ]

    operations = [
        migrations.AlterField(
            model_name='tourorderflight',
            name='tour_order',
            field=models.OneToOneField(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.CASCADE,
                related_name='flight_item',
                to='order.tourorder',
                verbose_name='Заявка на тур',
            ),
        ),
    ]
