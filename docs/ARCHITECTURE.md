# Architecture Overview

## System Diagram

```
Browser
  │
  ▼
Nginx (port 80)
  ├── /          → Frontend (React, static)
  ├── /api/v1/*  → FastAPI Backend
  └── /docs      → Swagger UI

FastAPI Backend
  ├── Auth endpoints (JWT)
  ├── Analysis endpoints (async, background tasks)
  ├── GitHub endpoints
  ├── Resume endpoints
  └── Recommendations endpoints
        │
        ├── MongoDB  ← stores users, analyses, recommendations
        ├── Redis    ← caching, Celery broker
        └── Anthropic Claude API ← AI analysis

Celery Worker
  └── Runs analysis tasks in background
        ├── Calls GitHub REST API
        ├── Calls Claude API (analysis + recommendations)
        └── Writes results to MongoDB
```

## Key Design Decisions

### Async Analysis Pipeline
Analysis is intentionally async:
1. POST `/analysis/` returns immediately with `analysis_id`
2. Background task runs GitHub fetch + Claude analysis
3. Frontend polls GET `/analysis/{id}` every 3 seconds
4. When `status=completed`, results are displayed

This prevents HTTP timeout on slow AI responses.

### Claude as the AI Layer
All AI functionality goes through `AIModelService` which wraps the Anthropic SDK.
Claude handles:
- GitHub profile scoring (structured JSON output)
- README quality assessment
- Resume parsing + ATS scoring
- Career recommendations generation
- Career path suggestions

### Caching Strategy
- GitHub profiles cached in Redis for 1 hour
- Analysis results cached for 5 minutes
- Recommendations cached for 5 minutes

### Data Models (MongoDB Collections)
- `users` — auth, profile
- `analyses` — status, result, metadata
- `recommendations` — linked to analysis_id
