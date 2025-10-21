# Docker Desktop Startup Script for Windows
# Run this script to start Docker Desktop and verify it's running

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Docker Desktop Startup Helper" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if Docker Desktop is already running
Write-Host "[1/5] Checking if Docker Desktop is running..." -ForegroundColor Yellow
$dockerProcess = Get-Process -Name "Docker Desktop" -ErrorAction SilentlyContinue

if ($dockerProcess) {
    Write-Host "✓ Docker Desktop is already running!" -ForegroundColor Green
} else {
    Write-Host "✗ Docker Desktop is not running" -ForegroundColor Red
    
    # Step 2: Try to start Docker Desktop
    Write-Host ""
    Write-Host "[2/5] Attempting to start Docker Desktop..." -ForegroundColor Yellow
    
    $dockerPath = "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    
    if (Test-Path $dockerPath) {
        Start-Process $dockerPath
        Write-Host "✓ Docker Desktop started" -ForegroundColor Green
        Write-Host "⏳ Waiting for Docker to initialize (this may take 30-60 seconds)..." -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    } else {
        Write-Host "✗ Docker Desktop not found at: $dockerPath" -ForegroundColor Red
        Write-Host ""
        Write-Host "Please install Docker Desktop from: https://www.docker.com/products/docker-desktop" -ForegroundColor Cyan
        Write-Host ""
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""

# Step 3: Wait for Docker daemon to be ready
Write-Host "[3/5] Waiting for Docker daemon to be ready..." -ForegroundColor Yellow

$maxAttempts = 30
$attempt = 0
$dockerReady = $false

while ($attempt -lt $maxAttempts) {
    try {
        $result = docker version 2>&1
        if ($LASTEXITCODE -eq 0) {
            $dockerReady = $true
            break
        }
    } catch {
        # Docker not ready yet
    }
    
    $attempt++
    Write-Host "  Attempt $attempt/$maxAttempts..." -ForegroundColor Gray
    Start-Sleep -Seconds 2
}

if ($dockerReady) {
    Write-Host "✓ Docker daemon is ready!" -ForegroundColor Green
} else {
    Write-Host "✗ Docker daemon failed to start within 60 seconds" -ForegroundColor Red
    Write-Host ""
    Write-Host "Troubleshooting steps:" -ForegroundColor Yellow
    Write-Host "1. Check if Docker Desktop is showing errors in the system tray" -ForegroundColor White
    Write-Host "2. Try restarting Docker Desktop manually" -ForegroundColor White
    Write-Host "3. Check Windows Event Viewer for Docker errors" -ForegroundColor White
    Write-Host "4. Ensure WSL 2 is installed: wsl --install" -ForegroundColor White
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Step 4: Display Docker information
Write-Host "[4/5] Docker Information:" -ForegroundColor Yellow
docker version --format "  Client Version: {{.Client.Version}}"
docker version --format "  Server Version: {{.Server.Version}}"
Write-Host ""

# Step 5: Check Docker Compose
Write-Host "[5/5] Checking Docker Compose..." -ForegroundColor Yellow
try {
    $composeVersion = docker-compose version --short 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ Docker Compose Version: $composeVersion" -ForegroundColor Green
    } else {
        Write-Host "✗ Docker Compose not available" -ForegroundColor Red
    }
} catch {
    Write-Host "✗ Docker Compose not found" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Docker Desktop is Ready!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can now run:" -ForegroundColor Yellow
Write-Host "  docker-compose up -d" -ForegroundColor White
Write-Host ""
Write-Host "Or run this to start the backend:" -ForegroundColor Yellow
Write-Host "  .\start-docker-backend.ps1" -ForegroundColor White
Write-Host ""
