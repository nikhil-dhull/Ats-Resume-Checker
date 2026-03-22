from fastapi import APIRouter
from app.api.v1.endpoints import auth, analysis, github, resume, recommendations

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth.router)
api_router.include_router(analysis.router)
api_router.include_router(github.router)
api_router.include_router(resume.router)
api_router.include_router(recommendations.router)
