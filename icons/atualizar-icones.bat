@echo off
rem Atualiza os icones do projeto (public/icons) com os arquivos desta pasta.
rem Uso: duplo-clique  ou  atualizar-icones.bat [qualquer-argumento para nao pausar]
setlocal enabledelayedexpansion

set "SRC=%~dp0"
set "DEST=%~dp0..\public\icons"

if not exist "%DEST%" mkdir "%DEST%"

echo Copiando icones de:
echo   %SRC%
echo para:
echo   %DEST%
echo.

set COPIADOS=0
for %%F in ("%SRC%*.*") do (
  if /I not "%%~xF"==".bat" (
    copy /Y "%%~fF" "%DEST%\%%~nxF" >nul
    if errorlevel 1 (
      echo  [ERRO] %%~nxF
    ) else (
      echo  [ok]   %%~nxF
      set /a COPIADOS+=1
    )
  )
)

echo.
echo !COPIADOS! arquivo(s) copiado(s).
if "%~1"=="" pause
exit /b 0
