@echo off
chcp 65001 >nul
rem ============================================================
rem  Fragomania: запуск сайту подвійним кліком.
rem  Встановлює пакети (якщо їх ще немає), запускає сервер
rem  і відкриває сайт у браузері. Щоб зупинити, закрий це вікно.
rem ============================================================
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js не знайдено. Встанови його з https://nodejs.org і запусти цей файл ще раз.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Встановлюю пакети, це займе хвилину...
  call npm install --no-fund --no-audit
)

start "" http://localhost:3000
node server.js
echo.
echo Сервер зупинився. Якщо вище є помилка EADDRINUSE, сайт уже запущено в іншому вікні.
pause
