@echo off
set PATH=D:\Alburooj\node-portable\node-v20.18.0-win-x64;%PATH%
cd /d D:\AlBurujProjects\orzu-ecommerce
echo Starting dev server...
npm run dev
echo Dev server exited with code %ERRORLEVEL%
