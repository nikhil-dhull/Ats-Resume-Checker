from google import genai
from google.genai import types
import json
import re
import time
from typing import Optional, Union
from app.core.config import settings
from app.core.exceptions import AIModelException
from app.models.schemas import GitHubProfileMetrics
from app.utils.logger import logger


class AIModelService:

    def __init__(self):
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model = settings.GEMINI_MODEL

    # ─────────────────────────────────────────────────────────────
    # CORE: Gemini API Call with retry
    # ─────────────────────────────────────────────────────────────
    def _call(self, prompt: str, max_tokens: int = 8192, retries: int = 2) -> str:
        """Call Gemini with automatic retry on failure."""
        last_error = None
        for attempt in range(retries + 1):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=prompt,
                    config=types.GenerateContentConfig(
                        temperature=0.2,
                        max_output_tokens=max_tokens,
                    ),
                )
                text = response.text or ""
                if not text.strip():
                    raise ValueError("Empty response from Gemini")
                return text
            except AIModelException:
                raise
            except Exception as e:
                last_error = e
                logger.warning(f"Gemini attempt {attempt+1} failed: {e}")
                if attempt < retries:
                    time.sleep(1.5 * (attempt + 1))  # wait 1.5s, then 3s
        raise AIModelException(f"AI analysis failed after {retries+1} attempts: {last_error}")

    # ─────────────────────────────────────────────────────────────
    # CORE: Robust JSON Extraction using bracket matching
    # ─────────────────────────────────────────────────────────────
    def _extract_json_bracket(self, text: str, opener: str, closer: str) -> Optional[str]:
        """Find balanced JSON block using bracket matching — most reliable method."""
        start = text.find(opener)
        if start == -1:
            return None
        depth = 0
        in_string = False
        escape_next = False
        for i in range(start, len(text)):
            ch = text[i]
            if escape_next:
                escape_next = False
                continue
            if ch == '\\' and in_string:
                escape_next = True
                continue
            if ch == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if ch == opener:
                depth += 1
            elif ch == closer:
                depth -= 1
                if depth == 0:
                    return text[start:i+1]
        return None

    def _parse(self, raw: str) -> Union[dict, list]:
        """Extract and parse JSON from Gemini response — multiple fallback strategies."""
        if not raw or not raw.strip():
            raise AIModelException("Empty response from AI")

        # Step 1: Clean markdown fences
        clean = raw.strip()
        clean = re.sub(r'^```(?:json)?\s*', '', clean, flags=re.MULTILINE)
        clean = re.sub(r'\s*```\s*$', '', clean, flags=re.MULTILINE)
        clean = clean.strip()

        # Step 2: Direct parse (best case)
        try:
            return json.loads(clean)
        except json.JSONDecodeError:
            pass

        # Step 3: Bracket matching for object {
        block = self._extract_json_bracket(clean, '{', '}')
        if block:
            try:
                return json.loads(block)
            except json.JSONDecodeError:
                pass

        # Step 4: Bracket matching for array [
        block = self._extract_json_bracket(clean, '[', ']')
        if block:
            try:
                return json.loads(block)
            except json.JSONDecodeError:
                pass

        # Step 5: Try fixing common JSON errors
        fixed = self._fix_json(clean)
        if fixed:
            try:
                return json.loads(fixed)
            except json.JSONDecodeError:
                pass

        logger.error(f"All JSON parse strategies failed. Raw[:400]:\n{raw[:400]}")
        raise AIModelException("AI returned invalid JSON response")

    def _fix_json(self, text: str) -> Optional[str]:
        """Try to fix common JSON issues like truncation."""
        # Find the start
        start_obj = text.find('{')
        start_arr = text.find('[')

        if start_obj == -1 and start_arr == -1:
            return None

        if start_obj != -1 and (start_arr == -1 or start_obj < start_arr):
            fragment = text[start_obj:]
            opener, closer = '{', '}'
        else:
            fragment = text[start_arr:]
            opener, closer = '[', ']'

        # Count unclosed brackets and add missing closers
        depth = 0
        in_string = False
        escape_next = False
        for ch in fragment:
            if escape_next:
                escape_next = False
                continue
            if ch == '\\':
                escape_next = True
                continue
            if ch == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if ch == opener:
                depth += 1
            elif ch == closer:
                depth -= 1

        # If truncated, close open structures
        if depth > 0:
            if in_string:
                fragment += '"'  # close open string
            # Remove trailing comma if any
            fragment = fragment.rstrip().rstrip(',')
            fragment += closer * depth
            return fragment
        return None

    # ─────────────────────────────────────────────────────────────
    # HELPER: Clean text for safe JSON prompting
    # ─────────────────────────────────────────────────────────────
    def _safe_text(self, text: str, max_len: int = 2500) -> str:
        """Sanitize text: remove control chars that break JSON."""
        if not text:
            return ""
        # Remove control characters except newline/tab
        text = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]', ' ', text)
        # Truncate
        return text[:max_len]

    # ─────────────────────────────────────────────────────────────
    # GitHub Profile Analysis
    # ─────────────────────────────────────────────────────────────
    def analyze_github_profile(self, metrics: GitHubProfileMetrics) -> dict:
        repos = []
        for r in metrics.repositories[:5]:
            repos.append({
                "name": str(r.name or ""),
                "stars": int(r.stars or 0),
                "language": str(r.language or "N/A"),
                "description": self._safe_text(r.description or "", 100),
            })

        prompt = (
            "You are an expert developer career coach with 15 years experience.\n"
            "Analyze this GitHub developer profile carefully.\n"
            "You MUST respond with ONLY valid JSON. No markdown. No backticks. No explanation.\n\n"
            f"USERNAME: {metrics.username}\n"
            f"NAME: {metrics.name or 'Not set'}\n"
            f"BIO: {self._safe_text(metrics.bio or 'Not set', 200)}\n"
            f"FOLLOWERS: {metrics.followers}\n"
            f"PUBLIC_REPOS: {metrics.public_repos}\n"
            f"TOTAL_STARS: {metrics.total_stars}\n"
            f"ACCOUNT_AGE_DAYS: {metrics.account_age_days}\n"
            f"TOP_LANGUAGES: {json.dumps(metrics.top_languages)}\n"
            f"TOP_REPOS: {json.dumps(repos)}\n\n"
            "Respond with ONLY this JSON structure (fill all values based on actual profile data):\n"
            '{"overall_score":75,"score_breakdown":['
            '{"category":"Profile Completeness","score":14,"max_score":20,"feedback":"Explain what is missing"},'
            '{"category":"Repository Quality","score":19,"max_score":25,"feedback":"Assess repo quality"},'
            '{"category":"Code Diversity","score":15,"max_score":20,"feedback":"Assess language diversity"},'
            '{"category":"Community Engagement","score":14,"max_score":20,"feedback":"Assess community activity"},'
            '{"category":"Activity & Consistency","score":13,"max_score":15,"feedback":"Assess commit frequency"}'
            '],"strengths":["Specific strength 1","Specific strength 2","Specific strength 3"],'
            '"weaknesses":["Specific weakness 1","Specific weakness 2","Specific weakness 3"],'
            '"ai_summary":"Write a detailed 2 paragraph assessment of this developer profile here.",'
            '"skill_gap":["Missing skill 1","Missing skill 2","Missing skill 3"],'
            '"trending_technologies":["Trending tech 1","Trending tech 2","Trending tech 3"]}'
        )

        result = self._parse(self._call(prompt, max_tokens=8192))
        if not isinstance(result, dict):
            return {}

        # Ensure required keys exist with safe defaults
        result.setdefault("overall_score", 0)
        result.setdefault("score_breakdown", [])
        result.setdefault("strengths", [])
        result.setdefault("weaknesses", [])
        result.setdefault("ai_summary", "Analysis completed.")
        result.setdefault("skill_gap", [])
        result.setdefault("trending_technologies", [])
        return result

    # ─────────────────────────────────────────────────────────────
    # Resume Analysis
    # ─────────────────────────────────────────────────────────────
    def analyze_resume(self, resume_text: str, target_role: Optional[str] = None) -> dict:
        role_ctx = f"The candidate is targeting: {target_role}.\n" if target_role else ""
        safe_resume = self._safe_text(resume_text, 2500)

        prompt = (
            "You are a senior technical recruiter and ATS optimization expert.\n"
            f"{role_ctx}"
            "Analyze the resume below carefully.\n"
            "You MUST respond with ONLY valid JSON. No markdown. No backticks. No explanation.\n\n"
            f"RESUME:\n{safe_resume}\n\n"
            "Respond with ONLY this JSON structure (fill all values based on actual resume):\n"
            '{"ats_score":72,"sections_found":["Experience","Education","Skills","Projects"],'
            '"skills_extracted":[{"name":"Python","level":"advanced"},{"name":"React","level":"intermediate"}],'
            '"experience_years":2.5,"education_level":"B.Tech Computer Science",'
            '"keywords_found":["Python","REST API","Git","Agile"],'
            '"strengths":["Specific strength 1","Specific strength 2"],'
            '"weaknesses":["Specific weakness 1","Specific weakness 2"],'
            '"improvements":["Add quantified achievements like improved X by Y%","Add professional summary","Add LinkedIn URL"],'
            '"skill_gap":["Docker","AWS","System Design"],'
            '"ai_summary":"Write 2 paragraphs assessing this resume strengths and areas to improve."}'
        )

        result = self._parse(self._call(prompt, max_tokens=8192))
        if not isinstance(result, dict):
            return {}

        # Safe defaults
        result.setdefault("ats_score", 0)
        result.setdefault("sections_found", [])
        result.setdefault("skills_extracted", [])
        result.setdefault("experience_years", 0)
        result.setdefault("education_level", "Not detected")
        result.setdefault("keywords_found", [])
        result.setdefault("strengths", [])
        result.setdefault("weaknesses", [])
        result.setdefault("improvements", [])
        result.setdefault("skill_gap", [])
        result.setdefault("ai_summary", "Analysis completed.")
        return result

    # ─────────────────────────────────────────────────────────────
    # Career Recommendations
    # ─────────────────────────────────────────────────────────────
    def generate_recommendations(
        self, analysis_result: dict, target_role: Optional[str] = None
    ) -> list:
        role_ctx = f"Target role: {target_role}." if target_role else ""
        # Only pass key fields to keep prompt short
        summary_data = {
            "overall_score": analysis_result.get("overall_score", 0),
            "strengths": analysis_result.get("strengths", [])[:3],
            "weaknesses": analysis_result.get("weaknesses", [])[:3],
            "skill_gap": analysis_result.get("skill_gap", [])[:5],
        }

        prompt = (
            f"You are a career development strategist. {role_ctx}\n"
            "Generate exactly 5 career recommendations based on this analysis.\n"
            "You MUST respond with ONLY a valid JSON array. No markdown. No backticks.\n\n"
            f"ANALYSIS: {json.dumps(summary_data)}\n\n"
            "Respond with ONLY this JSON array (fill real values, keep exact structure):\n"
            '[{"category":"skill_development","priority":"high","title":"Title here",'
            '"description":"Why this matters","action_items":["Step 1","Step 2"],'
            '"resources":[{"title":"Resource Name","url":"https://example.com"}],'
            '"estimated_impact":"What you will achieve","time_to_implement":"2 weeks"},'
            '{"category":"profile_optimization","priority":"high","title":"Title here",'
            '"description":"Why this matters","action_items":["Step 1","Step 2"],'
            '"resources":[{"title":"Resource Name","url":"https://example.com"}],'
            '"estimated_impact":"What you will achieve","time_to_implement":"1 week"},'
            '{"category":"project_ideas","priority":"medium","title":"Title here",'
            '"description":"Why this matters","action_items":["Step 1","Step 2"],'
            '"resources":[{"title":"Resource Name","url":"https://example.com"}],'
            '"estimated_impact":"What you will achieve","time_to_implement":"1 month"},'
            '{"category":"learning_resources","priority":"medium","title":"Title here",'
            '"description":"Why this matters","action_items":["Step 1","Step 2"],'
            '"resources":[{"title":"Resource Name","url":"https://example.com"}],'
            '"estimated_impact":"What you will achieve","time_to_implement":"2 months"},'
            '{"category":"networking","priority":"low","title":"Title here",'
            '"description":"Why this matters","action_items":["Step 1","Step 2"],'
            '"resources":[{"title":"Resource Name","url":"https://example.com"}],'
            '"estimated_impact":"What you will achieve","time_to_implement":"ongoing"}]'
        )

        result = self._parse(self._call(prompt, max_tokens=8192))
        if isinstance(result, list):
            return result
        if isinstance(result, dict):
            return result.get("recommendations", [])
        return []

    # ─────────────────────────────────────────────────────────────
    # Career Path Suggestions
    # ─────────────────────────────────────────────────────────────
    def suggest_career_path(self, skills: list, experience_years: float) -> dict:
        safe_skills = skills[:8] if skills else []
        prompt = (
            "You are a senior engineering career advisor.\n"
            f"Skills: {json.dumps(safe_skills)}\n"
            f"Experience: {experience_years} years\n"
            "Suggest 3 career paths. Respond with ONLY valid JSON, no markdown:\n"
            '{"paths":['
            '{"title":"Full Stack Engineer","description":"Build complete web applications",'
            '"next_steps":["Learn cloud basics","Build a full stack project"],'
            '"timeline":"6 months","salary_range":"$80k-$120k",'
            '"key_skills_needed":["React","Node.js","PostgreSQL"]},'
            '{"title":"Backend Engineer","description":"Build scalable APIs",'
            '"next_steps":["Master databases","Learn Docker"],'
            '"timeline":"4 months","salary_range":"$90k-$130k",'
            '"key_skills_needed":["Python","FastAPI","Docker"]},'
            '{"title":"ML Engineer","description":"Build AI applications",'
            '"next_steps":["Learn ML fundamentals","Complete a model project"],'
            '"timeline":"8 months","salary_range":"$100k-$150k",'
            '"key_skills_needed":["Python","TensorFlow","SQL"]}'
            ']}'
        )
        result = self._parse(self._call(prompt, max_tokens=2048))
        if not isinstance(result, dict):
            return {"paths": []}
        result.setdefault("paths", [])
        return result

    # ─────────────────────────────────────────────────────────────
    # README Analysis
    # ─────────────────────────────────────────────────────────────
    def analyze_readme(self, readme_content: str, repo_name: str) -> dict:
        safe_readme = self._safe_text(readme_content, 1500)
        prompt = (
            f"You are a technical documentation expert. Analyze this README for '{repo_name}'.\n"
            "Respond with ONLY valid JSON, no markdown, no backticks:\n"
            '{"quality_score":65,"sections_present":["Installation","Usage"],'
            '"sections_missing":["Contributing","License","Screenshots"],'
            '"improvements":["Add screenshots","Add contributing guide","Add badges"],'
            '"rewritten_intro":"A clear and engaging intro for this project."}\n\n'
            f"README:\n{safe_readme}"
        )
        result = self._parse(self._call(prompt, max_tokens=2048))
        if not isinstance(result, dict):
            return {}
        result.setdefault("quality_score", 0)
        result.setdefault("sections_present", [])
        result.setdefault("sections_missing", [])
        result.setdefault("improvements", [])
        result.setdefault("rewritten_intro", "")
        return result