# ФотоШкола — фронтенд (подключён к photoschool-api)

Работает с Python-API (Sanic): https://github.com/bpakhomov/photoschool-api

## Требования
- Node.js 20+
- Запущенный API на http://localhost:8000

## Настройки .env
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCK=false

Если API на другом адресе/порту — поменяйте VITE_API_BASE_URL и перезапустите фронт.

## Запуск
1) Поднимите API (проверьте http://localhost:8000/docs)
2) В папке проекта:
   npm install
   npm run dev -- --open
Или двойной клик по Запустить.bat.

## Используемые эндпоинты API
- POST /api/auth/login {login, password} -> {access_token, refresh_token, expires_in, user}
- POST /api/auth/refresh {refresh_token} -> новая пара
- POST /api/auth/logout {refresh_token}
- GET  /api/auth/me
- GET/POST/PUT/DELETE /api/managers/
- GET  /api/branches/?active_only=true
- GET  /api/applications/?branch=&trial_date=&status=&limit=&offset=
- GET/POST/PUT/DELETE /api/applications/{id}

Маппинг полей JSON (snake_case): branch_id, branch_name, age_group, child_name, child_age,
parent_name, parent_phone, trial_date, comment, status, created_by_id, updated_by_id,
full_name, is_active.

Возрастные группы (коды базы):
Некст: 2.2.26 / 2.3.26
Ровесник: 3.2.26 / 3.3.26
Спарта: 6.2.26 / 6.3.26
Волжский: 5.2.26 / 5.3.26

Подсветка заявок в списке по created_by_id.
Excel: Комментарии, Филиал (Дзерж/КРО/Спарта/Влж), Возрастная группа, Имя ребенка,
возраст ученика, Имя родителя, Телефон родителя, Желаемая дата, Статус.

Роли:
- manager — работа с заявками
- master_manager — плюс «Админка» (/api/managers/)
