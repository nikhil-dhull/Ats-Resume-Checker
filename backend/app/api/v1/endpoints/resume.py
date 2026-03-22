from fastapi import APIRouter, Depends, UploadFile, File, Form
from typing import Optional
from app.core.security import get_current_user_id
from app.services.resume_service import ResumeService

router = APIRouter(prefix="/resume", tags=["Resume"])
resume_service = ResumeService()


@router.post("/analyze")
async def analyze_resume(
    file: UploadFile = File(...),
    target_role: Optional[str] = Form(None),
    user_id: str = Depends(get_current_user_id),
):
    """Upload and analyze a resume (PDF, DOCX, or TXT)."""
    content = await file.read()
    result = await resume_service.analyze(
        file_content=content,
        filename=file.filename,
        target_role=target_role,
    )
    return result
