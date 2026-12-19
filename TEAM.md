# Инструкция для команды

- Frontend/UI: src/pages, src/components, src/utils/constants.ts
- API-слой: src/api/client.ts, src/api/auth.ts, src/api/applications.ts
- Типы: src/types/user.ts, src/types/application.ts
- Бот MAX / десктоп: справочники и коды групп в src/utils/constants.ts, Excel в src/utils/excel.ts; те же эндпоинты API.

Авторизация: Bearer access + refresh, автообновление при 401.
