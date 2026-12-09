FROM postgres:16-alpine

# Скрипты из /docker-entrypoint-initdb.d/ выполняются один раз при первом initdb
COPY 01-init.sql /docker-entrypoint-initdb.d/

# Базовый ENTRYPOINT/CMD образа postgres — корректно поднимает сервер и создаёт БД из POSTGRES_*
