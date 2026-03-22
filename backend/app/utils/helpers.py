import re
from typing import Any


def sanitize_github_username(username: str) -> str:
    """Strip URL prefixes and return bare GitHub username."""
    username = username.strip()
    # Handle full URLs like https://github.com/username
    match = re.search(r'github\.com/([^/\s?#]+)', username)
    if match:
        return match.group(1)
    return username


def safe_int(value: Any, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def safe_float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def clamp(value: float, min_val: float = 0.0, max_val: float = 100.0) -> float:
    return max(min_val, min(max_val, value))
