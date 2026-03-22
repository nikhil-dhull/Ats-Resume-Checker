import time
import json
from datetime import datetime
from typing import Optional
from bson import ObjectId
from app.services.github_service import GitHubService
from app.services.ai_model_service import AIModelService
from app.database.mongodb import get_database
from app.models.schemas import (
    AnalysisStatus,
    AnalysisType,
    AnalysisResult,
    ScoreBreakdown,
)
from app.utils.logger import logger


def make_serializable(obj):
    """Recursively convert object to MongoDB-safe format."""
    if isinstance(obj, dict):
        return {k: make_serializable(v) for k, v in obj.items()}
    elif isinstance(obj, list):
        return [make_serializable(i) for i in obj]
    elif isinstance(obj, datetime):
        return obj.isoformat()
    elif hasattr(obj, 'model_dump'):
        return make_serializable(obj.model_dump())
    else:
        return obj


class AnalysisService:
    def __init__(self):
        self.github_service = GitHubService()
        self.ai_service = AIModelService()

    async def create_analysis(
        self,
        user_id: str,
        analysis_type: AnalysisType,
        github_username: Optional[str] = None,
        target_role: Optional[str] = None,
    ) -> str:
        db = get_database()
        doc = {
            "user_id": user_id,
            "status": AnalysisStatus.PENDING.value,
            "analysis_type": analysis_type.value,
            "github_username": github_username,
            "target_role": target_role,
            "result": None,
            "error_message": None,
            "created_at": datetime.utcnow(),
            "completed_at": None,
            "processing_time_seconds": None,
        }
        result = await db.analyses.insert_one(doc)
        return str(result.inserted_id)

    async def run_github_analysis(
        self,
        analysis_id: str,
        github_username: str,
        target_role: Optional[str] = None,
    ):
        db = get_database()
        start_time = time.time()

        await db.analyses.update_one(
            {"_id": ObjectId(analysis_id)},
            {"$set": {"status": AnalysisStatus.PROCESSING.value}},
        )

        try:
            # 1. Fetch GitHub metrics
            logger.info(f"Fetching GitHub profile: {github_username}")
            metrics = await self.github_service.get_profile_metrics(github_username)

            # 2. Run AI analysis
            logger.info(f"Running AI analysis for analysis_id={analysis_id}")
            ai_result = self.ai_service.analyze_github_profile(metrics)

            # 3. Build score breakdown safely
            score_breakdown = []
            for sb in ai_result.get("score_breakdown", []):
                try:
                    score_breakdown.append(ScoreBreakdown(**sb))
                except Exception as e:
                    logger.warning(f"Skipping invalid score breakdown item: {e}")

            # 4. Build result
            result = AnalysisResult(
                overall_score=float(ai_result.get("overall_score", 0)),
                score_breakdown=score_breakdown,
                strengths=ai_result.get("strengths", []),
                weaknesses=ai_result.get("weaknesses", []),
                github_metrics=metrics,
                ai_summary=ai_result.get("ai_summary", ""),
                skill_gap=ai_result.get("skill_gap", []),
                trending_technologies=ai_result.get("trending_technologies", []),
            )

            processing_time = time.time() - start_time

            # 5. Serialize safely for MongoDB
            result_dict = make_serializable(result.model_dump())

            await db.analyses.update_one(
                {"_id": ObjectId(analysis_id)},
                {
                    "$set": {
                        "status": AnalysisStatus.COMPLETED.value,
                        "result": result_dict,
                        "completed_at": datetime.utcnow(),
                        "processing_time_seconds": round(processing_time, 2),
                    }
                },
            )

            # 6. Generate recommendations
            await self._generate_and_store_recommendations(
                analysis_id, ai_result, target_role
            )

            logger.info(f"Analysis {analysis_id} completed in {processing_time:.2f}s")

        except Exception as e:
            logger.error(f"Analysis {analysis_id} failed: {e}")
            await db.analyses.update_one(
                {"_id": ObjectId(analysis_id)},
                {
                    "$set": {
                        "status": AnalysisStatus.FAILED.value,
                        "error_message": str(e),
                        "completed_at": datetime.utcnow(),
                    }
                },
            )
            raise

    async def get_analysis(self, analysis_id: str, user_id: str) -> Optional[dict]:
        db = get_database()
        doc = await db.analyses.find_one(
            {"_id": ObjectId(analysis_id), "user_id": user_id}
        )
        if doc:
            doc["id"] = str(doc.pop("_id"))
        return doc

    async def list_user_analyses(
        self, user_id: str, page: int = 1, page_size: int = 10
    ) -> dict:
        db = get_database()
        skip = (page - 1) * page_size
        cursor = (
            db.analyses.find({"user_id": user_id})
            .sort("created_at", -1)
            .skip(skip)
            .limit(page_size)
        )
        items = []
        async for doc in cursor:
            doc["id"] = str(doc.pop("_id"))
            items.append(doc)
        total = await db.analyses.count_documents({"user_id": user_id})
        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": (total + page_size - 1) // page_size,
        }

    async def _generate_and_store_recommendations(
        self, analysis_id: str, ai_result: dict, target_role: Optional[str]
    ):
        db = get_database()
        try:
            recs = self.ai_service.generate_recommendations(ai_result, target_role)
            if not isinstance(recs, list):
                logger.warning("Recommendations not a list, skipping")
                return
            docs = []
            for rec in recs:
                if isinstance(rec, dict):
                    doc = {
                        "analysis_id": analysis_id,
                        "created_at": datetime.utcnow(),
                    }
                    doc.update(make_serializable(rec))
                    docs.append(doc)
            if docs:
                await db.recommendations.insert_many(docs)
                logger.info(f"Stored {len(docs)} recommendations for {analysis_id}")
        except Exception as e:
            logger.warning(f"Failed to generate recommendations: {e}")