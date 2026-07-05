@echo off
cd /d D:\AlBurujProjects\orzu-ecommerce
set PATH=D:\Alburooj\node-portable\node-v20.18.0-win-x64;%PATH%
echo Starting ORZU dev server...
call npm run dev 2>&1
