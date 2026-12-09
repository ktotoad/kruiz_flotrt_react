# Kuda.ru - Проект на Django и React

Проект состоит из Django REST API и React фронтенда, запускаемых через Docker Compose.

## Требования

- Docker
- Docker Compose

## Быстрый старт

### 1. Создайте файл `.env`

Создайте файл `.env` в корневой директории проекта со следующим содержимым:

```env
# Django Settings
SECRET_KEY=ваш-секретный-ключ-здесь
DEBUG=True
ALLOWED_HOSTS=kuda.ru,api.kuda.ru,localhost,127.0.0.1

# Database Configuration
POSTGRES_DB=kuda_db
POSTGRES_USER=kuda_user
POSTGRES_PASSWORD=ваш-надежный-пароль
POSTGRES_HOST=postgres
POSTGRES_PORT=5432

# Static and Media Files
STATIC_URL=/static/
MEDIA_URL=/media/
STATIC_ROOT=/app/staticfiles
MEDIA_ROOT=/app/media

# Timezone
TIME_ZONE=UTC
LANGUAGE_CODE=en-us
```

### 2. Настройте локальные домены (Windows)

1. Откройте Блокнот от имени администратора
2. Откройте файл: `C:\Windows\System32\drivers\etc\hosts`
3. Добавьте в конец файла:
   ```
   127.0.0.1 kuda.ru
   127.0.0.1 api.kuda.ru
   ```
4. Сохраните файл
5. Очистите DNS кеш: `ipconfig /flushdns` (в PowerShell от имени администратора)

### 3. Запустите проект

```bash
docker-compose up --build
```

Или в фоновом режиме:

```bash
docker-compose up -d --build
```

### 4. Доступ к приложению

- **Фронтенд (React)**: http://kuda.ru
- **API (Django)**: http://api.kuda.ru
- **Документация API (Swagger)**: http://api.kuda.ru/api/docs/
- **Django Admin**: http://api.kuda.ru/admin/

## Полезные команды

### Просмотр логов

```bash
# Все сервисы
docker-compose logs -f

# Конкретный сервис
docker-compose logs -f django
docker-compose logs -f react
```

### Остановка сервисов

```bash
docker-compose down
```

С удалением всех данных (включая базу данных):

```bash
docker-compose down -v
```

### Создание суперпользователя Django

```bash
docker-compose exec django python manage.py createsuperuser
```

### Выполнение миграций

```bash
docker-compose exec django python manage.py migrate
```

### Перезапуск сервисов

```bash
docker-compose restart
```

## Структура проекта

```
.
├── docker-compose.yml          # Конфигурация Docker Compose
├── .env                        # Переменные окружения (создайте сами)
├── kazan-travel/               # React фронтенд
│   ├── src/                    # Исходный код React
│   └── Dockerfile
├── kazan-travel-api/           # Django API
│   ├── api/                    # Django проект
│   └── Dockerfile
├── nginx/                      # Конфигурация Nginx
│   ├── nginx.conf
│   └── conf.d/
└── postgres/                   # Конфигурация PostgreSQL
    ├── Dockerfile
    └── 01-init.sql
```

## Особенности

- **Hot-reload для React**: Изменения в коде React применяются автоматически без пересборки
- **Автоматические миграции**: Миграции Django выполняются при запуске контейнера
- **Два домена**: `kuda.ru` для фронтенда, `api.kuda.ru` для API

## Устранение неполадок

### Порт 80 занят

Если порт 80 уже используется, измените порт в `docker-compose.yml`:

```yaml
nginx:
  ports:
    - "8080:80"  # Вместо "80:80"
```

### База данных не создается

Удалите старый том и пересоздайте:

```bash
docker-compose down -v
docker-compose up --build
```

### Домены не работают

1. Проверьте, что файл `hosts` сохранен
2. Очистите DNS кеш: `ipconfig /flushdns`
3. Перезапустите браузер

