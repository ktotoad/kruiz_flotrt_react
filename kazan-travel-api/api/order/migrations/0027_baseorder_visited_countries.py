from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('order', '0026_uonlead_files_json'),
    ]

    operations = [
        migrations.AddField(
            model_name='cruiseorder',
            name='visited_countries',
            field=models.JSONField(
                blank=True,
                default=list,
                help_text='Список названий стран (JSON-массив строк), заполняется при создании заявки',
                verbose_name='Посещаемые страны',
            ),
        ),
        migrations.AddField(
            model_name='tourorder',
            name='visited_countries',
            field=models.JSONField(
                blank=True,
                default=list,
                help_text='Список названий стран (JSON-массив строк), заполняется при создании заявки',
                verbose_name='Посещаемые страны',
            ),
        ),
    ]
