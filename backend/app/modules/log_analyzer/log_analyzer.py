STACK_TRACE_KEYWORDS = ("exception", "error")
DEBUG_LEAK_KEYWORDS = ("debug", "stack", "trace")
SENSITIVE_FINDING_TYPES = {"password", "api_key", "token"}
REPEATED_FAILURE_THRESHOLD = 3
LOGIN_FAILURE_PATTERNS = ("login failed", "failed login", "authentication failed")


def _append_unique(insights: list[str], message: str) -> None:
    if message not in insights:
        insights.append(message)


def _is_login_failure_line(lowered_line: str) -> bool:
    return any(pattern in lowered_line for pattern in LOGIN_FAILURE_PATTERNS)


def analyze_logs(parsed_lines: list[dict[str, object]], findings: list[dict[str, object]]) -> dict:
    log_issues: list[dict[str, object]] = []
    insights: list[str] = []

    stack_trace_lines: list[int] = []
    debug_leak_lines: list[int] = []
    failed_login_lines: list[int] = []

    for item in parsed_lines:
        line_number = int(item.get("line", 0))
        line_text = str(item.get("text", ""))
        lowered = line_text.lower()

        if any(keyword in lowered for keyword in STACK_TRACE_KEYWORDS):
            stack_trace_lines.append(line_number)

        if any(keyword in lowered for keyword in DEBUG_LEAK_KEYWORDS):
            debug_leak_lines.append(line_number)

        if _is_login_failure_line(lowered):
            failed_login_lines.append(line_number)

    for line_number in stack_trace_lines:
        log_issues.append(
            {
                "type": "stack_trace",
                "line": line_number,
                "message": "Stack trace keyword detected",
            }
        )

    for line_number in debug_leak_lines:
        log_issues.append(
            {
                "type": "debug_leak",
                "line": line_number,
                "message": "Debug/trace keyword detected",
            }
        )

    if len(failed_login_lines) >= REPEATED_FAILURE_THRESHOLD:
        log_issues.append(
            {
                "type": "repeated_failures",
                "line": failed_login_lines[0],
                "count": len(failed_login_lines),
                "message": "Possible brute-force attack detected",
            }
        )

    finding_types = {str(finding.get("type", "")).lower() for finding in findings}

    if finding_types & SENSITIVE_FINDING_TYPES:
        _append_unique(insights, "Sensitive data exposure detected")

    if stack_trace_lines:
        _append_unique(insights, "Stack trace detection in logs")

    if len(failed_login_lines) >= REPEATED_FAILURE_THRESHOLD:
        _append_unique(insights, "Possible brute-force attack detected")

    return {
        "insights": insights,
        "log_issues": log_issues,
    }
