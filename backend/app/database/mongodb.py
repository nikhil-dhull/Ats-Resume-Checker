from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import settings
from app.utils.logger import logger

_client: AsyncIOMotorClient = None
_db: AsyncIOMotorDatabase = None


async def connect_to_mongo():
    global _client, _db
    try:
        _client = AsyncIOMotorClient(settings.MONGODB_URL)
        _db = _client[settings.MONGODB_DB_NAME]
        # Verify connection
        await _client.admin.command("ping")
        logger.info("✅ Connected to MongoDB successfully")

        # Create indexes
        await _create_indexes()
    except Exception as e:
        logger.error(f"❌ Failed to connect to MongoDB: {e}")
        raise


async def close_mongo_connection():
    global _client
    if _client:
        _client.close()
        logger.info("MongoDB connection closed")


def get_database() -> AsyncIOMotorDatabase:
    return _db


async def _create_indexes():
    db = get_database()
    # Users collection
    await db.users.create_index("email", unique=True)
    await db.users.create_index("github_username")
    # Analyses collection
    await db.analyses.create_index("user_id")
    await db.analyses.create_index("created_at")
    await db.analyses.create_index([("user_id", 1), ("created_at", -1)])
    # Recommendations
    await db.recommendations.create_index("analysis_id")
    logger.info("✅ MongoDB indexes created")
