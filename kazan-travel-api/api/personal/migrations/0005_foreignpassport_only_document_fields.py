"""ForeignPassport: только связь с InternalPassport и поля заграндокумента (без дубля ФИО/контактов)."""

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('personal', '0004_internal_and_foreign_passport'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='foreignpassport',
            name='last_name',
        ),
        migrations.RemoveField(
            model_name='foreignpassport',
            name='first_name',
        ),
        migrations.RemoveField(
            model_name='foreignpassport',
            name='birth_date',
        ),
        migrations.RemoveField(
            model_name='foreignpassport',
            name='gender',
        ),
        migrations.RemoveField(
            model_name='foreignpassport',
            name='phone',
        ),
        migrations.RemoveField(
            model_name='foreignpassport',
            name='email',
        ),
        migrations.RemoveField(
            model_name='foreignpassport',
            name='address',
        ),
        migrations.AlterField(
            model_name='foreignpassport',
            name='citizenship',
            field=models.CharField(
                blank=True,
                default='RU',
                max_length=10,
                verbose_name='Гражданство (в заграндокументе)',
            ),
        ),
        migrations.AlterField(
            model_name='foreignpassport',
            name='passport_issue_date',
            field=models.DateField(
                blank=True,
                null=True,
                verbose_name='Дата выдачи загранпаспорта',
            ),
        ),
        migrations.AlterField(
            model_name='foreignpassport',
            name='passport_issued_by',
            field=models.CharField(
                blank=True,
                max_length=500,
                verbose_name='Кем выдан загранпаспорт',
            ),
        ),
        migrations.AlterField(
            model_name='foreignpassport',
            name='passport_series_number',
            field=models.CharField(
                blank=True,
                max_length=20,
                verbose_name='Серия и номер загранпаспорта',
            ),
        ),
        migrations.AlterField(
            model_name='foreignpassport',
            name='passport_valid_until',
            field=models.DateField(
                blank=True,
                null=True,
                verbose_name='Загранпаспорт действует до',
            ),
        ),
    ]
