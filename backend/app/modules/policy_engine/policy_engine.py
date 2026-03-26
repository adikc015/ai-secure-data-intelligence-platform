from typing import Any
import re

MASKED_TYPES = {"password", "api_key", "token"}


def _option_value(options: Any, name: str, default: bool) -> bool:
    if options is None:
        return default

    if isinstance(options, dict):
        return bool(options.get(name, default))

    return bool(getattr(options, name, default))


def _masked_finding_value(finding: dict[str, Any]) -> str | None:
    finding_type = str(finding.get("type", "")).lower()
    if finding_type in MASKED_TYPES:
        value = str(finding.get("value", "")).strip()
        if value:
            if finding_type == "password":
                masked = re.sub(r"(?i)password\s*=\s*[^\s,;]+", "password=****", value)
                return masked if masked != value else "****"
            if finding_type == "api_key":
                masked = re.sub(r"(?i)api_key\s*=\s*[^\s,;]+", "api_key=****", value)
                return masked if masked != value else "****"
            if finding_type == "token":
                masked = re.sub(r"(?i)token\s*=\s*[^\s,;]+", "token=****", value)
                return masked if masked != value else "****"
            return "****"
    return None


def _mask_sensitive_values(content: str, findings: list[dict[str, Any]]) -> str:
    processed_content = re.sub(
        r"(?im)(password\s*=\s*)[^\r\n]*",
        r"\1****",
        content,
    )
    processed_content = re.sub(
        r"(?im)(api_key\s*=\s*)[^\r\n]*",
        r"\1****",
        processed_content,
    )
    processed_content = re.sub(
        r"(?im)(token\s*=\s*)[^\r\n]*",
        r"\1****",
        processed_content,
    )
    return processed_content


def _mask_findings(findings: list[dict[str, Any]]) -> list[dict[str, Any]]:
    masked_findings: list[dict[str, Any]] = []

    for finding in findings:
        masked = dict(finding)
        masked_value = _masked_finding_value(masked)
        if masked_value is not None:
            masked["value"] = masked_value
        masked_findings.append(masked)

    return masked_findings


def apply_policy(
    findings: list[dict[str, Any]],
    original_content: str,
    risk_level: str,
    options: Any,
) -> dict[str, Any]:
    mask_enabled = _option_value(options, "mask", False)
    block_high_risk = _option_value(options, "block_high_risk", False)
    normalized_risk_level = str(risk_level).lower()

    if block_high_risk and normalized_risk_level in {"high", "critical"}:
        action = "blocked"
    elif mask_enabled:
        action = "masked"
    else:
        action = "allowed"

    processed_content = original_content
    policy_findings = findings

    if action == "masked":
        processed_content = _mask_sensitive_values(content=original_content, findings=findings)
        policy_findings = _mask_findings(findings)

    return {
        "action": action,
        "processed_content": processed_content,
        "findings": policy_findings,
    }
