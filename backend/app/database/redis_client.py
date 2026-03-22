import redis.asyncio as aioredis
from app.core.config import settings
from app.utils.logger import logger

_redis_client: aioredis.Redis = None


async def connect_to_redis():
    global _redis_client
    try:
        _redis_client = aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
        )
        await _redis_client.ping()
        logger.info("✅ Connected to Redis successfully")
    except Exception as e:
        logger.error(f"❌ Failed to connect to Redis: {e}")
        raise


async def close_redis_connection():
    global _redis_client
    if _redis_client:
        await _redis_client.close()
        logger.info("Redis connection closed")


def get_redis() -> aioredis.Redis:
    return _redis_client
