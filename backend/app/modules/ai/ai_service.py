import json
from urllib import error, request

from app.core.config import settings


GEMINI_MODEL = "gemini-2.5-flash"


def _build_prompt(
    content: str,
    findings: list[dict[str, object]],
    insights: list[str],
) -> str:
    content_preview = content[:4000]
    findings_preview = findings[:100]

    return (
        "You are a cybersecurity AI assistant.\n\n"
        "Analyze the following logs and findings:\n"
        f"- Logs: {content_preview}\n"
        f"- Findings: {json.dumps(findings_preview, ensure_ascii=True)}\n\n"
        "Generate:\n"
        "1. A concise summary\n"
        "2. Key security risks\n"
        "3. Any anomalies or suspicious behavior\n\n"
        "Additional rule-based insights for context:\n"
        f"- Insights: {json.dumps(insights, ensure_ascii=True)}\n\n"
        "Return ONLY valid JSON with this exact shape: "
        '{"ai_summary":"string","ai_insights":["string"]}.\n'
    )


def _extract_json(text: str) -> dict[str, object] | None:
    stripped = text.strip()
    if stripped.startswith("```"):
        stripped = stripped.strip("`")
        if stripped.startswith("json"):
            stripped = stripped[4:].strip()

    start = stripped.find("{")
    end = stripped.rfind("}")
    if start == -1 or end == -1 or end <= start:
        return None

    candidate = stripped[start : end + 1]
    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError:
        return None

    if not isinstance(parsed, dict):
        return None
    return parsed


def generate_ai_analysis(
    content: str,
    findings: list[dict[str, object]],
    insights: list[str],
) -> dict[str, object]:
    prompt = _build_prompt(content=content, findings=findings, insights=insights)

    if not settings.GEMINI_API_KEY:
        return {
            "ai_summary": "",
            "ai_insights": [],
        }

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"{GEMINI_MODEL}:generateContent?key={settings.GEMINI_API_KEY}"
    )

    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": 0.2},
    }

    req = request.Request(
        url=url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=20) as response:
            raw = response.read().decode("utf-8")
        response_data = json.loads(raw)
        parts = response_data["candidates"][0]["content"]["parts"]
        model_text = "\n".join(part.get("text", "") for part in parts)
        parsed = _extract_json(model_text)
        if parsed:
            ai_summary = str(parsed.get("ai_summary", "")).strip()
            ai_insights_raw = parsed.get("ai_insights", [])
            ai_insights = [str(item) for item in ai_insights_raw] if isinstance(ai_insights_raw, list) else []
            return {
                "ai_summary": ai_summary or "AI analysis completed",
                "ai_insights": ai_insights,
            }
    except (error.URLError, error.HTTPError, TimeoutError, KeyError, IndexError, json.JSONDecodeError):
        pass

    return {
        "ai_summary": "",
        "ai_insights": [],
    }
