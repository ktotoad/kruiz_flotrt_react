# Встраиваемый виджет поиска туров Kudaru (v1)

Партнёр вставляет на свой сайт пустой `div` и скрипт. Внутри `div` появляется поиск туров из базы Tourvisor (через наш API). Без iframe, со Shadow DOM.

## Как выдать ключ партнёру

1. Django Admin → **Партнёры виджета** (`/api/admin/`).
2. Создать запись:
   - **Ключ партнёра** — публичный идентификатор (`hotel-kazan`, `PARTNER_KEY_123`, …). Это не секрет.
   - **Название** — внутреннее имя компании.
   - **Разрешённые Origin** — JSON-список, например `["https://partner.example"]`. Для отладки допустимо `["*"]` (любой сайт).
   - **Активен** — снять галочку, чтобы отключить виджет без смены ключа.
   - Тема и лимит карточек — значения по умолчанию, если партнёр не задал `data-theme` / `data-limit`.
3. Отдать партнёру ключ и сниппет ниже.

Демо-ключ после миграции: `PARTNER_KEY_123` (origin `*`). Не использовать в проде с `*`.

## Как подключить

```html
<div
  data-kudaru-widget="PARTNER_KEY_123"
  data-lang="ru"
  data-theme="light"
  data-limit="6"
  data-default-destination="Турция"
></div>
<script src="https://kuda.ru/widget/v1/kudaru-widget.js" async></script>
```

На странице может быть несколько `div`. Повторная загрузка скрипта не дублирует виджеты. Для SPA:

```js
window.KudaruWidget.init();
```

Скрипт сам находит новые узлы через `MutationObserver`.

Демо «чужого сайта» с агрессивными CSS: `https://kuda.ru/widget/demo.html`.

## data-атрибуты

| Атрибут | По умолчанию | Описание |
|---|---|---|
| `data-kudaru-widget` | — | **Обязательный** ключ партнёра |
| `data-lang` | `ru` | `ru` или `en` |
| `data-theme` | `light` (или тема партнёра) | `light` / `dark` |
| `data-limit` | `6` (макс. 20) | Карточек на «страницу» |
| `data-default-destination` | пусто | Страна (имя или id Tourvisor), например `Турция` |

## CSS-переменные (кастомизация внутри shadow root)

Партнёр не может переопределить их снаружи (изоляция). Для брендирования v2 — с серверного конфига.

```css
--kudaru-color-primary: #00b8e6;
--kudaru-color-text: #212a33;
--kudaru-color-bg: #ffffff;
--kudaru-color-border: #e4ebf1;
--kudaru-color-muted: #6b7782;
--kudaru-radius: 16px;
--kudaru-font: system-ui, sans-serif;
```

## CORS

Браузер партнёра ходит на `https://kuda.ru/api/widget/v1/...`. Сервер сверяет заголовок `Origin` со списком `allowed_origins` партнёра.

- Совпадение (или `*` у партнёра) → `Access-Control-Allow-Origin: <Origin>`, `Vary: Origin`.
- Чужой origin → 403 без CORS (виджет покажет ошибку сети / «сайт не может показывать виджет»).
- Неизвестный ключ → 401, CORS разрешён, чтобы показать сообщение в UI.

Preflight: `OPTIONS` с теми же query-параметрами (`?key=`).

## CSP партнёра

Скрипт без `eval` и без inline-скриптов виджета. На сайте партнёра нужно разрешить:

```
script-src  https://kuda.ru
connect-src https://kuda.ru
img-src     https: http:   /* фото отелей с CDN Tourvisor */
style-src   (не требуется снаружи: CSS внутри Shadow DOM)
```

Ссылки с карточек только на `https://kuda.ru/tours/{id}` + UTM:

`utm_source=widget&utm_medium=<partner_key>&utm_campaign=search&ref=<partner_key>`

## Сборка и деплой

Виджет — отдельный пакет, основная сборка сайта не затрагивается.

```bash
cd packages/kudaru-widget
npm install
npm run widget:build    # → kazan-travel-next/public/widget/v1/kudaru-widget.js
npm test
```

Разработка с пересборкой:

```bash
npm run widget:dev
```

Бэкенд (в контейнере Django уже крутится migrate при старте):

```bash
docker exec kuda_django python manage.py migrate widget_api --noinput
docker exec kuda_django python manage.py test widget_api --verbosity=1
```

URL бандла (nginx `location /` → Next.js, файл из `public/`):

`https://kuda.ru/widget/v1/kudaru-widget.js`

API (nginx `location /api/` → Django):

- `GET /api/widget/v1/config?key=`
- `GET /api/widget/v1/tours/search?key=&departureId=&countryId=&dateFrom=&dateTo=&nightsFrom=&nightsTo=&adults=`
- `GET /api/widget/v1/dictionaries/departures?key=`
- `GET /api/widget/v1/dictionaries/countries?key=&departureId=`

## Версионирование

Путь `/widget/v1/` стабилен. Ломающие изменения — только `/widget/v2/` и новые эндпоинты `/api/widget/v2/`. v1 не менять по контракту (атрибуты, поля ответов, глобал `window.KudaruWidget`).

## Форма поиска (поля Tourvisor)

Не свободный текст: **город вылета**, **страна**, даты вылета (окно ≤ 21 день), ночи 1–28, взрослые, опционально бюджет. Дефолт вылета — Казань, если есть в справочнике.
