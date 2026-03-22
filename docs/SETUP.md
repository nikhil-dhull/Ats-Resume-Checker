# Setup Guide

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Docker Desktop | 24+ | https://www.docker.com/products/docker-desktop/ |
| Git | any | https://git-scm.com/ |
| Node.js (local dev only) | 20+ | https://nodejs.org/ |
| Python (local dev only) | 3.11+ | https://python.org/ |

## Step-by-step Docker setup

### 1. Clone the repository
```bash
git clone <repo-url>
cd ai-personal-branding-assistant
```

### 2. Create environment file
```bash
make setup
# This copies backend/.env.example → backend/.env
```

### 3. Edit backend/.env
Open `backend/.env` in any text editor and fill in:
- `ANTHROPIC_API_KEY` — get from https://console.anthropic.com/
- `GITHUB_TOKEN` — get from https://github.com/settings/tokens (select `public_repo` scope)
- `SECRET_KEY` — any long random string, e.g. run: `openssl rand -hex 32`

### 4. Build Docker images (first time only)
```bash
make build
```
This takes 3–5 minutes on first run.

### 5. Start all services
```bash
make up
```

### 6. Open the app
- App: http://localhost
- API Docs: http://localhost/docs
- Celery Monitor: http://localhost:5555

## Ports used

| Service | Internal | External |
|---------|----------|----------|
| Nginx | 80 | 80 |
| FastAPI | 8000 | 8000 |
| Frontend | 80 | 3000 |
| MongoDB | 27017 | 27017 |
| Redis | 6379 | 6379 |
| Flower | 5555 | 5555 |

## Common issues

### "Port already in use"
Stop any local MongoDB/Redis/Nginx instances first, or change ports in `docker-compose.yml`.

### GitHub API rate limit (403)
Add `GITHUB_TOKEN` to your `.env` — this raises the limit from 60 to 5000 requests/hour.

### Anthropic API error
Verify `ANTHROPIC_API_KEY` is correct and has credits. Check at https://console.anthropic.com/

### Container fails to start
Check logs with:
```bash
make logs
# or for a specific service:
docker compose logs api
```
