from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('order', '0024_uonlead'),
    ]

    operations = [
        migrations.AddField(
            model_name='uonlead',
            name='request_json',
            field=models.JSONField(blank=True, null=True, verbose_name='Тело заявки (JSON)'),
        ),
    ]

