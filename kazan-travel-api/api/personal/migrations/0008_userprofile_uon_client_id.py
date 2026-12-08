from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('personal', '0007_userprofile_phone_blank'),
    ]

    operations = [
        migrations.AddField(
            model_name='userprofile',
            name='uon_client_id',
            field=models.IntegerField(
                blank=True,
                null=True,
                verbose_name='ID клиента в UON',
            ),
        ),
    ]
