import asyncio
from fastapi import APIRouter, Depends, BackgroundTasks, Query
from app.core.security import get_current_user_id
from app.core.exceptions import NotFoundException, ForbiddenException
from app.services.analysis_service import AnalysisService
from app.models.schemas import AnalysisRequest, AnalysisType

router = APIRouter(prefix="/analysis", tags=["Analysis"])
analysis_service = AnalysisService()


@router.post("/", status_code=202)
async def create_analysis(
    data: AnalysisRequest,
    background_tasks: BackgroundTasks,
    user_id: str = Depends(get_current_user_id),
):
    """Start a new profile analysis. Returns immediately with an analysis ID."""
    analysis_id = await analysis_service.create_analysis(
        user_id=user_id,
        analysis_type=data.analysis_type,
        github_username=data.github_username,
        target_role=data.target_role,
    )

    if data.analysis_type == AnalysisType.GITHUB and data.github_username:
        background_tasks.add_task(
            analysis_service.run_github_analysis,
            analysis_id=analysis_id,
            github_username=data.github_username,
            target_role=data.target_role,
        )

    return {
        "analysis_id": analysis_id,
        "status": "pending",
        "message": "Analysis started. Poll /analysis/{id} for results.",
    }


@router.get("/{analysis_id}")
async def get_analysis(
    analysis_id: str,
    user_id: str = Depends(get_current_user_id),
):
    """Get the current status and results of an analysis."""
    doc = await analysis_service.get_analysis(analysis_id, user_id)
    if not doc:
        raise NotFoundException("Analysis not found")
    return doc


@router.get("/")
async def list_analyses(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=50),
    user_id: str = Depends(get_current_user_id),
):
    """List all analyses for the current user."""
    return await analysis_service.list_user_analyses(user_id, page, page_size)
