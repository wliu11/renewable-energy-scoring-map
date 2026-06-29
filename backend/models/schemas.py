from pydantic import BaseModel, Field
from typing import Literal
from datetime import datetime


class Coordinates(BaseModel):
    lat: float = Field(..., ge=-90, le=90, description="Latitude")
    lng: float = Field(..., ge=-180, le=180, description="Longitude")


EnergySource = Literal["Solar", "Wind", "Mixed", "Neither"]


class AnalysisResult(BaseModel):
    """
    The full analysis response returned to the client.
    Mirrors the TypeScript AnalysisResult type in the frontend.
    """
    solarScore: float = Field(..., ge=0, le=10, description="Solar potential 0–10")
    windScore: float = Field(..., ge=0, le=10, description="Wind potential 0–10")
    recommendation: EnergySource
    location: str
    coordinates: Coordinates
    analyzedAt: str = Field(description="ISO 8601 timestamp")

    model_config = {"json_schema_extra": {
        "example": {
            "solarScore": 8.5,
            "windScore": 5.2,
            "recommendation": "Solar",
            "location": "Amarillo, TX",
            "coordinates": {"lat": 35.2220, "lng": -101.8313},
            "analyzedAt": "2024-01-15T14:30:00Z",
        }
    }}
