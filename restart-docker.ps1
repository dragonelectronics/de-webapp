# PowerShell script to restart Docker containers with new configuration

Write-Host "Stopping existing containers..." -ForegroundColor Yellow
docker-compose down

Write-Host "Building and starting containers with new configuration..." -ForegroundColor Green
docker-compose up --build -d

Write-Host "Waiting for containers to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "Checking container status..." -ForegroundColor Green
docker-compose ps

Write-Host "`nContainers should now be running with CORS support!" -ForegroundColor Green
Write-Host "WordPress: http://localhost:8080" -ForegroundColor Cyan
Write-Host "phpMyAdmin: http://localhost:8081" -ForegroundColor Cyan
Write-Host "GraphQL endpoint: http://localhost:8080/graphql" -ForegroundColor Cyan
Write-Host "`nYou can now start your Nuxt app with: npm run dev" -ForegroundColor Yellow 