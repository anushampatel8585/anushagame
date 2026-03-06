@echo off
echo ===================================
echo   CYBER DRIVE - Setup Script
echo ===================================
echo.

REM Create public folders
if not exist "public\assets" mkdir public\assets
if not exist "public\sounds" mkdir public\sounds

REM Detect where assets are - check multiple possible locations
set ASSETS_SRC=
set SOUNDS_SRC=

REM Check 1: Two levels up (anushanew\assets)
if exist "..\..\assets\player_car.png" (
  set ASSETS_SRC=..\..\assets
  set SOUNDS_SRC=..\..\sounds
  echo Found assets at: ..\..\assets
  goto :copy_files
)

REM Check 2: One level up
if exist "..\assets\player_car.png" (
  set ASSETS_SRC=..\assets
  set SOUNDS_SRC=..\sounds
  echo Found assets at: ..\assets
  goto :copy_files
)

REM Check 3: Same level
if exist "assets\player_car.png" (
  set ASSETS_SRC=assets
  set SOUNDS_SRC=sounds
  echo Found assets at: .\assets
  goto :copy_files
)

REM Check 4: Desktop\anushanew directly
if exist "%USERPROFILE%\Desktop\anushanew\assets\player_car.png" (
  set ASSETS_SRC=%USERPROFILE%\Desktop\anushanew\assets
  set SOUNDS_SRC=%USERPROFILE%\Desktop\anushanew\sounds
  echo Found assets at Desktop\anushanew\assets
  goto :copy_files
)

echo.
echo ERROR: Could not find assets folder!
echo.
echo Please manually copy your assets:
echo   - All .jpg/.png files -> public\assets\
echo   - All .mp3 files      -> public\sounds\
echo.
goto :npm_install

:copy_files
echo.
echo [1/3] Copying assets...
for %%f in (
  cyber_city_background.jpg
  game_over_background.png
  hud_dashboard.png
  laser_gate.png
  menu_background.png
  nitro_flame.png
  obstacle_barrier.png
  obstacle_spike.png
  player_car.png
  road_texture.jpg
  spark_particles.png
  speedometer.png
) do (
  if exist "%ASSETS_SRC%\%%f" (
    copy "%ASSETS_SRC%\%%f" "public\assets\%%f" >nul
    echo   OK: %%f
  ) else (
    echo   MISSING: %%f
  )
)

echo.
echo [2/3] Copying sounds...
for %%f in (
  car_crash.mp3
  cyberpunk_ambience.mp3
  engine_accelerate.mp3
  engine_idle.mp3
  nitro_boost.mp3
  ui_click.mp3
) do (
  if exist "%SOUNDS_SRC%\%%f" (
    copy "%SOUNDS_SRC%\%%f" "public\sounds\%%f" >nul
    echo   OK: %%f
  ) else (
    echo   MISSING: %%f
  )
)

:npm_install
echo.
echo [3/3] Installing npm packages...
call npm install

echo.
echo ===================================
echo   DONE! Now run:  npm run dev
echo   Then open:  http://localhost:5173
echo ===================================
pause
