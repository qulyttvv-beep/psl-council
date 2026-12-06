@echo off
title PSL Council
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  node server.js
) else (
  echo Node.js isn't installed, so the page opens straight from the file instead.
  echo Pasting your OpenRouter key works; "Sign in with OpenRouter" needs Node.
  start "" "%~dp0public\index.html"
  pause
)
