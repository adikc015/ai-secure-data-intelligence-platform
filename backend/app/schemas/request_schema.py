from typing import Any, Optional

from pydantic import BaseModel, Field


class AnalyzeOptions(BaseModel):
    mask: bool = False
    block_high_risk: bool = False
    log_analysis: bool = True


class AnalyzeRequest(BaseModel):
    input_type: str = Field(description="Type of input data, for example text, log, or json")
    content: str = Field(description="Raw content to analyze")
    options: Optional[AnalyzeOptions] = Field(
        default_factory=AnalyzeOptions,
        description="Optional analysis flags",
    )


class AnalyzeResponse(BaseModel):
    status: str
    input_type: str
    message: str
    result: dict[str, Any]
