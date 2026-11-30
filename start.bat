@echo off
chcp 65001 >nul
if not exist node_modules (
  echo Installing packages...
  call npm install
)
node index.js
pause
