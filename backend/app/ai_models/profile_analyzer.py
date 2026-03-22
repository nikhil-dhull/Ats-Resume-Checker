"""
Combined profile analyzer — orchestrates GitHub + Resume signals.
"""
from typing import Optional
from app.services.ai_model_service import AIModelService


class ProfileAnalyzer:
    def __init__(self):
        self._svc = AIModelService()

    def generate_recommendations(self, analysis_data: dict, target_role: Optional[str] = None) -> list:
        return self._svc.generate_recommendations(analysis_data, target_role)

    def suggest_career_path(self, skills: list, experience_years: float) -> dict:
        return self._svc.suggest_career_path(skills, experience_years)
