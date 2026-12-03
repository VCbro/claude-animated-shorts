@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Saari ZIP khol raha hoon...
for %%f in (Claude_Part*.zip) do (
  echo   %%f
  tar -xf "%%f"
)
echo.
echo Ho gaya! "Claude_Sab_Kuchh" folder dekhiye.
pause
