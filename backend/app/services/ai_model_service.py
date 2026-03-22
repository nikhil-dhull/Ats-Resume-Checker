from google import genai
from google.genai import types
import json
import re
from typing import Optional
from app.core.config import settings
from app.core.exceptions import AIModelException
from app.models.schemas import GitHubProfileMetrics
from app.utils.logger import logger


class AIModelService:

    def __init__(self):
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model = settings.GEMINI_MODEL

    def _chat(self, prompt: str, max_tokens: int = 8192) -> str:
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    temperature=0.3,
                    max_output_tokens=max_tokens,
                ),
            )
            return response.text
        except Exception as e:
            logger.error(f"Gemini API error: {e}")
            raise AIModelException(f"AI analysis failed: {str(e)}")

    def _extract_json(self, raw: str):
        clean = raw.strip()
        # Remove markdown fences
        clean = re.sub(r'^```(?:json)?\s*', '', clean)
        clean = re.sub(r'\s*```$', '', clean)
        clean = clean.strip()

        # Try direct parse
        try:
            return json.loads(clean)
        except json.JSONDecodeError:
            pass

        # Find JSON object
        match = re.search(r'\{[\s\S]*\}', clean)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass

        # Find JSON array
        match = re.search(r'\[[\s\S]*\]', clean)
        if match:
            try:
                return json.loads(match.group())
            except json.JSONDecodeError:
                pass

        logger.error(f"Could not parse JSON. Raw: {raw[:300]}")
        raise AIModelException("AI returned invalid JSON response")

    def _chat_json(self, prompt: str, max_tokens: int = 8192):
        full_prompt = (
            prompt
            + "\n\nIMPORTANT: Return ONLY valid JSON. No markdown, no backticks, "
            "no extra text. Start directly with { or [."
        )
        raw = self._chat(full_prompt, max_tokens=max_tokens)
        return self._extract_json(raw)

    def analyze_github_profile(self, metrics: GitHubProfileMetrics) -> dict:
        repos_list = []
        for r in metrics.repositories[:5]:
            repos_list.append({
                "name": r.name,
                "stars": r.stars,
                "language": r.language,
                "description": r.description,
            })
        repos_json = json.dumps(repos_list, default=str)
        languages_json = json.dumps(metrics.top_languages)

        prompt = f"""Expert developer career coach. Analyze this GitHub profile.
Return ONLY this JSON structure (fill in real values based on the profile):
{{"overall_score":75,"score_breakdown":[{{"category":"Profile Completeness","score":15,"max_score":20,"feedback":"..."}},{{"category":"Repository Quality","score":18,"max_score":25,"feedback":"..."}},{{"category":"Code Diversity","score":14,"max_score":20,"feedback":"..."}},{{"category":"Community Engagement","score":16,"max_score":20,"feedback":"..."}},{{"category":"Activity & Consistency","score":12,"max_score":15,"feedback":"..."}}],"strengths":["s1","s2","s3"],"weaknesses":["w1","w2","w3"],"ai_summary":"2 paragraph summary","skill_gap":["skill1","skill2","skill3"],"trending_technologies":["tech1","tech2","tech3"]}}

Profile:
Username: {metrics.username}, Name: {metrics.name or 'Not set'}, Bio: {metrics.bio or 'Not set'}
Followers: {metrics.followers}, Repos: {metrics.public_repos}, Stars: {metrics.total_stars}
Account Age: {metrics.account_age_days} days
Languages: {languages_json}
Top Repos: {repos_json}"""

        result = self._chat_json(prompt, max_tokens=2048)
        return result if isinstance(result, dict) else {}

    def analyze_resume(self, resume_text: str, target_role: Optional[str] = None) -> dict:
        role_context = f"Target role: {target_role}." if target_role else ""

        # Truncate resume to avoid long responses
        truncated = resume_text[:2500]

        prompt = f"""Senior technical recruiter. {role_context}
Analyze this resume. Return ONLY this JSON (keep values short and concise):
{{"ats_score":72,"sections_found":["Experience","Education","Skills"],"skills_extracted":[{{"name":"Python","level":"advanced"}}],"experience_years":2.5,"education_level":"B.Tech","keywords_found":["Python","React"],"strengths":["Good technical skills"],"weaknesses":["Missing achievements"],"improvements":["Add metrics","Add summary"],"skill_gap":["Docker","AWS"],"ai_summary":"2 short paragraphs"}}

Resume (keep your JSON response concise):
{truncated}"""

        result = self._chat_json(prompt, max_tokens=2048)
        return result if isinstance(result, dict) else {}

    def generate_recommendations(
        self, analysis_result: dict, target_role: Optional[str] = None
    ) -> list:
        role_context = f"Target role: {target_role}." if target_role else ""
        analysis_json = json.dumps(analysis_result, default=str)[:1000]

        prompt = f"""Career strategist. {role_context}
Generate 5 recommendations. Return ONLY a JSON array:
[{{"category":"skill_development","priority":"high","title":"title","description":"desc","action_items":["step1","step2"],"resources":[{{"title":"r","url":"https://example.com"}}],"estimated_impact":"impact","time_to_implement":"2 weeks"}}]
Categories: skill_development,profile_optimization,project_ideas,career_path,networking,learning_resources
Priorities: high,medium,low
Analysis: {analysis_json}"""

        result = self._chat_json(prompt, max_tokens=2048)
        if isinstance(result, list):
            return result
        if isinstance(result, dict):
            return result.get("recommendations", [])
        return []

    def suggest_career_path(self, skills: list, experience_years: float) -> dict:
        skills_str = json.dumps(skills[:10])
        prompt = f"""Career advisor. Skills: {skills_str}, Experience: {experience_years} years.
Return ONLY JSON:
{{"paths":[{{"title":"path","description":"desc","next_steps":["s1","s2"],"timeline":"6 months","salary_range":"$80k-$120k","key_skills_needed":["skill1"]}}]}}"""
        return self._chat_json(prompt, max_tokens=1024)

    def analyze_readme(self, readme_content: str, repo_name: str) -> dict:
        prompt = f"""Documentation expert. Analyze README for '{repo_name}'.
Return ONLY JSON:
{{"quality_score":65,"sections_present":["Install"],"sections_missing":["Contributing"],"improvements":["Add screenshots"],"rewritten_intro":"Better intro here"}}

README: {readme_content[:1500]}"""
        return self._chat_json(prompt, max_tokens=1024)