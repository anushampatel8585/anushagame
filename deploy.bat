@echo off
echo ===================================
echo   CYBER DRIVE - Git Push Script
echo ===================================
echo.

REM Initialize git if not already done
if not exist ".git" (
  echo Initializing git repository...
  git init
  git branch -M main
)

echo Adding all files...
git add .

echo.
set /p msg=Enter commit message (or press Enter for default): 
if "%msg%"=="" set msg=feat: initial CYBER DRIVE game commit

git commit -m "%msg%"

echo.
echo ===================================
echo NEXT STEPS TO DEPLOY ON NETLIFY:
echo ===================================
echo.
echo 1. Go to https://github.com/new
echo 2. Create a NEW repository (name: cyber-drive)
echo 3. Copy the remote URL shown
echo 4. Run: git remote add origin YOUR_URL_HERE
echo 5. Run: git push -u origin main
echo.
echo Then on Netlify:
echo 1. Go to https://app.netlify.com
echo 2. Click "Add new site" > "Import an existing project"
echo 3. Connect GitHub and select "cyber-drive"
echo 4. Build command: npm run build
echo 5. Publish directory: dist
echo 6. Click "Deploy site"
echo.
echo Your game will be live in ~2 minutes!
echo ===================================
pause
