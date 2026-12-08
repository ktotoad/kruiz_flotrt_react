# Generated manually — поле пол (Мужчина/Женщина) в UserProfile

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('personal', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='userprofile',
            name='gender',
            field=models.CharField(
                blank=True,
                choices=[('male', 'Мужчина'), ('female', 'Женщина')],
                default='male',
                max_length=10,
                verbose_name='Пол',
            ),
        ),
    ]
