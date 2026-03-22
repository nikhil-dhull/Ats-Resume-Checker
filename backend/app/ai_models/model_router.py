"""
Model router — selects the correct AI analyzer based on input type.
Thin dispatch layer so endpoints don't import analyzers directly.
"""
from app.services.ai_model_service import AIModelService

_service = None


def get_ai_service() -> AIModelService:
    global _service
    if _service is None:
        _service = AIModelService()
    return _service
