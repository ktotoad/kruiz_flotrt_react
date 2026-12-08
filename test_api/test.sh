#!/bin/bash
URL="https://test.nexta.systems/Api/connect/Soap/Hotel/1.1.5"
XML_FILE="${1:-soap_request.xml}"

if [[ ! -f "$XML_FILE" ]]; then
  echo "Файл не найден: $XML_FILE"
  echo "Использование: $0 [путь к soap_request.xml]"
  exit 1
fi

echo "Запрос отправлен на $URL"
echo "Ожидаю ответа..."
echo "---"
curl -s -X POST "$URL" \
  -H "Content-Type: text/xml; charset=utf-8" \
  -d @"$XML_FILE" \
  -w "\n\nHTTP code: %{http_code}\n"
echo "---"
echo "Готово."