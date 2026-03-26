TYPE_TO_RISK_LEVEL = {
    "password": "critical",
    "api_key": "high",
    "token": "high",
    "email": "low",
    "phone": "low",
}

RISK_LEVEL_TO_SCORE = {
    "critical": 5,
    "high": 4,
    "medium": 3,
    "low": 1,
}


def classify_findings(findings: list[dict]) -> list[dict]:
    classified: list[dict] = []

    for finding in findings:
        finding_type = str(finding.get("type", "")).lower()
        risk_level = TYPE_TO_RISK_LEVEL.get(finding_type, "medium")
        risk_score = RISK_LEVEL_TO_SCORE[risk_level]

        classified_item = {
            **finding,
            "risk_level": risk_level,
            "risk_score": risk_score,
        }
        classified.append(classified_item)

    return classified


def evaluate_risk(findings: list[dict]) -> dict:
    classified_findings = classify_findings(findings)
    total_risk_score = sum(item["risk_score"] for item in classified_findings)

    if total_risk_score >= 10:
        overall_risk_level = "high"
    elif total_risk_score >= 5:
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
