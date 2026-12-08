from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('order', '0025_uonlead_request_json'),
    ]

    operations = [
        migrations.AddField(
            model_name='uonlead',
            name='files_json',
            field=models.JSONField(blank=True, null=True, verbose_name='Файлы U-ON (JSON)'),
        ),
    ]

