# Future tasks (план доработок)

Важно: я видел, что вы прикрепили файл ТЗ, но в текущем окружении я не могу открыть вложение `.docx`. Пожалуйста, вставьте текст ТЗ (или загрузите .docx в репозиторий), и я дополню этот список задач конкретными пунктами из ТЗ. Ниже — общий и приоритетный список задач на основе анализа кода.

## Критические задачи (High)

1. Исправить обработку `id` (UUID) в контроллерах и сервисах
   - Проблема: во многих контроллерах используется `+id` (приведение к number), а сущности используют UUID.
   - Файлы: `src/modules/**/**/*.controller.ts` (в частности: `guilds.controller.ts`, `channels.controller.ts`, `messages.controller.ts`, `bans.controller.ts`, `invites.controller.ts`, `...`)
   - Решение: использовать строковый параметр, добавить валидацию `@Param('id', ParseUUIDPipe)` либо DTO с `@IsUUID()`.

2. Реализовать бизнес-логику CRUD для основных модулей
   - Файлы: `src/modules/guilds/*.service.ts`, `src/modules/channels/*.service.ts`,
     `src/modules/channels/messages/messages.service.ts`, `src/modules/channels/messages/reactions/reactions.service.ts`,
     `src/modules/guilds/invites/invites.service.ts`, `src/modules/guilds/bans/bans.service.ts`, `src/modules/*/members/*.service.ts`.
   - Задача: подключить `@InjectRepository(Entity)` где нужно, реализовать операции репозитория (`find`, `findOne`, `save`, `update`, `remove`), обработку ошибок и права доступа.

3. Включить эндпоинты загрузки файлов и проверку пачки загрузок
   - Файлы: `src/modules/files/files.controller.ts` (раскомментировать/дополнить), `src/modules/files/files.service.ts` (уже реализован)
   - Доработки: добавить проверку типов (AvatarPipe уже есть, но поправить `maxSize`), убедиться, что бакет создаётся на старте (`FilesService.createBucketIfNotExists()` в `main.ts` или FilesModule).

4. Исправить несовпадение типов в `AuthService.refreshToken`
   - Сейчас: `refreshToken(userId: number, username: string)` — но `userId` должен быть `string`.
   - Файлы: `src/modules/auth/auth.service.ts`, `src/modules/auth/auth.controller.ts` (проверить вызов и payload).

## Средний приоритет (Medium)

1. Реализация realtime (Socket.IO) для чатов
   - Файлы: добавить gateway: `src/modules/channels/messages/messages.gateway.ts` или `src/gateways/*`.
   - Конфиг: инициализация Redis adapter в `main.ts` (использовать `socket.io-redis` или `@socket.io/redis-adapter`).

2. Интеграция mediasoup (голос)
   - Файлы: `src/modules/voice/voice.service.ts` (реализовать логику worker/router/transport), добавить gateway для голосовых событий: `src/modules/voice/voice.gateway.ts`.
   - Задачи: управлять `VoiceRoom.serverData` (jsonb), сохранить transport/producer/consumer ids.

3. Тестирование
   - Добавить unit-тесты для `UsersService`, `AuthService`, `FilesService`.
   - Добавить e2e-тесты для основных сценариев (регистрация, логин, загрузка файлов).

4. Документация OpenAPI
   - Использовать `@nestjs/swagger` для описания DTO и контроллеров.

## Низкий приоритет (Low)

1. Миграции и сиды
   - Перевести `synchronize: true` в `synchronize: false` и настроить миграции TypeORM.
   - Создать seed-скрипт для базовых данных (админ, тестовые гильдии).

2. Безопасность и продакшен-конфигурация
   - Расширить проверки входных данных, rate-limiting, helmet, CORS; установить secure cookie в production.

3. Логирование и мониторинг
   - Добавить структурированное логирование, health-check endpoints, метрики.

## Конкретные файлы, в которых вероятнее всего править (список)

- `src/modules/guilds/guilds.service.ts`
- `src/modules/guilds/guilds.controller.ts`
- `src/modules/guilds/members/*`
- `src/modules/guilds/invites/*`
- `src/modules/guilds/bans/*`
- `src/modules/channels/channels.service.ts`
- `src/modules/channels/messages/messages.service.ts`
- `src/modules/channels/messages/reactions/*`
- `src/modules/channels/members/*`
- `src/modules/files/files.controller.ts` (раскомментировать/доработать)
- `src/modules/voice/*` (реализовать mediasoup-интеграцию)
- `src/main.ts` (bootstrap: Socket.IO adapter, вызов создания бакета)
- `src/common/configs/typeorm.config.ts` (миграции/синхронизация)

---

## Нереализованный функционал — детализированные задачи (найдено в коде)

Ниже — конкретные места в репозитории, где в коде остались заглушки или недостающая логика, и что нужно сделать.

1. Реализовать CRUD-сервисы (заглушки)
   - Файлы:
     - `src/modules/guilds/guilds.service.ts`
     - `src/modules/guilds/bans/bans.service.ts`
     - `src/modules/guilds/invites/invites.service.ts`
     - `src/modules/guilds/members/members.service.ts`
     - `src/modules/channels/channels.service.ts`
     - `src/modules/channels/messages/messages.service.ts`
     - `src/modules/channels/messages/reactions/reactions.service.ts`
     - `src/modules/channels/members/members.service.ts`
     - `src/modules/voice/voice.service.ts`
     - `src/modules/voice/participants/participants.service.ts`
   - Что сделать: внедрить `@InjectRepository(Entity)`, реализовать `findAll/findOne/create/update/remove`, корректно возвращать `HttpException`/статусы, покрыть unit-тестами, делать eager/lazy загрузку связей там, где нужно.

2. Исправить обработку `id` в контроллерах
   - Проблема: в контроллерах используется `+id` (приведение к number), а БД и сущности ожидают UUID.
   - Файлы (примерные):
     - `src/modules/guilds/guilds.controller.ts`
     - `src/modules/guilds/bans/bans.controller.ts`
     - `src/modules/channels/channels.controller.ts`
     - `src/modules/channels/messages/messages.controller.ts`
     - `src/modules/voice/voice.controller.ts`
     - `src/modules/voice/participants/participants.controller.ts`
     - `src/modules/guilds/members/members.controller.ts`
   - Что сделать: заменить `+id` на `@Param('id', ParseUUIDPipe) id: string`, обновить сервисные сигнатуры.

3. `FilesController` — endpoint загрузки файлов и пакетная загрузка
   - Файл: `src/modules/files/files.controller.ts` (закомментирован)
   - Что сделать: реализовать `POST /files` (одиночная загрузка) и `POST /files/batch` (несколько файлов) через `FileInterceptor` / `FileFieldsInterceptor`, вызывать `FilesService.uploadFile`, возвращать ссылку и мета.
   - Дополнительно: интегрировать сохранение ссылок/связей с `Message` при создании сообщения (см. `messages.service.ts`).

4. Инициализация бакета Minio
   - Файл: `src/modules/files/files.module.ts` и `src/modules/files/files.service.ts`
   - Что сделать: вызывать `FilesService.createBucketIfNotExists()` на инициализации модуля (реализовать `OnModuleInit` в `FilesService` или в модуле).

5. Ошибка в `AvatarPipe`
   - Файл: `src/modules/files/pipes/avatar.pipe.ts`
   - Проблема: `const maxSize = 30 * 1024 * 1024; // 2MB` — несоответствие. Нужно либо уменьшить до `2 * 1024 * 1024`, либо исправить комментарий.

6. Глобальная валидация DTO отсутствует
   - Файл: `src/main.ts`
   - Что сделать: включить `ValidationPipe` глобально: `app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));`

7. Дублирование путей `members`
   - Контроллеры: `src/modules/channels/members/members.controller.ts` и `src/modules/guilds/members/members.controller.ts` оба используют маршрут `members`.
   - Что сделать: привести маршруты к контексту (например, `guilds/:guildId/members` и `channels/:channelId/members`) либо использовать префиксы модулей, чтобы избежать конфликтов.

8. Логика приглашений (`invites`)
   - Файл: `src/modules/guilds/invites/*`
   - Что сделать: генерация уникального `code`, проверка `expiresAt` и `maxUses`, атомарное увеличение `uses`, валидация доступа (только создатель/модератор может просматривать/удалять).

9. Логика банов (`bans`)
   - Файл: `src/modules/guilds/bans/*`
   - Что сделать: при создании бана — опционально удалять/выкидывать `GuildMember`, реализовать проверку прав (только `ADMIN/OWNER`), поддержать `expiresAt`.

10. Реакции на сообщения
    - Файл: `src/modules/channels/messages/reactions/reactions.service.ts`
    - Что сделать: реализовать идемпотентное добавление/удаление реакции (учитывать уникальный индекс `[messageId, userId, emoji]`).

11. Сообщения: привязка вложений и рассылка событий
    - Файл: `src/modules/channels/messages/messages.service.ts`
    - Что сделать: при создании сообщения сохранять связи `File` -> `message_id`, поддержать edit (updatedAt), soft-delete (`isDeleted`), а также эмитить событие через Socket.IO gateway.

12. Реaltime: Socket.IO gateways
    - Где: создать gateways в `src/modules/channels/messages` и `src/modules/voice` (`messages.gateway.ts`, `voice.gateway.ts`).
    - Что сделать: настроить Redis adapter в `src/main.ts`, реализовать комнаты/namespace (guild/channel), обеспечить авторизацию через JWT при подключении.

13. Mediasoup / голосовая часть
    - Файлы: `src/modules/voice/voice.service.ts`, добавить `voice.gateway.ts`.
    - Что сделать: реализовать worker/router/transport/producers/consumers, поддерживать сохранение `VoiceRoom.serverData` (transport/producer ids) и безопасную авторизацию.

14. Тестирование и OpenAPI
    - Добавить unit-тесты для критичных сервисов: `UsersService`, `AuthService`, `FilesService`, `MessagesService`.
    - Реализовать `@nestjs/swagger` описания DTO и контроллеров.

15. Миграции и сиды
    - Файл: `src/common/configs/typeorm.config.ts`
    - Что сделать: переключить `synchronize: false`, добавить миграции TypeORM и скрипты для сидов.

16. Прочие улучшения и проверки
    - Добавить `.env.example` с нужными переменными окружения.
    - Реализовать хранение/отзыв refresh-токенов (по необходимости) — в БД или Redis.
    - Проверить корректность обработок `UpdateResult`/`DeleteResult` (например, `UsersService.updateUser` проверяет результат неверно).
    - Добавить согласованный формат ответов API (например `{ status, data, error }`) либо централизованный фильтр исключений.

---

Если хотите, могу поэтапно реализовать первые задачи: сначала исправить `+id` → `ParseUUIDPipe` и включить `ValidationPipe`, затем реализовать загрузку файлов и инициализацию бакета. Назовите приоритет, и я внесу правки (создам патчи и тесты).

---

Если вы предоставите текст из прикреплённого ТЗ (вставьте содержимое сюда или загрузите файл в репозиторий), я дополню `Future.md` точными задачами и укажу точные строки/файлы для правок по ТЗ.
