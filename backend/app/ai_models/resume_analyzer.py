"""
Resume-specific analyzer — thin wrapper around AIModelService.
"""
from typing import Optional
from app.services.ai_model_service import AIModelService


class ResumeAnalyzer:
    def __init__(self):
        self._svc = AIModelService()

    def analyze(self, resume_text: str, target_role: Optional[str] = None) -> dict:
        return self._svc.analyze_resume(resume_text, target_role)
