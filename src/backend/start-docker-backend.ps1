# Complete Docker Backend Startup Script
# This script starts Docker Desktop (if needed) and launches the backend services

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "ShopEase Backend - Docker Startup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check .env file exists
Write-Host "[1/6] Checking environment configuration..." -ForegroundColor Yellow
if (-Not (Test-Path ".env")) {
    Write-Host "✗ .env file not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "Creating .env from .env.example..." -ForegroundColor Yellow
    
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✓ Created .env file" -ForegroundColor Green
        Write-Host ""
        Write-Host "⚠ IMPORTANT: Please edit .env file and add your OPENAI_API_KEY" -ForegroundColor Yellow
        Write-Host ""
        $response = Read-Host "Open .env file now? (Y/N)"
        if ($response -eq "Y" -or $response -eq "y") {
            notepad .env
            Write-Host ""
            Read-Host "Press Enter after saving the .env file"
        }
    } else {
        Write-Host "✗ .env.example not found" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✓ .env file exists" -ForegroundColor Green
}

Write-Host ""

# Step 2: Check if Docker Desktop is running
Write-Host "[2/6] Checking Docker Desktop..." -ForegroundColor Yellow
$dockerProcess = Get-Process -Name "Docker Desktop" -ErrorAction SilentlyContinue

if (-Not $dockerProcess) {
    Write-Host "✗ Docker Desktop is not running" -ForegroundColor Red
    Write-Host "⏳ Starting Docker Desktop..." -ForegroundColor Yellow
    
    $dockerPath = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    if (Test-Path $dockerPath) {
        Start-Process $dockerPath
        Write-Host "✓ Docker Desktop started" -ForegroundColor Green
        Write-Host "⏳ Waiting for Docker to initialize..." -ForegroundColor Yellow
        Start-Sleep -Seconds 10
    } else {
        Write-Host "✗ Docker Desktop not found" -ForegroundColor Red
        Write-Host "Please install from: https://www.docker.com/products/docker-desktop" -ForegroundColor Cyan
        Read-Host "Press Enter to exit"
        exit 1
    }
} else {
    Write-Host "✓ Docker Desktop is running" -ForegroundColor Green
}

Write-Host ""

# Step 3: Wait for Docker daemon
Write-Host "[3/6] Waiting for Docker daemon..." -ForegroundColor Yellow
$maxAttempts = 20
$attempt = 0

while ($attempt -lt $maxAttempts) {
    try {
        docker version 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Docker daemon is ready" -ForegroundColor Green
            break
        }
    } catch {}
    
    $attempt++
    if ($attempt -ge $maxAttempts) {
        Write-Host "✗ Docker daemon timeout" -ForegroundColor Red
        Write-Host "Please check Docker Desktop for errors" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
    
    Start-Sleep -Seconds 2
}

Write-Host ""

# Step 4: Stop existing containers (if any)
Write-Host "[4/6] Checking for existing containers..." -ForegroundColor Yellow
$runningContainers = docker-compose ps -q 2>&1

if ($runningContainers) {
    Write-Host "⏳ Stopping existing containers..." -ForegroundColor Yellow
    docker-compose down
    Write-Host "✓ Existing containers stopped" -ForegroundColor Green
} else {
    Write-Host "✓ No existing containers" -ForegroundColor Green
}

Write-Host ""

# Step 5: Build and start services
Write-Host "[5/6] Building and starting services..." -ForegroundColor Yellow
Write-Host "This may take a few minutes on first run..." -ForegroundColor Gray
Write-Host ""

docker-compose up -d --build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Services started successfully!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "✗ Failed to start services" -ForegroundColor Red
    Write-Host "Check the error messages above" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Step 6: Display status
Write-Host "[6/6] Service Status:" -ForegroundColor Yellow
Write-Host ""
docker-compose ps

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Backend is Running!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 API Documentation: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host "📖 ReDoc: http://localhost:8000/redoc" -ForegroundColor Cyan
Write-Host "🗄️  Database: localhost:5432" -ForegroundColor Cyan
Write-Host ""
Write-Host "Useful commands:" -ForegroundColor Yellow
Write-Host "  View logs:        docker-compose logs -f backend" -ForegroundColor White
Write-Host "  Stop services:    docker-compose down" -ForegroundColor White
Write-Host "  Restart:          docker-compose restart backend" -ForegroundColor White
Write-Host "  Access shell:     docker-compose exec backend bash" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop watching (containers will keep running)" -ForegroundColor Gray
Write-Host ""

# Follow logs
docker-compose logs -f backend
