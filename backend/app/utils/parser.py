def normalize_text(text: str) -> str:
    return " ".join(text.strip().split())


def parse_content(content: str, input_type: str) -> list[dict[str, object]]:
    if not content:
        return []

    if input_type.lower() in {"log", "text"}:
        lines = content.split("\n")
        return [
            {"line": index, "text": line.rstrip("\r")}
            for index, line in enumerate(lines, start=1)
        ]

    return []
