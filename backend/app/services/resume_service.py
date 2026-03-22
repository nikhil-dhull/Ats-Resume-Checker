import io
from pathlib import Path
from typing import Optional
from app.core.exceptions import BadRequestException
from app.services.ai_model_service import AIModelService
from app.utils.logger import logger


class ResumeService:
    ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}
    MAX_SIZE_BYTES = 10 * 1024 * 1024  # 10MB

    def __init__(self):
        self.ai_service = AIModelService()

    async def extract_text(self, file_content: bytes, filename: str) -> str:
        """Extract plain text from resume file."""
        suffix = Path(filename).suffix.lower()
        if suffix not in self.ALLOWED_EXTENSIONS:
            raise BadRequestException(
                f"Unsupported file type. Allowed: {', '.join(self.ALLOWED_EXTENSIONS)}"
            )
        if len(file_content) > self.MAX_SIZE_BYTES:
            raise BadRequestException("File too large. Maximum size is 10MB.")

        if suffix == ".pdf":
            return self._extract_from_pdf(file_content)
        elif suffix in {".docx", ".doc"}:
            return self._extract_from_docx(file_content)
        else:
            return file_content.decode("utf-8", errors="ignore")

    def _extract_from_pdf(self, content: bytes) -> str:
        try:
            import PyPDF2
            reader = PyPDF2.PdfReader(io.BytesIO(content))
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
            return text.strip()
        except ImportError:
            raise BadRequestException("PDF processing library not available")
        except Exception as e:
            logger.error(f"PDF extraction failed: {e}")
            raise BadRequestException("Could not parse PDF file. Please try a different format.")

    def _extract_from_docx(self, content: bytes) -> str:
        try:
            import docx
            doc = docx.Document(io.BytesIO(content))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            return "\n".join(paragraphs)
        except ImportError:
            raise BadRequestException("DOCX processing library not available")
        except Exception as e:
            logger.error(f"DOCX extraction failed: {e}")
            raise BadRequestException("Could not parse DOCX file.")

    async def analyze(
        self, file_content: bytes, filename: str, target_role: Optional[str] = None
    ) -> dict:
        """Full resume analysis pipeline."""
        text = await self.extract_text(file_content, filename)
        if len(text.split()) < 50:
            raise BadRequestException(
                "Resume text is too short. Please ensure the file is not empty or image-based."
            )
        return self.ai_service.analyze_resume(text, target_role)
