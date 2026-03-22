"""
Convenience re-exports for connection management.
"""
from app.database.mongodb import connect_to_mongo, close_mongo_connection, get_database
from app.database.redis_client import connect_to_redis, close_redis_connection, get_redis

__all__ = [
    "connect_to_mongo",
    "close_mongo_connection",
    "get_database",
    "connect_to_redis",
    "close_redis_connection",
    "get_redis",
]
