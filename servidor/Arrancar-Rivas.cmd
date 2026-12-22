@echo off
setlocal
cd /d "%~dp0"
where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo Instala Node.js 22 o superior antes de iniciar la partida.
  pause
  exit /b 1
)
if not exist "node_modules\ws\package.json" (
  call npm.cmd ci --omit=dev
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo.
echo Abre http://127.0.0.1:8787/ y pulsa Jugar online.
echo Puedes abrir otra ventana del navegador para comprobar la sala.
echo Deja esta ventana abierta mientras se juega.
echo.
call npm.cmd start
pause
