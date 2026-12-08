from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Partner",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                (
                    "key",
                    models.CharField(
                        db_index=True,
                        help_text="Публичный идентификатор для data-kudaru-widget",
                        max_length=64,
                        unique=True,
                        verbose_name="Ключ партнёра",
                    ),
                ),
                ("name", models.CharField(max_length=200, verbose_name="Название")),
                (
                    "allowed_origins",
                    models.JSONField(
                        blank=True,
                        default=list,
                        help_text='Список origin, например ["https://partner.example"]. "*" — любой origin (только для демо).',
                        verbose_name="Разрешённые Origin",
                    ),
                ),
                ("is_active", models.BooleanField(default=True, verbose_name="Активен")),
                (
                    "theme",
                    models.CharField(
                        default="light",
                        help_text="light или dark",
                        max_length=16,
                        verbose_name="Тема по умолчанию",
                    ),
                ),
                (
                    "max_limit",
                    models.PositiveSmallIntegerField(
                        default=8, verbose_name="Лимит карточек по умолчанию"
                    ),
                ),
                (
                    "created_at",
                    models.DateTimeField(auto_now_add=True, verbose_name="Создан"),
                ),
            ],
            options={
                "verbose_name": "Партнёр виджета",
                "verbose_name_plural": "Партнёры виджета",
                "ordering": ["-created_at"],
            },
        ),
    ]
