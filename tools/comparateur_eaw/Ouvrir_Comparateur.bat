@echo off
title Comparateur Stargate EAW vs SGR2
cd /d "%~dp0"
echo Demarrage du serveur local du Comparateur Stargate EAW vs SGR2...
if not exist renders mkdir renders
node inventory.mjs
if errorlevel 1 pause
start "" http://127.0.0.1:8789/
node server.mjs
pause
