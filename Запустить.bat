@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ==========================================
echo   Запуск ФотоШколы
echo ==========================================

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js не найден.
  echo Установите Node.js LTS с сайта https://nodejs.org
  echo После установки запустите этот файл снова.
  start https://nodejs.org
  pause
  exit /b 1
)

if not exist "package.json" (
  echo.
  echo Файл package.json не найден.
  echo Распакуйте архив целиком и запустите файл из корневой папки.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo.
  echo Устанавливаю зависимости, подождите 1-2 минуты...
  call npm install
  if errorlevel 1 (
    echo.
    echo Ошибка npm install.
    pause
    exit /b 1
  )
)

echo.
echo Запускаю сайт...
echo Браузер откроется автоматически: http://localhost:5173/
echo Не закрывайте это окно, пока смотрите сайт.
echo.

call npm run dev -- --open
pause