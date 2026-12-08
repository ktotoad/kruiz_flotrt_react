# Виджет поиска туров

Встраиваемый виджет для поиска туров на любую HTML‑страницу.

## Сборка

```bash
npm run build:widget
```

Результат: `dist-widget/tours-widget.js`, `dist-widget/tours-widget.css`

## Встраивание

### Вариант 1: HTML + JS + CSS

```html
<div id="tours-widget"
     data-api-base="https://api.kuda.ru"
     data-base-url="https://kuda.ru">
</div>

<link rel="stylesheet" href="https://your-cdn.com/tours-widget.css" />
<script src="https://your-cdn.com/tours-widget.js"></script>
```

### Вариант 2: Только JS (если CSS уже подключён)

```html
<div id="tours-widget"></div>
<script>
  window.__TOURS_WIDGET_CONFIG__ = {
    apiBaseUrl: 'https://api.kuda.ru',
    baseUrl: 'https://kuda.ru'
  };
</script>
<script src="https://your-cdn.com/tours-widget.js"></script>
```

## Параметры конфигурации

| Параметр     | data-атрибут   | Описание                                      |
|--------------|----------------|-----------------------------------------------|
| apiBaseUrl   | data-api-base  | URL API (обязательно при встраивании на другой домен) |
| baseUrl      | data-base-url  | Базовый URL для ссылок на страницу тура       |
| containerId  | data-container-id | ID контейнера (по умолчанию `tours-widget`) |

## На одной странице с основным приложением

Если виджет встраивается на kuda.ru (тот же домен), можно использовать относительные пути:

- `apiBaseUrl`: `/api/tourvisor` (по умолчанию)
- `baseUrl`: оставить пустым
