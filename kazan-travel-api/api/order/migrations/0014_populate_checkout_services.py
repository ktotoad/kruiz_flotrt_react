# Data migration: заполнение услуг оформления из структуры checkoutServices.js

from django.db import migrations


def forwards(apps, schema_editor):
    CheckoutService = apps.get_model('order', 'CheckoutService')
    services = [
        {
            'code': 'medical',
            'title': 'Медицинское страхование All inclusive',
            'subtitle': 'Программа покрывает медицинские и медико-транспортные расходы, в том числе:',
            'list_items': [
                'При получении солнечных ожогов, аллергии и обострении хронических заболеваний',
                'Расходы при травме, в том числе при наличии алкогольного опьянения',
                'При осложнении протекания беременности до 31-й недели включительно',
            ],
            'desc': 'Включено страхование багажа и гражданской ответственности перед третьими лицами за рубежом',
            'price_display': '3 990 ₽',
            'price_number': 3990,
            'img': '/assets/img/profile/medicine.png',
            'position': 0,
        },
        {
            'code': 'concierge',
            'title': 'Личный Тревел-консьерж на отдыхе',
            'subtitle': 'Включает консультации и помощь 24/7:',
            'list_items': [
                'В день вылета пришлем номер вашего консьержа',
                'Поможет решить ситуации с заменой билетов, продлением проживания в отеле',
                'Если вдруг забудете вещи в отеле - консьерж посодействует в их поиске',
            ],
            'desc': 'Сможете решать вопросы в чате WhatsApp или Telegram',
            'price_display': '990 ₽',
            'price_number': 990,
            'img': '/assets/img/profile/consult.png',
            'position': 1,
        },
    ]
    for s in services:
        CheckoutService.objects.get_or_create(code=s['code'], defaults=s)


def backwards(apps, schema_editor):
    CheckoutService = apps.get_model('order', 'CheckoutService')
    CheckoutService.objects.filter(code__in=('medical', 'concierge')).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('order', '0013_checkoutservice'),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
