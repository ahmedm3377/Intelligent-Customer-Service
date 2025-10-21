# Docker Deployment Guide

**Project:** ShopEase Customer Support System - Backend  
**Date:** October 21, 2025  
**Version:** 1.0.0

---

## Table of Contents
1. [Quick Start](#quick-start)
2. [Prerequisites](#prerequisites)
3. [Docker Setup](#docker-setup)
4. [Environment Configuration](#environment-configuration)
5. [Build and Run](#build-and-run)
6. [Docker Commands Reference](#docker-commands-reference)
7. [Troubleshooting](#troubleshooting)
8. [Production Deployment](#production-deployment)

---

## 1. Quick Start

### Fastest Way to Get Running

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Edit .env with your API keys
# Add your OPENAI_API_KEY

# 3. Start all services
docker-compose up -d

# 4. Check logs
docker-compose logs -f backend

# 5. Access API
# Open: http://localhost:8000/docs
```

---

## 2. Prerequisites

### Required Software

| Software | Version | Purpose |
|----------|---------|---------|
| Docker | 20.10+ | Container runtime |
| Docker Compose | 2.0+ | Multi-container orchestration |

### Check Installation

```bash
# Check Docker
docker --version
# Expected: Docker version 20.10.x or higher

# Check Docker Compose
docker-compose --version
# Expected: Docker Compose version 2.x.x or higher
```

### Install Docker (if needed)

**Windows:**
- Download Docker Desktop from [docker.com](https://www.docker.com/products/docker-desktop)
- Install and restart your computer

**macOS:**
```bash
brew install --cask docker
```

**Linux (Ubuntu/Debian):**
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

---

## 3. Docker Setup

### Project Structure

```
backend/
├── Dockerfile              # Multi-stage Docker build
├── docker-compose.yml      # Service orchestration
├── .dockerignore          # Files to exclude from build
├── .env.example           # Environment template
├── .env                   # Your configuration (create this)
├── requirements.txt       # Python dependencies
└── app/                   # Application code
```

### Dockerfile Overview

The Dockerfile uses **multi-stage builds** for optimization:

```dockerfile
Stage 1: base        → Python 3.11 slim + system deps
Stage 2: dependencies → Install Python packages
Stage 3: production   → Optimized production image
Stage 4: development  → Hot-reload enabled
```

**Benefits:**
- ✅ Smaller final image size
- ✅ Faster builds (caching)
- ✅ Separate dev/prod environments
- ✅ Security (non-root user)

---

## 4. Environment Configuration

### Create Environment File

```bash
# Copy the example file
cp .env.example .env
```

### Edit `.env` File

```bash
# Use your favorite editor
notepad .env        # Windows
nano .env           # Linux/macOS
code .env           # VS Code
```

### Required Variables

```env
# ✅ REQUIRED: Database
DATABASE_URL=postgresql://postgres:root@postgres:5432/shopease_project_db

# ✅ REQUIRED: JWT Security
SECRET_KEY=your-super-secret-key-at-least-32-characters-long
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# ✅ REQUIRED: OpenAI API
OPENAI_API_KEY=sk-your-actual-openai-api-key-here

# ⚙️ OPTIONAL: LLM Settings
LLM_MODEL=gpt-3.5-turbo
LLM_TEMPERATURE=0.7
LLM_MAX_TOKENS=1000
```

### Generate Secure SECRET_KEY

**PowerShell (Windows):**
```powershell
# Generate a secure random key
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
```

**Python:**
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

**OpenSSL:**
```bash
openssl rand -hex 32
```

---

## 5. Build and Run

### Option A: Production Mode (Recommended)

```bash
# Build and start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

**Services Started:**
- 🗄️ PostgreSQL database (port 5432)
- 🚀 FastAPI backend (port 8000)

**Access Points:**
- API Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
- API Base: http://localhost:8000/api/v1

---

### Option B: Development Mode (Hot Reload)

```bash
# Start with development profile
docker-compose --profile development up -d

# This starts:
# - postgres (port 5432)
# - backend-dev (port 8001) with hot reload
```

**Features:**
- ✅ Hot reload on code changes
- ✅ Volume mounted for live updates
- ✅ Runs on port 8001 (doesn't conflict with production)

**Access Points:**
- API Docs: http://localhost:8001/docs

---

### Option C: Build Only (No Start)

```bash
# Build images without starting
docker-compose build

# Build with no cache (fresh build)
docker-compose build --no-cache
```

---

### Option D: Manual Docker Build

```bash
# Build production image
docker build -t shopease-backend:latest --target production .

# Build development image
docker build -t shopease-backend:dev --target development .

# Run production container
docker run -d \
  --name shopease_backend \
  -p 8000:8000 \
  --env-file .env \
  shopease-backend:latest

# Run with environment variables
docker run -d \
  -p 8000:8000 \
  -e DATABASE_URL="postgresql://postgres:root@localhost:5432/shopease_project_db" \
  -e SECRET_KEY="your-secret-key" \
  -e OPENAI_API_KEY="sk-your-key" \
  shopease-backend:latest
```

---

## 6. Docker Commands Reference

### Service Management

```bash
# Start all services
docker-compose up -d

# Start specific service
docker-compose up -d backend

# Stop all services
docker-compose down

# Stop and remove volumes (⚠️ deletes database)
docker-compose down -v

# Restart a service
docker-compose restart backend

# View service status
docker-compose ps
```

---

### Logs and Debugging

```bash
# View all logs
docker-compose logs

# Follow logs (live)
docker-compose logs -f

# Logs for specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend

# Save logs to file
docker-compose logs backend > backend-logs.txt
```

---

### Container Access

```bash
# Execute command in container
docker-compose exec backend bash

# Run Python shell
docker-compose exec backend python

# Check Python version
docker-compose exec backend python --version

# Run database migrations
docker-compose exec backend alembic upgrade head

# Create a manager account
docker-compose exec backend python create_manager_account.py
```

---

### Database Management

```bash
# Access PostgreSQL shell
docker-compose exec postgres psql -U postgres -d shopease_project_db

# Backup database
docker-compose exec postgres pg_dump -U postgres shopease_project_db > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres shopease_project_db < backup.sql

# View database logs
docker-compose logs -f postgres
```

---

### Image Management

```bash
# List all images
docker images

# Remove unused images
docker image prune

# Remove specific image
docker rmi shopease-backend:latest

# Remove all stopped containers
docker container prune

# Clean up everything (⚠️ careful!)
docker system prune -a
```

---

### Health Checks

```bash
# Check container health
docker-compose ps

# Inspect container health
docker inspect --format='{{.State.Health.Status}}' shopease_backend

# View health check logs
docker inspect --format='{{json .State.Health}}' shopease_backend | python -m json.tool
```

---

## 7. Troubleshooting

### Problem: Container Won't Start

**Symptoms:**
```
Error: Container exits immediately
```

**Solutions:**
```bash
# Check logs for errors
docker-compose logs backend

# Check if port is already in use
netstat -ano | findstr :8000     # Windows
lsof -i :8000                    # macOS/Linux

# Remove and rebuild
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

---

### Problem: Database Connection Failed

**Symptoms:**
```
sqlalchemy.exc.OperationalError: could not connect to server
```

**Solutions:**
```bash
# 1. Check if PostgreSQL is running
docker-compose ps postgres

# 2. Check PostgreSQL logs
docker-compose logs postgres

# 3. Wait for database to be ready
docker-compose up -d postgres
sleep 10
docker-compose up -d backend

# 4. Test connection manually
docker-compose exec postgres psql -U postgres -d shopease_project_db
```

---

### Problem: Module Not Found

**Symptoms:**
```
ModuleNotFoundError: No module named 'fastapi'
```

**Solutions:**
```bash
# Rebuild with no cache
docker-compose build --no-cache backend

# Check if requirements.txt was copied
docker-compose exec backend pip list

# Manually install if needed
docker-compose exec backend pip install -r requirements.txt
```

---

### Problem: Permission Denied

**Symptoms:**
```
PermissionError: [Errno 13] Permission denied
```

**Solutions:**
```bash
# Windows: Run Docker Desktop as Administrator

# Linux: Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Or run with sudo
sudo docker-compose up -d
```

---

### Problem: Out of Disk Space

**Symptoms:**
```
Error: no space left on device
```

**Solutions:**
```bash
# Clean up unused resources
docker system prune -a

# Remove unused volumes
docker volume prune

# Check disk usage
docker system df
```

---

### Problem: API Returns 500 Error

**Solutions:**
```bash
# 1. Check backend logs
docker-compose logs -f backend

# 2. Check if .env variables are set
docker-compose exec backend env | grep OPENAI_API_KEY

# 3. Restart backend
docker-compose restart backend

# 4. Access container shell to debug
docker-compose exec backend bash
python -c "from app.core.config import settings; print(settings.OPENAI_API_KEY)"
```

---

## 8. Production Deployment

### Security Checklist

- [ ] Change default `SECRET_KEY` (use 32+ character random string)
- [ ] Change default database password
- [ ] Set `ACCESS_TOKEN_EXPIRE_MINUTES` appropriately
- [ ] Use HTTPS (add reverse proxy like Nginx)
- [ ] Restrict CORS origins in `app/main.py`
- [ ] Set environment variables securely (don't commit `.env`)
- [ ] Enable Docker security scanning
- [ ] Use specific image tags (not `latest`)
- [ ] Set up log rotation
- [ ] Configure firewall rules

---

### Production docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - backend_network

  backend:
    build:
      context: .
      target: production
    restart: always
    ports:
      - "8000:8000"
    env_file:
      - .env.production
    depends_on:
      - postgres
    networks:
      - backend_network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

volumes:
  postgres_data:

networks:
  backend_network:
    driver: bridge
```

---

### Reverse Proxy (Nginx)

Add Nginx for HTTPS:

```yaml
  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
    networks:
      - backend_network
```

---

### Monitoring

```bash
# Monitor resource usage
docker stats

# Monitor specific container
docker stats shopease_backend

# Export metrics
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"
```

---

### Backup Strategy

```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker-compose exec -T postgres pg_dump -U postgres shopease_project_db | gzip > "backup_${DATE}.sql.gz"
echo "Backup created: backup_${DATE}.sql.gz"
EOF

chmod +x backup.sh

# Schedule with cron (Linux)
# Add to crontab: 0 2 * * * /path/to/backup.sh
```

---

### CI/CD Integration

**GitHub Actions Example:**

```yaml
name: Build and Push Docker Image

on:
  push:
    branches: [ main ]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker image
        run: docker build -t shopease-backend:${{ github.sha }} .
      
      - name: Push to registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker push shopease-backend:${{ github.sha }}
```

---

## Summary

### Quick Commands

| Task | Command |
|------|---------|
| **Start** | `docker-compose up -d` |
| **Stop** | `docker-compose down` |
| **Logs** | `docker-compose logs -f backend` |
| **Restart** | `docker-compose restart backend` |
| **Shell** | `docker-compose exec backend bash` |
| **Database** | `docker-compose exec postgres psql -U postgres -d shopease_project_db` |
| **Clean Up** | `docker system prune -a` |

---

### Useful Links

- 📚 Docker Documentation: https://docs.docker.com/
- 🐳 Docker Hub: https://hub.docker.com/
- 📖 FastAPI in Containers: https://fastapi.tiangolo.com/deployment/docker/
- 🔒 Docker Security: https://docs.docker.com/engine/security/

---

**Document Version:** 1.0.0  
**Last Updated:** October 21, 2025  
**Status:** ✅ Production Ready
