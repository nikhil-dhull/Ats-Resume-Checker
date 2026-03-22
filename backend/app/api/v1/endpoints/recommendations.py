from fastapi import APIRouter, Depends
from datetime import datetime
from app.core.security import get_current_user_id
from app.core.exceptions import NotFoundException
from app.database.mongodb import get_database

router = APIRouter(prefix="/recommendations", tags=["Recommendations"])


@router.get("/{analysis_id}")
async def get_recommendations(
    analysis_id: str,
    user_id: str = Depends(get_current_user_id),
):
    """Get all recommendations for a completed analysis."""
    db = get_database()

    # Verify the analysis belongs to the user
    from bson import ObjectId
    analysis = await db.analyses.find_one(
        {"_id": ObjectId(analysis_id), "user_id": user_id}
    )
    if not analysis:
        raise NotFoundException("Analysis not found")

    cursor = db.recommendations.find({"analysis_id": analysis_id}).sort("priority", 1)
    recs = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        recs.append(doc)

    return {
        "analysis_id": analysis_id,
        "total_count": len(recs),
        "recommendations": recs,
        "generated_at": datetime.utcnow(),
    }
