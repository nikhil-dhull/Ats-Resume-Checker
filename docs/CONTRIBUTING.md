# Contributing

## Getting started

1. Fork the repo and clone locally
2. Follow the local dev setup in `SETUP.md`
3. Create a feature branch: `git checkout -b feat/my-feature`
4. Make your changes with tests
5. Push and open a Pull Request

## Code style

- Backend: PEP 8, max line length 100
- Frontend: ESLint + Prettier defaults
- Commit messages: `feat:`, `fix:`, `docs:`, `chore:` prefixes

## Adding a new analysis type

1. Add enum value to `AnalysisType` in `backend/app/models/schemas.py`
2. Add handler in `backend/app/services/analysis_service.py`
3. Add AI prompt in `backend/app/services/ai_model_service.py`
4. Add API endpoint in `backend/app/api/v1/endpoints/`
5. Add frontend form + results component
