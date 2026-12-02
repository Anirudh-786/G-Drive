@echo off
echo Starting Google Drive Microservices Architecture...
echo.

start "Storage-Service (8082)" cmd /k "cd /d d:\G-Drive\Storage-Service && mvn spring-boot:run"
timeout /t 5

start "Drive-Service (8081)" cmd /k "cd /d d:\G-Drive\Drive-Service && mvn spring-boot:run"
timeout /t 5

start "Auth-Service (8084)" cmd /k "cd /d d:\G-Drive\Auth-Service && mvn spring-boot:run"
timeout /t 5

start "Gateway-Service (8080)" cmd /k "cd /d d:\G-Drive\Gateway-Service && mvn spring-boot:run"
timeout /t 5

start "Frontend-Service (3000)" cmd /k "cd /d d:\G-Drive\Frontend-Service && npm run dev"

echo.
echo All microservices launched!
echo Access Google Drive Web Application at: http://localhost:3000
echo Access API Gateway at: http://localhost:8080
pause
