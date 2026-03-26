from fastapi import APIRouter

from app.schemas.request_schema import AnalyzeRequest, AnalyzeResponse
from app.services.analyzer_service import analyze_content
from app.services.history_service import get_analysis_history, save_analysis_history


router = APIRouter()


@router.get("/")
def root() -> dict:
    return {"message": "AI Secure Platform API"}


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    request_data = request.model_dump()
    analysis_result = analyze_content(request_data)
    save_analysis_history(
        input_text=str(request_data.get("content", "")),
        findings=list(analysis_result.get("findings", [])),
        risk_score=int(analysis_result.get("risk_score", 0)),
    )

    return AnalyzeResponse(
        status="success",
        input_type=request.input_type,
        message="Analysis completed",
        result=analysis_result,
    )


@router.get("/history")
def get_history() -> dict:
    return {"history": get_analysis_history(limit=10)}
