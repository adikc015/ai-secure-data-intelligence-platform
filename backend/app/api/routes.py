from fastapi import APIRouter

from app.schemas.request_schema import AnalyzeRequest, AnalyzeResponse
from app.services.analyzer_service import analyze_content


router = APIRouter()


@router.get("/")
def root() -> dict:
    return {"message": "AI Secure Platform API"}


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest) -> AnalyzeResponse:
    analysis_result = analyze_content(request.model_dump())
    return AnalyzeResponse(
        status="success",
        input_type=request.input_type,
        message="Analysis completed",
        result=analysis_result,
    )
