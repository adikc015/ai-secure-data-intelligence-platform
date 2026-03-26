TYPE_TO_RISK_LEVEL = {
    "password": "critical",
    "api_key": "high",
    "token": "high",
    "email": "low",
    "phone": "low",
}

TYPE_TO_SCORE = {
    "password": 5,
    "api_key": 4,
    "token": 4,
    "email": 1,
    "phone": 1,
}

LOG_ISSUE_BONUS = {
    "repeated_failures": 2,
    "stack_trace": 2,
}


def classify_findings(findings: list[dict]) -> list[dict]:
    classified: list[dict] = []

    for finding in findings:
        finding_type = str(finding.get("type", "")).lower()
        risk_level = TYPE_TO_RISK_LEVEL.get(finding_type, "medium")
        risk_score = TYPE_TO_SCORE.get(finding_type, 1)

        classified_item = {
            **finding,
            "risk_level": risk_level,
            "risk_score": risk_score,
        }
        classified.append(classified_item)

    return classified


def evaluate_risk(findings: list[dict], log_issues: list[dict] | None = None) -> dict:
    classified_findings = classify_findings(findings)
    total_risk_score = sum(item["risk_score"] for item in classified_findings)

    for issue in log_issues or []:
        issue_type = str(issue.get("type", "")).lower()
        total_risk_score += LOG_ISSUE_BONUS.get(issue_type, 0)

    if total_risk_score >= 14:
        overall_risk_level = "critical"
    elif total_risk_score >= 9:
        overall_risk_level = "high"
    elif total_risk_score >= 4:
        overall_risk_level = "medium"
    else:
        overall_risk_level = "low"

    return {
        "risk_score": total_risk_score,
        "risk_level": overall_risk_level,
        "classified_findings": classified_findings,
    }


def compute_risk(findings: list[dict]) -> tuple[int, str]:
    risk_result = evaluate_risk(findings)
    return int(risk_result["risk_score"]), str(risk_result["risk_level"])
