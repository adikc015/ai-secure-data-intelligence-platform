from time import perf_counter

from app.modules.ai.ai_service import generate_ai_analysis
from app.modules.detection.regex_detector import detect_regex_patterns
from app.modules.log_analyzer.log_analyzer import analyze_logs
from app.modules.policy_engine.policy_engine import apply_policy
from app.modules.risk_engine.risk_engine import evaluate_risk
from app.utils.parser import parse_content


def _build_dynamic_summary(findings: list[dict[str, object]], log_issues: list[dict[str, object]]) -> str:
    critical_count = sum(1 for item in findings if str(item.get("risk_level", "")).lower() == "critical")
    suspicious_count = len(log_issues)

    if critical_count == 0 and suspicious_count == 0:
        return "✅ No critical issues or suspicious patterns detected."

    pattern_labels: list[str] = []
    label_map = {
        "repeated_failures": "brute-force attempts",
        "stack_trace": "stack trace exposure",
        "debug_leak": "debug trace leakage",
    }
    for issue in log_issues:
        issue_type = str(issue.get("type", "")).lower()
        mapped = label_map.get(issue_type)
        if mapped and mapped not in pattern_labels:
            pattern_labels.append(mapped)

    pattern_segment = f" ({', '.join(pattern_labels)})" if pattern_labels else ""

    if critical_count > 0:
        return (
            f"⚠️ {critical_count} critical issue(s) and {suspicious_count} suspicious pattern(s) "
            f"detected{pattern_segment}."
        )

    return f"ℹ️ {suspicious_count} suspicious pattern(s) detected{pattern_segment}."


def _normalize_insight_key(text: str) -> str:
    lowered = " ".join(text.lower().strip().split())
    return lowered.replace(".", "")


def _concise_insight(text: str, max_len: int = 140) -> str:
    clean = " ".join(text.strip().split())
    if len(clean) <= max_len:
        return clean
    cutoff = clean.rfind(" ", 0, max_len)
    if cutoff == -1:
        cutoff = max_len
    return f"{clean[:cutoff].rstrip()}..."


def _relevance_score(text: str) -> int:
    lowered = text.lower()
    score = 0
    if "stack trace" in lowered:
        score += 100
    if "repeated" in lowered and "fail" in lowered:
        score += 95
    if "sensitive" in lowered and ("exposure" in lowered or "credential" in lowered):
        score += 90
    if "critical" in lowered or "high" in lowered:
        score += 30
    if "risk" in lowered or "anomal" in lowered or "suspicious" in lowered:
        score += 15
    score += min(10, max(0, 120 - len(text)) // 12)
    return score


def _combine_insights(rule_insights: list[str], ai_insights: list[str], limit: int = 5) -> list[str]:
    required_patterns = (
        "stack trace",
        "repeated login failures",
    )

    combined_source = [*rule_insights, *ai_insights]
    deduped: list[str] = []
    seen_keys: set[str] = set()

    for insight in combined_source:
        text = _concise_insight(str(insight))
        if not text:
            continue
        key = _normalize_insight_key(text)
        if key in seen_keys:
            continue
        seen_keys.add(key)
        deduped.append(text)

    selected: list[str] = []
    selected_keys: set[str] = set()

    for pattern in required_patterns:
        for insight in deduped:
            key = _normalize_insight_key(insight)
            if key in selected_keys:
                continue
            if pattern in key:
                selected.append(insight)
                selected_keys.add(key)
                break

    ranked_remaining = sorted(
        (insight for insight in deduped if _normalize_insight_key(insight) not in selected_keys),
        key=lambda item: _relevance_score(item),
        reverse=True,
    )

    for insight in ranked_remaining:
        if len(selected) >= limit:
            break
        selected.append(insight)

    return selected[:limit]


def _options_dict(options: object) -> dict:
    if options is None:
        return {}
    if isinstance(options, dict):
        return options
    model_dump = getattr(options, "model_dump", None)
    if callable(model_dump):
        dumped = model_dump()
        if isinstance(dumped, dict):
            return dumped
    return {}


def analyze_content(request_data: dict) -> dict:
    start_time = perf_counter()

    content = str(request_data.get("content", ""))
    input_type = str(request_data.get("input_type", ""))
    options = request_data.get("options")

    parsed_lines = parse_content(content=content, input_type=input_type)
    findings_list = detect_regex_patterns(parsed_lines)
    log_analysis = analyze_logs(parsed_lines=parsed_lines, findings=findings_list)
    risk_result = evaluate_risk(findings_list, log_issues=log_analysis["log_issues"])
    options_dict = _options_dict(options)
    policy_result = apply_policy(
        findings=risk_result["classified_findings"],
        original_content=content,
        risk_level=str(risk_result["risk_level"]),
        options=options_dict,
    )
    policy_findings = policy_result.get("findings", risk_result["classified_findings"])

    ai_result = generate_ai_analysis(
        content=content,
        findings=policy_findings,
        insights=log_analysis["insights"],
    )

    ai_summary = str(ai_result.get("ai_summary", "")).strip()
    fallback_summary = _build_dynamic_summary(
        findings=policy_findings,
        log_issues=log_analysis["log_issues"],
    )
    summary = ai_summary or fallback_summary
    action = str(policy_result.get("action", "allowed")).lower()

    if action == "blocked":
        summary = f"High-risk content detected. Policy enforcement triggered. {summary}".strip()
    elif action == "masked":
        summary = f"{summary} Sensitive data has been masked.".strip()

    ai_insights = [str(item) for item in ai_result.get("ai_insights", [])]
    rule_insights = [str(item) for item in log_analysis["insights"]]
    combined_insights = _combine_insights(rule_insights=rule_insights, ai_insights=ai_insights, limit=5)

    total_lines_processed = len(parsed_lines)
    total_findings = len(policy_findings)
    critical_count = sum(1 for item in policy_findings if str(item.get("risk_level", "")).lower() == "critical")
    end_time = perf_counter()
    processing_time_ms = int((end_time - start_time) * 1000)

    response = {
        "summary": summary,
        "action": action,
        "processed_content": policy_result.get("processed_content", content),
        "findings": policy_findings,
        "risk_score": risk_result["risk_score"],
        "risk_level": risk_result["risk_level"],
        "total_findings": total_findings,
        "critical_count": critical_count,
        "processed_lines": total_lines_processed,
        "insights": combined_insights,
        "metrics": {
            "lines": total_lines_processed,
            "findings": total_findings,
            "processing_time_ms": processing_time_ms,
        },
    }

    return response
