# Практическая работа № 16 — Итоговый Weather Manager

Продолжение ПР 15: избранное, кэш, защита от гонок и повторных запросов, последний успешный прогноз при ошибке. Исходная версия сохранена в истории.

## Запуск
Node.js 20.19+ / 22.12+. `npm install`, `npm run dev` (http://localhost:5173), `npm test`, `npm run build`, `npm run preview`.

## Архитектура
CitySelector → App (selected, offline, computed city и favoriteCities) → useWeather → weather.js (Open-Meteo/нормализация) → CurrentWeather, ForecastList.
useFavorites → cache.js → localStorage. Данные cities.csv, weather_codes.json, api_fields.json и mock_forecast.json используются непосредственно. Запрашиваются current: temperature_2m, weather_code, wind_speed_10m; daily: weather_code, temperature_2m_max, temperature_2m_min и даты. Ветер в м/с, прогноз 3 дня.

## Кэш
TTL 5 минут: достаточно для учебной погоды, не создаёт лишний запрос при переключении. Map отдельно для города и режима (mock/API). Ручное обновление обходит кэш. Ошибка сохраняет предыдущий прогноз именно этого города, отмечая его устаревшим. AbortController отменяет прежний запрос, sequence игнорирует запоздавший ответ. Избранное сохраняется после перезагрузки.

## Проверки
Сценарии из cache_cases.json и test_cases.json — docs/test-results.md и tests/weather.test.js. Чек-лист в docs/quality_checklist.csv. Проверить Network: Москва → Казань → Москва до TTL, затем ручное обновление, отключение сети, быстрое переключение. Offline-demo содержит учебные, а не актуальные данные. В production preview проверить Console и Network. Проверки, не выполненные в браузере, отмечены отдельно.
