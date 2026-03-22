import aiofiles
import os
from pathlib import Path
from app.core.config import settings


async def save_upload(content: bytes, filename: str, subfolder: str = "resumes") -> str:
    """Save uploaded bytes to disk and return the saved path."""
    upload_dir = Path(settings.UPLOAD_DIR) / subfolder
    upload_dir.mkdir(parents=True, exist_ok=True)
    safe_name = Path(filename).name  # strip any path traversal
    dest = upload_dir / safe_name
    async with aiofiles.open(dest, "wb") as f:
        await f.write(content)
    return str(dest)


def cleanup_file(path: str):
    try:
        os.remove(path)
    except OSError:
        pass
