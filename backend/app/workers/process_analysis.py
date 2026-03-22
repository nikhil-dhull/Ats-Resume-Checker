"""
Helper module for running analysis pipeline steps.
Imported by Celery tasks to keep task definitions thin.
"""
from app.utils.logger import logger


async def process_github_analysis(analysis_id: str, github_username: str, target_role=None):
    from app.database.mongodb import connect_to_mongo
    from app.database.redis_client import connect_to_redis
    from app.services.analysis_service import AnalysisService

    await connect_to_mongo()
    await connect_to_redis()

    service = AnalysisService()
    await service.run_github_analysis(analysis_id, github_username, target_role)
    logger.info(f"process_github_analysis done: {analysis_id}")
