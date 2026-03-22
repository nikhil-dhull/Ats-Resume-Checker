import re


def is_valid_github_username(username: str) -> bool:
    """GitHub usernames: alphanumeric + hyphens, 1–39 chars, no leading/trailing hyphen."""
    return bool(re.match(r'^[a-zA-Z0-9]([a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$', username))


def is_valid_email(email: str) -> bool:
    return bool(re.match(r'^[^@\s]+@[^@\s]+\.[^@\s]+$', email))
