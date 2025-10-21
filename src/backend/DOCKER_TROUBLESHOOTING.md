# Docker Desktop Not Running - Solutions

**Problem:** Docker Desktop is not running on Windows  
**Error:** `unable to get image 'postgres:15-alpine': error during connect: ... The system cannot find the file specified.`

---

## Solution 1: Start Docker Desktop (Recommended)

### Step 1: Open Docker Desktop

**Method A: Start Menu**
1. Press `Windows` key
2. Type "Docker Desktop"
3. Click on "Docker Desktop" application
4. Wait for it to fully start (30-60 seconds)
5. Look for the Docker icon in system tray (bottom-right)

**Method B: Command Line**
```powershell
# Start Docker Desktop from command line
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

### Step 2: Verify Docker is Running

```powershell
# Wait a moment for Docker to start, then check
docker version

# Should show both Client and Server versions
```

### Step 3: Run Docker Compose Again

```powershell
# Navigate to backend directory
cd "D:\Maharishi\Courses\07_ Applied Software Development\Project\src\backend"

# Start services
docker-compose up -d

# Check status
docker-compose ps
```

---

## Solution 2: Install Docker Desktop (If Not Installed)

### Download and Install

1. **Download Docker Desktop**
   - Visit: https://www.docker.com/products/docker-desktop
   - Download for Windows
   - File size: ~500 MB

2. **Install**
   - Run the installer
   - Follow installation wizard
   - **Important:** Enable WSL 2 feature when prompted
   - Restart your computer when installation completes

3. **First-Time Setup**
   - Open Docker Desktop
   - Accept terms and conditions
   - Sign in (optional, can skip)
   - Complete tutorial (optional)

4. **Verify Installation**
   ```powershell
   docker --version
   docker-compose --version
   ```

---

## Solution 3: Run Without Docker (Local Development)

If you can't use Docker right now, run the backend directly on your machine:

### Step 1: Ensure PostgreSQL is Running Locally

```powershell
# Check if PostgreSQL service is running
Get-Service -Name "postgresql*"

# If not running, start it
Start-Service -Name "postgresql-x64-15"  # Adjust version number
```

### Step 2: Update .env File

```env
# Use localhost instead of postgres container
DATABASE_URL=postgresql://postgres:root@localhost:5432/shopease_project_db
```

### Step 3: Install Python Dependencies

```powershell
# Create virtual environment (if not already created)
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

### Step 4: Run the Backend

```powershell
# Start the FastAPI server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Or use the simpler command
uvicorn app.main:app --reload
```

### Step 5: Access the API

- API Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

---

## Solution 4: Enable Docker Desktop Auto-Start

To prevent this issue in the future:

### Windows Settings

1. **Open Docker Desktop Settings**
   - Click Docker icon in system tray
   - Click "Settings" (gear icon)

2. **Enable Auto-Start**
   - Go to "General" tab
   - ✅ Check "Start Docker Desktop when you log in"
   - Click "Apply & Restart"

---

## Common Docker Desktop Issues

### Issue 1: WSL 2 Not Installed

**Error:**
```
Docker Desktop requires Windows Subsystem for Linux (WSL 2)
```

**Solution:**
```powershell
# Run as Administrator
wsl --install

# Restart computer
# Then install Docker Desktop
```

### Issue 2: Virtualization Not Enabled

**Error:**
```
Hardware assisted virtualization and data execution protection must be enabled in the BIOS
```

**Solution:**
1. Restart computer
2. Enter BIOS (usually F2, F12, or Del key)
3. Enable "Intel VT-x" or "AMD-V" (virtualization)
4. Save and exit BIOS

### Issue 3: Docker Desktop Stuck on "Starting..."

**Solution:**
```powershell
# Close Docker Desktop completely
Stop-Process -Name "Docker Desktop" -Force

# Clear Docker data (if necessary)
Remove-Item -Path "$env:APPDATA\Docker" -Recurse -Force

# Restart Docker Desktop
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

### Issue 4: Port Already in Use

**Error:**
```
Bind for 0.0.0.0:8000 failed: port is already allocated
```

**Solution:**
```powershell
# Find process using port 8000
netstat -ano | findstr :8000

# Kill the process (replace PID with actual process ID)
Stop-Process -Id <PID> -Force

# Or change port in docker-compose.yml
# Change "8000:8000" to "8001:8000"
```

---

## Quick Diagnostic Checklist

Run these commands to diagnose Docker issues:

```powershell
# 1. Check if Docker Desktop is running
Get-Process -Name "Docker Desktop" -ErrorAction SilentlyContinue

# 2. Check Docker daemon
docker version

# 3. Check Docker Compose
docker-compose version

# 4. Check WSL
wsl --status

# 5. Check virtualization
Get-ComputerInfo | Select-Object -Property "Hyper*"

# 6. Check running containers
docker ps

# 7. Check Docker disk usage
docker system df
```

---

## Troubleshooting Output Examples

### ✅ Docker Desktop Running (Good)

```powershell
PS> docker version
Client:
 Version:           24.0.6
 API version:       1.43
 Go version:        go1.20.7

Server: Docker Desktop
 Engine:
  Version:          24.0.6
  API version:      1.43
  Go version:       go1.20.7
```

### ❌ Docker Desktop Not Running (Bad)

```powershell
PS> docker version
Client:
 Version:           24.0.6
 ...

error during connect: ... cannot find the file specified
```

---

## After Starting Docker Desktop

Once Docker Desktop is running, proceed with deployment:

```powershell
# 1. Verify Docker is working
docker version

# 2. Pull required images (optional, compose will do this)
docker pull postgres:15-alpine
docker pull python:3.11-slim

# 3. Start services
docker-compose up -d

# 4. Check logs
docker-compose logs -f

# 5. Verify services are running
docker-compose ps

# Expected output:
# NAME                    STATUS              PORTS
# shopease_postgres       Up                  5432/tcp
# shopease_backend        Up                  0.0.0.0:8000->8000/tcp
```

---

## Alternative: Use Podman (Docker Alternative)

If Docker Desktop doesn't work, try Podman:

### Install Podman

```powershell
# Using Chocolatey
choco install podman-desktop

# Or download from: https://podman.io/
```

### Use Podman with Docker Commands

```powershell
# Podman has Docker-compatible CLI
podman-compose up -d

# Or create an alias
Set-Alias docker podman
Set-Alias docker-compose podman-compose
```

---

## Summary

### Quick Fix Steps:

1. ✅ Start Docker Desktop application
2. ⏳ Wait 30-60 seconds for it to fully start
3. ✅ Run `docker version` to verify
4. ✅ Run `docker-compose up -d` again

### If Docker Desktop Won't Start:

1. Check WSL 2 is installed: `wsl --install`
2. Enable virtualization in BIOS
3. Restart computer
4. Reinstall Docker Desktop

### Alternative (No Docker):

1. Run PostgreSQL locally
2. Update .env to use `localhost`
3. Use `uvicorn app.main:app --reload`

---

**Need Help?**
- Docker Desktop Docs: https://docs.docker.com/desktop/windows/
- Docker Community: https://forums.docker.com/
- WSL Documentation: https://docs.microsoft.com/en-us/windows/wsl/

---

**Document Version:** 1.0.0  
**Last Updated:** October 21, 2025  
**Status:** ✅ Complete
