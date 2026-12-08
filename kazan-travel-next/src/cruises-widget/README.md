# Виджет поиска круизов

Исходник виджета для актуального фронта. **Рабочая сборка** — в Vite-проекте:

`kazan-travel/` → `npm run build:cruises-widget`

Результат: `kazan-travel/dist-widget/cruises-widget.js` и `cruises-widget.css`.

Скопируйте эти файлы в `kazan-travel-next/public/widgets/`, чтобы nginx отдавал их как `/widgets/cruises-widget.js`.

Подробности и пример встраивания: `kazan-travel/src/cruises-widget/README.md`.
