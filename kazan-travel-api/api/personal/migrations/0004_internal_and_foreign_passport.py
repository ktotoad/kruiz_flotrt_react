"""Переименование SavedPassport → InternalPassport, модель ForeignPassport."""

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ('personal', '0003_savedpassport'),
    ]

    operations = [
        migrations.RenameModel(
            old_name='SavedPassport',
            new_name='InternalPassport',
        ),
        migrations.AlterModelOptions(
            name='internalpassport',
            options={
                'ordering': ['-created_at'],
                'verbose_name': 'Внутренний паспорт',
                'verbose_name_plural': 'Внутренние паспорта',
            },
        ),
        migrations.CreateModel(
            name='ForeignPassport',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('last_name', models.CharField(blank=True, max_length=150, verbose_name='Фамилия')),
                ('first_name', models.CharField(blank=True, max_length=150, verbose_name='Имя')),
                ('birth_date', models.DateField(blank=True, null=True, verbose_name='Дата рождения')),
                ('gender', models.CharField(blank=True, choices=[('male', 'Мужчина'), ('female', 'Женщина')], default='male', max_length=10, verbose_name='Пол')),
                ('citizenship', models.CharField(blank=True, default='RU', max_length=10, verbose_name='Гражданство (код страны)')),
                ('phone', models.CharField(blank=True, max_length=20, verbose_name='Номер телефона')),
                ('email', models.EmailField(blank=True, max_length=254, verbose_name='Электронная почта')),
                ('address', models.CharField(blank=True, max_length=500, verbose_name='Адрес проживания')),
                ('passport_series_number', models.CharField(blank=True, max_length=20, verbose_name='Серия и номер паспорта')),
                ('passport_issue_date', models.DateField(blank=True, null=True, verbose_name='Дата выдачи паспорта')),
                ('passport_valid_until', models.DateField(blank=True, null=True, verbose_name='Паспорт действует до')),
                ('passport_issued_by', models.CharField(blank=True, max_length=500, verbose_name='Кем выдан паспорт')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('internal_passport', models.OneToOneField(
                    on_delete=django.db.models.deletion.CASCADE,
                    related_name='foreign_passport',
                    to='personal.internalpassport',
                    verbose_name='Внутренний паспорт',
                )),
            ],
            options={
                'verbose_name': 'Заграничный паспорт',
                'verbose_name_plural': 'Заграничные паспорта',
                'ordering': ['-created_at'],
            },
        ),
    ]
