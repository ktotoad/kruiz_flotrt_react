# Generated manually — гостевой профиль до ввода телефона на шаге оформления

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('personal', '0006_foreignpassport_latin_names'),
    ]

    operations = [
        migrations.AlterField(
            model_name='userprofile',
            name='phone',
            field=models.CharField(
                blank=True,
                default='',
                help_text='Основной контакт для входа по SMS',
                max_length=20,
                verbose_name='Номер телефона',
            ),
        ),
    ]
