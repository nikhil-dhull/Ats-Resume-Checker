from fastapi import APIRouter, Depends
from app.core.security import get_current_user_id
from app.services.github_service import GitHubService

router = APIRouter(prefix="/github", tags=["GitHub"])
github_service = GitHubService()


@router.get("/profile/{username}")
async def get_github_profile(
    username: str,
    user_id: str = Depends(get_current_user_id),
):
    """Fetch raw GitHub profile metrics for a username."""
    metrics = await github_service.get_profile_metrics(username)
    return metrics


@router.get("/validate/{username}")
async def validate_github_username(username: str):
    """Check if a GitHub username exists (no auth required)."""
    import httpx
    async with httpx.AsyncClient() as client:
        response = await client.get(
            f"https://api.github.com/users/{username}",
            headers={"Accept": "application/vnd.github.v3+json"},
        )
    return {
        "username": username,
        "exists": response.status_code == 200,
        "data": response.json() if response.status_code == 200 else None,
    }
