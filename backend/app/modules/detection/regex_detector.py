import re

from app.core.config import settings


EMAIL_PATTERN = re.compile(r"\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b")
PHONE_PATTERN = re.compile(r"\b(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{3,4}\b")
API_KEY_PATTERN = re.compile(r"\bsk-[A-Za-z0-9_-]{4,}\b")
PASSWORD_PATTERN = re.compile(r"\b(?:password|pwd)\s*=\s*[^\s,;]+", re.IGNORECASE)
TOKEN_PATTERN = re.compile(
    r"\b(?:token\s*=\s*[^\s,;]+|eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+|jwt)\b",
    re.IGNORECASE,
)


DETECTION_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("email", EMAIL_PATTERN),
    ("phone", PHONE_PATTERN),
    ("api_key", API_KEY_PATTERN),
    ("password", PASSWORD_PATTERN),
    ("token", TOKEN_PATTERN),
)


def detect_suspicious_patterns(text: str) -> list[dict]:
    findings: list[dict] = []

    for pattern in settings.suspicious_patterns:
        if re.search(pattern, text):
            findings.append(
                {
                    "type": "regex_detection",
                    "pattern": pattern,
                    "severity": "medium",
                    "message": f"Matched suspicious pattern: {pattern}",
                }
            )

    return findings


def detect_regex_patterns(lines: list[dict[str, object]]) -> list[dict[str, object]]:
    findings: list[dict[str, object]] = []

    for item in lines:
        line_number = int(item.get("line", 0))
        line_text = str(item.get("text", ""))

        if not line_text:
            continue

        for detection_type, pattern in DETECTION_PATTERNS:
            for match in pattern.finditer(line_text):
                findings.append(
                    {
                        "type": detection_type,
                        "value": match.group(0),
                        "line": line_number,
                    }
                )

    return findings


def detect_regex_patterns_from_content(content: str) -> list[dict[str, object]]:
    if not content:
        return []

    lines = [
        {"line": index, "text": line.rstrip("\r")}
        for index, line in enumerate(content.split("\n"), start=1)
    ]
    return detect_regex_patterns(lines)
