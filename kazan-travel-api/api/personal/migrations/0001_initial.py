# Generated manually for personal app — UserProfile, SMSCode (SMS auth)

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='UserProfile',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('last_name', models.CharField(blank=True, max_length=150, verbose_name='Фамилия')),
                ('first_name', models.CharField(blank=True, max_length=150, verbose_name='Имя')),
                ('birth_date', models.DateField(blank=True, null=True, verbose_name='Дата рождения')),
                ('citizenship', models.CharField(blank=True, default='RU', help_text='Пока только Россия (RU)', max_length=10, verbose_name='Гражданство (код страны)')),
                ('phone', models.CharField(help_text='Основной контакт для входа по SMS', max_length=20, verbose_name='Номер телефона')),
                ('email', models.EmailField(blank=True, max_length=254, verbose_name='Электронная почта')),
                ('address', models.CharField(blank=True, max_length=500, verbose_name='Адрес проживания')),
                ('passport_series_number', models.CharField(blank=True, max_length=20, verbose_name='Серия и номер паспорта')),
                ('passport_issue_date', models.DateField(blank=True, null=True, verbose_name='Дата выдачи паспорта')),
                ('passport_valid_until', models.DateField(blank=True, null=True, verbose_name='Паспорт действует до')),
                ('passport_issued_by', models.CharField(blank=True, max_length=500, verbose_name='Кем выдан паспорт')),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.OneToOneField(on_delete=django.db.models.deletion.CASCADE, related_name='profile', to=settings.AUTH_USER_MODEL, verbose_name='Пользователь')),
            ],
            options={
                'verbose_name': 'Профиль пользователя',
                'verbose_name_plural': 'Профили пользователей',
            },
        ),
        migrations.CreateModel(
            name='SMSCode',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('phone', models.CharField(db_index=True, max_length=20, verbose_name='Номер телефона')),
                ('code', models.CharField(max_length=10, verbose_name='Код')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создан')),
                ('expires_at', models.DateTimeField(verbose_name='Действует до')),
                ('is_used', models.BooleanField(default=False, verbose_name='Использован')),
            ],
            options={
                'verbose_name': 'SMS-код входа',
                'verbose_name_plural': 'SMS-коды входа',
                'ordering': ['-created_at'],
            },
        ),
    ]
