from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('contenttypes', '0002_remove_content_type_name'),
        ('order', '0023_remove_cruiseorderdetail_cruise_and_more'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name='UonLead',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('order_object_id', models.PositiveBigIntegerField(db_index=True, verbose_name='ID заказа')),
                ('source', models.CharField(default='Заявка с сайта Куда.РУ', max_length=200, verbose_name='Источник (source)')),
                ('u_name', models.CharField(blank=True, default='', max_length=300, verbose_name='Имя (u_name)')),
                ('u_phone', models.CharField(blank=True, default='', max_length=50, verbose_name='Телефон (u_phone)')),
                ('status', models.CharField(choices=[('pending', 'Ожидает'), ('success', 'Успешно'), ('failed', 'Ошибка')], default='pending', max_length=20, verbose_name='Статус')),
                ('response_json', models.JSONField(blank=True, null=True, verbose_name='Ответ U-ON (JSON)')),
                ('error_text', models.TextField(blank=True, default='', verbose_name='Текст ошибки')),
                ('created_at', models.DateTimeField(auto_now_add=True, verbose_name='Создано')),
                ('updated_at', models.DateTimeField(auto_now=True, verbose_name='Обновлено')),
                ('order_content_type', models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='uon_leads', to='contenttypes.contenttype', verbose_name='Тип заказа')),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='uon_leads', to=settings.AUTH_USER_MODEL, verbose_name='Пользователь')),
            ],
            options={
                'verbose_name': 'U-ON лид',
                'verbose_name_plural': 'U-ON лиды',
                'ordering': ['-created_at'],
            },
        ),
        migrations.AddConstraint(
            model_name='uonlead',
            constraint=models.UniqueConstraint(fields=('order_content_type', 'order_object_id'), name='unique_uon_lead_per_order'),
        ),
    ]

