import json
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock
from typing import Any

from app.core.config import BASE_DIR


_HISTORY_FILE = BASE_DIR / "data" / "analysis_history.json"
_HISTORY_LOCK = Lock()


def _ensure_storage() -> None:
    _HISTORY_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not _HISTORY_FILE.exists():
        _HISTORY_FILE.write_text("[]", encoding="utf-8")


def _read_history() -> list[dict[str, Any]]:
    _ensure_storage()
    try:
        content = _HISTORY_FILE.read_text(encoding="utf-8").strip()
        if not content:
            return []
        parsed = json.loads(content)
        if isinstance(parsed, list):
            return [entry for entry in parsed if isinstance(entry, dict)]
    except (json.JSONDecodeError, OSError):
        return []
    return []


def _write_history(entries: list[dict[str, Any]]) -> None:
    _ensure_storage()
    _HISTORY_FILE.write_text(json.dumps(entries, indent=2), encoding="utf-8")


def save_analysis_history(input_text: str, findings: list[dict[str, Any]], risk_score: int) -> None:
    record = {
        "input": input_text,
        "findings": findings,
        "risk_score": int(risk_score),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

    with _HISTORY_LOCK:
        entries = _read_history()
        entries.append(record)
        _write_history(entries)


def get_analysis_history(limit: int = 10) -> list[dict[str, Any]]:
    safe_limit = max(1, int(limit))

    with _HISTORY_LOCK:
        entries = _read_history()

    return list(reversed(entries[-safe_limit:]))
