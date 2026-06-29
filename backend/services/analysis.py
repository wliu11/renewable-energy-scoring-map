"""
Analysis service: encapsulates the scoring logic.

Currently returns deterministic mock scores derived from the coordinates
so the response feels realistic (the same location always returns the
same scores) without needing an external API.

To integrate real data sources (NREL, NASA POWER, Open-Meteo) in a
future iteration, replace the methods in this class while keeping the
same public interface. The router will require zero changes.
"""

import math
from datetime import datetime, timezone

from models.schemas import AnalysisResult, Coordinates, EnergySource


class AnalysisService:
    # ── Mock scoring ──────────────────────────────────────────────────────

    @staticmethod
    def _mock_solar_score(lat: float, lng: float) -> float:
        """
        Approximates solar irradiance potential:
        - Higher scores near the Sun Belt (lat ~32° N, southwestern US)
        - Lower scores at higher latitudes and Pacific Northwest
        Score range: 0–10
        """
        # Peak solar around lat 25–35 (Southwest US)
        lat_factor = max(0, 10 - abs(lat - 30) * 0.25)
        # Add geographic noise using trig to vary by longitude
        lng_noise = math.sin(math.radians(lng * 3.7)) * 0.8
        raw = lat_factor + lng_noise
        return round(max(0.0, min(10.0, raw)), 2)

    @staticmethod
    def _mock_wind_score(lat: float, lng: float) -> float:
        """
        Approximates wind resource potential:
        - Higher scores in the Great Plains (lng ~-100, lat ~40)
        - Lower scores on coasts and mountains
        Score range: 0–10
        """
        # Great Plains peak around lng -100
        lng_factor = max(0, 10 - abs(lng + 100) * 0.12)
        lat_noise = math.cos(math.radians(lat * 4.1)) * 0.9
        raw = lng_factor + lat_noise
        return round(max(0.0, min(10.0, raw)), 2)

    @staticmethod
    def _recommend(solar: float, wind: float) -> EnergySource:
        threshold = 5.0
        margin = 1.5
        if solar < threshold and wind < threshold:
            return "Neither"
        if abs(solar - wind) < margin:
            return "Mixed"
        return "Solar" if solar > wind else "Wind"

    @staticmethod
    def _reverse_geocode(lat: float, lng: float) -> str:
        """
        Lightweight coordinate-to-region lookup.
        Replace with a proper geocoding API (e.g. Mapbox Geocoding) later.
        """
        # Very rough US region classification
        if lng < -120:
            region = "Pacific Coast"
        elif lng < -104:
            region = "Western US"
        elif lng < -87:
            region = "Great Plains"
        elif lng < -75:
            region = "Midwest"
        else:
            region = "Eastern US"

        return f"{region} ({lat:.3f}°, {lng:.3f}°)"

    # ── Public API ────────────────────────────────────────────────────────

    def analyze(self, lat: float, lng: float) -> AnalysisResult:
        solar = self._mock_solar_score(lat, lng)
        wind = self._mock_wind_score(lat, lng)
        recommendation = self._recommend(solar, wind)
        location = self._reverse_geocode(lat, lng)

        return AnalysisResult(
            solarScore=solar,
            windScore=wind,
            recommendation=recommendation,
            location=location,
            coordinates=Coordinates(lat=lat, lng=lng),
            analyzedAt=datetime.now(timezone.utc).isoformat(),
        )


# Module-level singleton — safe because the service is stateless
analysis_service = AnalysisService()
