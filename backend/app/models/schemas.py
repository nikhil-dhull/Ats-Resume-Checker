from pydantic import BaseModel, EmailStr, Field, HttpUrl
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class AnalysisStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class AnalysisType(str, Enum):
    GITHUB = "github"
    RESUME = "resume"
    COMBINED = "combined"


class SkillLevel(str, Enum):
    BEGINNER = "beginner"
    INTERMEDIATE = "intermediate"
    ADVANCED = "advanced"
    EXPERT = "expert"


# ─── Auth Schemas ─────────────────────────────────────────────────────────────

class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8)
    full_name: str = Field(min_length=2, max_length=100)
    github_username: Optional[str] = None


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    github_username: Optional[str] = None
    created_at: datetime
    analyses_count: int = 0


# ─── GitHub Analysis Schemas ──────────────────────────────────────────────────

class GitHubAnalysisRequest(BaseModel):
    github_username: str = Field(min_length=1, max_length=100)
    include_repos: bool = True
    include_contributions: bool = True


class RepositoryMetrics(BaseModel):
    name: str
    description: Optional[str] = None
    language: Optional[str] = None
    stars: int = 0
    forks: int = 0
    issues: int = 0
    has_readme: bool = False
    readme_quality_score: float = 0.0
    last_updated: Optional[datetime] = None
    topics: List[str] = []


class GitHubProfileMetrics(BaseModel):
    username: str
    name: Optional[str] = None
    bio: Optional[str] = None
    followers: int = 0
    following: int = 0
    public_repos: int = 0
    total_stars: int = 0
    top_languages: Dict[str, int] = {}
    contribution_streak: int = 0
    account_age_days: int = 0
    profile_completeness_score: float = 0.0
    repositories: List[RepositoryMetrics] = []


# ─── Resume Schemas ───────────────────────────────────────────────────────────

class ResumeAnalysisRequest(BaseModel):
    job_title: Optional[str] = None
    target_role: Optional[str] = None


class SkillItem(BaseModel):
    name: str
    level: Optional[SkillLevel] = None
    years_of_experience: Optional[float] = None


class ResumeMetrics(BaseModel):
    word_count: int = 0
    sections_found: List[str] = []
    skills_extracted: List[SkillItem] = []
    experience_years: Optional[float] = None
    education_level: Optional[str] = None
    ats_score: float = 0.0
    keywords_found: List[str] = []


# ─── Analysis Schemas ─────────────────────────────────────────────────────────

class AnalysisRequest(BaseModel):
    analysis_type: AnalysisType
    github_username: Optional[str] = None
    target_role: Optional[str] = None
    target_company: Optional[str] = None


class ScoreBreakdown(BaseModel):
    category: str
    score: float
    max_score: float
    feedback: str


class AnalysisResult(BaseModel):
    overall_score: float = Field(ge=0, le=100)
    score_breakdown: List[ScoreBreakdown] = []
    strengths: List[str] = []
    weaknesses: List[str] = []
    github_metrics: Optional[GitHubProfileMetrics] = None
    resume_metrics: Optional[ResumeMetrics] = None
    ai_summary: str = ""
    skill_gap: List[str] = []
    trending_technologies: List[str] = []


class AnalysisResponse(BaseModel):
    id: str
    user_id: str
    status: AnalysisStatus
    analysis_type: AnalysisType
    result: Optional[AnalysisResult] = None
    error_message: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    processing_time_seconds: Optional[float] = None


# ─── Recommendation Schemas ───────────────────────────────────────────────────

class RecommendationPriority(str, Enum):
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class RecommendationCategory(str, Enum):
    SKILL_DEVELOPMENT = "skill_development"
    PROFILE_OPTIMIZATION = "profile_optimization"
    PROJECT_IDEAS = "project_ideas"
    CAREER_PATH = "career_path"
    NETWORKING = "networking"
    LEARNING_RESOURCES = "learning_resources"


class Recommendation(BaseModel):
    id: str
    analysis_id: str
    category: RecommendationCategory
    priority: RecommendationPriority
    title: str
    description: str
    action_items: List[str] = []
    resources: List[Dict[str, str]] = []
    estimated_impact: str = ""
    time_to_implement: str = ""


class RecommendationsResponse(BaseModel):
    analysis_id: str
    total_count: int
    recommendations: List[Recommendation]
    generated_at: datetime


# ─── Pagination ───────────────────────────────────────────────────────────────

class PaginatedResponse(BaseModel):
    items: List[Any]
    total: int
    page: int
    page_size: int
    total_pages: int
