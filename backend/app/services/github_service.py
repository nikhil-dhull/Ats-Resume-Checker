import httpx
from typing import List, Dict, Optional
from datetime import datetime
from app.core.config import settings
from app.core.exceptions import GitHubException, NotFoundException
from app.models.schemas import GitHubProfileMetrics, RepositoryMetrics
from app.utils.logger import logger


class GitHubService:
    BASE_URL = "https://api.github.com"

    def __init__(self):
        self.headers = {
            "Accept": "application/vnd.github.v3+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        if settings.GITHUB_TOKEN:
            self.headers["Authorization"] = f"Bearer {settings.GITHUB_TOKEN}"

    async def get_profile_metrics(self, username: str) -> GitHubProfileMetrics:
        """Fetch and compute full GitHub profile metrics for a user."""
        async with httpx.AsyncClient(headers=self.headers, timeout=30.0) as client:
            user_data = await self._fetch_user(client, username)
            repos = await self._fetch_repos(client, username)
            languages = self._aggregate_languages(repos)
            total_stars = sum(r.get("stargazers_count", 0) for r in repos)
            account_created = datetime.strptime(
                user_data["created_at"], "%Y-%m-%dT%H:%M:%SZ"
            )
            age_days = (datetime.utcnow() - account_created).days
            repo_metrics = [self._parse_repo(r) for r in repos[:20]]
            completeness = self._compute_completeness(user_data)

            return GitHubProfileMetrics(
                username=username,
                name=user_data.get("name"),
                bio=user_data.get("bio"),
                followers=user_data.get("followers", 0),
                following=user_data.get("following", 0),
                public_repos=user_data.get("public_repos", 0),
                total_stars=total_stars,
                top_languages=dict(
                    sorted(languages.items(), key=lambda x: x[1], reverse=True)[:10]
                ),
                contribution_streak=0,  # Would need GraphQL API for real data
                account_age_days=age_days,
                profile_completeness_score=completeness,
                repositories=repo_metrics,
            )

    async def get_repo_readme(self, client: httpx.AsyncClient, owner: str, repo: str) -> Optional[str]:
        try:
            response = await client.get(f"{self.BASE_URL}/repos/{owner}/{repo}/readme")
            if response.status_code == 200:
                import base64
                content = response.json().get("content", "")
                return base64.b64decode(content).decode("utf-8", errors="ignore")
        except Exception:
            pass
        return None

    async def _fetch_user(self, client: httpx.AsyncClient, username: str) -> dict:
        response = await client.get(f"{self.BASE_URL}/users/{username}")
        if response.status_code == 404:
            raise NotFoundException(f"GitHub user '{username}' not found")
        if response.status_code == 403:
            raise GitHubException("GitHub API rate limit exceeded")
        if response.status_code != 200:
            raise GitHubException(f"GitHub API error: {response.status_code}")
        return response.json()

    async def _fetch_repos(self, client: httpx.AsyncClient, username: str) -> List[dict]:
        repos = []
        page = 1
        while page <= 5:  # Max 5 pages = 500 repos
            response = await client.get(
                f"{self.BASE_URL}/users/{username}/repos",
                params={"per_page": 100, "page": page, "sort": "updated"},
            )
            if response.status_code != 200:
                break
            batch = response.json()
            if not batch:
                break
            repos.extend(batch)
            page += 1
        return repos

    def _aggregate_languages(self, repos: List[dict]) -> Dict[str, int]:
        languages: Dict[str, int] = {}
        for repo in repos:
            lang = repo.get("language")
            if lang:
                languages[lang] = languages.get(lang, 0) + 1
        return languages

    def _parse_repo(self, repo: dict) -> RepositoryMetrics:
        updated_at = None
        if repo.get("updated_at"):
            try:
                updated_at = datetime.strptime(repo["updated_at"], "%Y-%m-%dT%H:%M:%SZ")
            except ValueError:
                pass
        return RepositoryMetrics(
            name=repo["name"],
            description=repo.get("description"),
            language=repo.get("language"),
            stars=repo.get("stargazers_count", 0),
            forks=repo.get("forks_count", 0),
            issues=repo.get("open_issues_count", 0),
            has_readme=False,  # Would require extra API call per repo
            readme_quality_score=0.0,
            last_updated=updated_at,
            topics=repo.get("topics", []),
        )

    def _compute_completeness(self, user: dict) -> float:
        score = 0.0
        checks = {
            "name": 15,
            "bio": 20,
            "email": 15,
            "location": 10,
            "blog": 10,
            "twitter_username": 10,
            "company": 10,
            "avatar_url": 10,
        }
        for field, weight in checks.items():
            if user.get(field):
                score += weight
        return round(score, 2)
