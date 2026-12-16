# Отчёт об использовании AI-агента

## Что сделано агентом
- Сгенерированы файлы слоёв `types`, `repositories`, `services`, `controllers`, `middleware`, `routes` для пользователей, постов и комментариев.
- Подготовлены SQL-запросы с параметрами `$1`, `$2` и `$3`; лента постов получает автора и число комментариев одним запросом через `JOIN` и подзапрос `COUNT`, без N+1.
- Настроены `db/pool.ts`, `db/reset.ts`, `app.ts`, `index.ts` и обработка ошибок PostgreSQL `23505` и `23503`.
- Собрана валидация входных данных в `middleware` и проверка `id` в контроллерах.

## Что исправлено руками
- Исправлена ошибка `cannot drop table users because other objects depend on it` после запуска `npm run db:reset`: в базе `db06` осталась таблица `cards` от семинара, она удалена вручную командой `DROP TABLE IF EXISTS cards CASCADE`, после чего сброс базы прошёл успешно.
- Исправлены ошибки TypeScript в `controllers/users.controller.ts` и `controllers/posts.controller.ts`: в Express 5 `req.params.id` и `req.query.*` имеют более широкий тип, чем `string`; парсеры `parseId`, `parsePositiveInt` и `parseLimit` переведены на `unknown` с проверкой `typeof value === "string"`.
- Во время проверки возникал временный обрыв соединения с `indris-ops.com:9090` (`Connection terminated unexpectedly`); проверка через `nc -vz` показала доступность порта, после восстановления соединения запросы и `psql` снова заработали. Код не менялся.
- Вручную выполнена проверка эндпоинтов через `curl`: пользователи, лента постов с фильтрами и сортировкой, создание/изменение/удаление постов, комментарии.
- После ручных проверок база возвращена в исходное состояние командой `npm run db:reset`.
