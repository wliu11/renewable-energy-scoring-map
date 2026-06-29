from fastapi import APIRouter, Query, HTTPException
from models.schemas import AnalysisResult
from services.analysis import analysis_service

router = APIRouter(prefix="/analyze", tags=["analysis"])


@router.get(
    "",
    response_model=AnalysisResult,
    summary="Analyze a location for renewable energy potential",
    description=(
        "Returns solar and wind potential scores (0–10) for the given "
        "coordinates, along with a primary energy recommendation."
    ),
)
def analyze_location(
    lat: float = Query(..., ge=-90, le=90, description="Latitude"),
    lng: float = Query(..., ge=-180, le=180, description="Longitude"),
) -> AnalysisResult:
    try:
        return analysis_service.analyze(lat=lat, lng=lng)
    except Exception as exc:
        # In production you'd log exc here (structlog / loguru)
        raise HTTPException(status_code=500, detail="Analysis failed.") from exc
