import json
from typing import Any, Optional
from app.database.redis_client import get_redis
from app.utils.logger import logger


class CacheManager:
    DEFAULT_TTL = 3600  # 1 hour

    async def get(self, key: str) -> Optional[Any]:
        try:
            redis = get_redis()
            value = await redis.get(key)
            if value:
                return json.loads(value)
        except Exception as e:
            logger.warning(f"Cache GET failed for key={key}: {e}")
        return None

    async def set(self, key: str, value: Any, ttl: int = DEFAULT_TTL) -> bool:
        try:
            redis = get_redis()
            await redis.setex(key, ttl, json.dumps(value, default=str))
            return True
        except Exception as e:
            logger.warning(f"Cache SET failed for key={key}: {e}")
            return False

    async def delete(self, key: str) -> bool:
        try:
            redis = get_redis()
            await redis.delete(key)
            return True
        except Exception as e:
            logger.warning(f"Cache DELETE failed for key={key}: {e}")
            return False

    async def exists(self, key: str) -> bool:
        try:
            redis = get_redis()
            return bool(await redis.exists(key))
        except Exception:
            return False

    def github_key(self, username: str) -> str:
        return f"github:profile:{username.lower()}"

    def analysis_key(self, analysis_id: str) -> str:
        return f"analysis:{analysis_id}"

    def recommendations_key(self, analysis_id: str) -> str:
        return f"recommendations:{analysis_id}"


cache_manager = CacheManager()
