"""ForeignPassport: ФИО латиницей (отдельно от внутреннего паспорта)."""

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('personal', '0005_foreignpassport_only_document_fields'),
    ]

    operations = [
        migrations.AddField(
            model_name='foreignpassport',
            name='first_name_latin',
            field=models.CharField(
                blank=True,
                max_length=150,
                verbose_name='Имя (латиница, как в загранпаспорте)',
            ),
        ),
        migrations.AddField(
            model_name='foreignpassport',
            name='last_name_latin',
            field=models.CharField(
                blank=True,
                max_length=150,
                verbose_name='Фамилия (латиница, как в загранпаспорте)',
            ),
        ),
        migrations.AddField(
            model_name='foreignpassport',
            name='middle_name_latin',
            field=models.CharField(
                blank=True,
                max_length=150,
                verbose_name='Отчество (латиница, как в загранпаспорте)',
            ),
        ),
    ]
