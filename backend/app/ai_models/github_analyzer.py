"""
GitHub-specific analyzer — thin wrapper around AIModelService
for use by background workers and the ai_models layer.
"""
from app.services.ai_model_service import AIModelService
from app.models.schemas import GitHubProfileMetrics


class GitHubAnalyzer:
    def __init__(self):
        self._svc = AIModelService()

    def analyze(self, metrics: GitHubProfileMetrics) -> dict:
        return self._svc.analyze_github_profile(metrics)

    def analyze_readme(self, content: str, repo_name: str) -> dict:
        return self._svc.analyze_readme(content, repo_name)
