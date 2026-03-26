import os
from pathlib import Path

from dotenv import load_dotenv
from pydantic import BaseModel


BASE_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BASE_DIR / ".env")


class Settings(BaseModel):
    app_name: str = "AI Secure Platform"
    app_version: str = "0.1.0"
    environment: str = "development"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    # Risk scoring thresholds
    low_risk_threshold: int = 30
    high_risk_threshold: int = 70

    # Simple default suspicious patterns
    suspicious_patterns: list[str] = [
        r"(?i)password",
        r"(?i)secret",
        r"(?i)token",
        r"(?i)apikey",
        r"(?i)drop\\s+table",
        r"(?i)<script",
    ]

settings = Settings()
