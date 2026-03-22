.PHONY: help setup up down restart logs build clean test lint

# ─── Default ─────────────────────────────────────────────────────────────────
help:
	@echo ""
	@echo "  BrandForge — AI Personal Branding Assistant"
	@echo ""
	@echo "  make setup      → copy .env.example → .env  (edit keys first!)"
	@echo "  make up         → start all services (docker-compose up -d)"
	@echo "  make down       → stop all services"
	@echo "  make restart    → restart all services"
	@echo "  make build      → rebuild docker images"
	@echo "  make logs       → follow all logs"
	@echo "  make logs-api   → follow API logs only"
	@echo "  make clean      → remove volumes & containers"
	@echo "  make test       → run backend tests"
	@echo "  make lint       → lint backend (ruff)"
	@echo ""

# ─── Setup ───────────────────────────────────────────────────────────────────
setup:
	@if [ ! -f backend/.env ]; then \
		cp backend/.env.example backend/.env; \
		echo "✅  backend/.env created — open it and fill in your API keys."; \
	else \
		echo "⚠️   backend/.env already exists — skipping."; \
	fi
	@mkdir -p backend/uploads/resumes backend/uploads/temp backend/logs
	@touch backend/uploads/resumes/.gitkeep backend/uploads/temp/.gitkeep

# ─── Docker ──────────────────────────────────────────────────────────────────
build:
	docker compose build --no-cache

up: setup
	docker compose up -d
	@echo ""
	@echo "  🚀  Services started:"
	@echo "      App       → http://localhost"
	@echo "      API Docs  → http://localhost/docs"
	@echo "      Flower    → http://localhost:5555"
	@echo ""

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f

logs-api:
	docker compose logs -f api

logs-worker:
	docker compose logs -f worker

# ─── Dev (local, no docker) ───────────────────────────────────────────────────
dev-backend:
	cd backend && uvicorn app.main:app --reload --port 8000

dev-frontend:
	cd frontend && npm run dev

dev-worker:
	cd backend && celery -A app.workers.celery_app worker --loglevel=info

# ─── Testing / Quality ────────────────────────────────────────────────────────
test:
	cd backend && python -m pytest tests/ -v

lint:
	cd backend && python -m flake8 app/ --max-line-length=100 --ignore=E501,W503

# ─── Clean ────────────────────────────────────────────────────────────────────
clean:
	docker compose down -v --remove-orphans
	@echo "✅  All containers and volumes removed."
