# Проверки
| Сценарий | Ожидается | Способ проверки |
|---|---|---|
| select_city | forecast_visible | Выбор города в offline-demo, ручная проверка; normalizeForecast в npm test |
| api_error | error_message | Выключить сеть и обновить город; тест неверного ответа |
| favorite_add | persisted | npm test (имитация Storage); перезагрузка браузера |
| unknown_weather_code | fallback_label | npm test |
| fresh | Нет запроса | npm test: 30 с |
| expired | Новый запрос | npm test: 600 с |
| manual_refresh | Новый запрос | npm test: принудительное обновление |
| Быстрая смена города | Старый ответ не заменяет новый | Ручная проверка Network |
Результаты браузерных сценариев и сборки не подтверждены до запуска с зависимостями.
