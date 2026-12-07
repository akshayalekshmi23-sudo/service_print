@echo off
echo Stopping ServicePrint-X Processes...
taskkill /FI "WINDOWTITLE eq ServicePrint-X Backend API*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq ServicePrint-X Frontend UI*" /F >nul 2>&1
taskkill /IM node.exe /F >nul 2>&1
echo ServicePrint-X stopped cleanly.
