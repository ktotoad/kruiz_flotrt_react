from django.db import models


class Partner(models.Model):
    """
    Public partner for the embeddable tours widget.

    `key` is a public identifier (not a secret) placed on the partner site
    as data-kudaru-widget="<key>".
    """

    key = models.CharField(
        max_length=64,
        unique=True,
        db_index=True,
        verbose_name="Ключ партнёра",
        help_text="Публичный идентификатор для data-kudaru-widget",
    )
    name = models.CharField(max_length=200, verbose_name="Название")
    allowed_origins = models.JSONField(
        default=list,
        blank=True,
        verbose_name="Разрешённые Origin",
        help_text='Список origin, например ["https://partner.example"]. "*" — любой origin (только для демо).',
    )
    is_active = models.BooleanField(default=True, verbose_name="Активен")
    theme = models.CharField(
        max_length=16,
        default="light",
        verbose_name="Тема по умолчанию",
        help_text="light или dark",
    )
    max_limit = models.PositiveSmallIntegerField(
        default=8,
        verbose_name="Лимит карточек по умолчанию",
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создан")

    class Meta:
        verbose_name = "Партнёр виджета"
        verbose_name_plural = "Партнёры виджета"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} ({self.key})"
