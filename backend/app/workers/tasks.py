import asyncio
from app.workers.celery_app import celery_app
from app.utils.logger import logger


def run_async(coro):
    """Run an async coroutine inside a Celery task."""
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    name="app.workers.tasks.run_github_analysis",
)
def run_github_analysis_task(self, analysis_id: str, github_username: str, target_role: str = None):
    """Celery task to run GitHub analysis in the background."""
    try:
        from app.database.mongodb import connect_to_mongo
        from app.database.redis_client import connect_to_redis
        from app.services.analysis_service import AnalysisService

        async def _run():
            await connect_to_mongo()
            await connect_to_redis()
            service = AnalysisService()
            await service.run_github_analysis(analysis_id, github_username, target_role)

        run_async(_run())
        logger.info(f"Celery task completed for analysis_id={analysis_id}")
    except Exception as e:
        logger.error(f"Celery task failed for analysis_id={analysis_id}: {e}")
        self.retry(exc=e)


@celery_app.task(
    bind=True,
    max_retries=3,
    default_retry_delay=60,
    name="app.workers.tasks.run_resume_analysis",
)
def run_resume_analysis_task(self, analysis_id: str, resume_text: str, target_role: str = None):
    """Celery task to run resume analysis in the background."""
    try:
        from app.services.ai_model_service import AIModelService
        service = AIModelService()
        result = service.analyze_resume(resume_text, target_role)
        logger.info(f"Resume analysis completed for analysis_id={analysis_id}")
        return result
    except Exception as e:
        logger.error(f"Resume task failed: {e}")
        self.retry(exc=e)
