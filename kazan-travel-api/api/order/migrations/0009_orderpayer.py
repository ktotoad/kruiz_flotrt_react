# Generated manually: плательщик заказа (OneToOne к TourOrder), поля как UserProfile

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('order', '0008_alter_tourorderflight_options'),
    ]

    operations = [
        migrations.CreateModel(
            name='OrderPayer',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('last_name', models.CharField(blank=True, max_length=150, verbose_name='Фамилия')),
                ('first_name', models.CharField(blank=True, max_length=150, verbose_name='Имя')),
                ('birth_date', models.DateField(blank=True, null=True, verbose_name='Дата рождения')),
                ('gender', models.CharField(
                    blank=True,
                    choices=[('male', 'Мужчина'), ('female', 'Женщина')],
                    default='male',
                    max_length=10,
                    verbose_name='Пол',
                )),
                ('citizenship', models.CharField(
                    blank=True,
                    default='RU',
                    max_length=10,
                    verbose_name='Гражданство (код страны)',
                )),
                ('phone', models.CharField(blank=True, max_length=20, verbose_name='Номер телефона')),
                ('email', models.EmailField(blank=True, max_length=254, verbose_name='Электронная почта')),
                ('address', models.CharField(blank=True, max_length=500, verbose_name='Адрес проживания')),
                ('passport_series_number', models.CharField(
                    blank=True,
                    max_length=20,
                    verbose_name='Серия и номер паспорта',
                )),
                ('passport_issue_date', models.DateField(
                    blank=True,
                    null=True,
                    verbose_name='Дата выдачи паспорта',
                )),
                ('passport_valid_until', models.DateField(
                    blank=True,
                    null=True,
                    verbose_name='Паспорт действует до',
                )),
                ('passport_issued_by', models.CharField(
                    blank=True,
                    max_length=500,
                    verbose_name='Кем выдан паспорт',
                )),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('tour_order', models.OneToOneField(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='payer',
                    to='order.tourorder',
                    verbose_name='Заявка на тур',
                )),
            ],
            options={
                'verbose_name': 'Плательщик заказа',
                'verbose_name_plural': 'Плательщики заказов',
            },
        ),
    ]
