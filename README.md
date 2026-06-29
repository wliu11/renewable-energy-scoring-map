# EnergyMap — Renewable Site Analysis

A full-stack web application for identifying renewable energy potential at any location in the US. Click anywhere on an interactive map to get solar and wind scores for that site.

---

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Frontend | React 18 · TypeScript · Vite · Tailwind CSS · Mapbox GL JS |
| Backend  | Python 3.11+ · FastAPI · Pydantic v2   |
| Database | PostgreSQL *(optional — not wired up yet)* |

---

## Project Structure

```
renewable-energy-analyzer/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.tsx          # Mapbox container (declarative shell)
│   │   │   ├── AnalysisPanel.tsx    # Side panel with all result states
│   │   │   └── ScoreBar.tsx         # Animated score bar
│   │   ├── hooks/
│   │   │   ├── useMapbox.ts         # All GL JS lifecycle management
│   │   │   └── useAnalysis.ts       # idle→loading→success/error state
│   │   ├── services/
│   │   │   └── api.ts               # Typed fetch wrappers
│   │   ├── types/
│   │   │   └── index.ts             # Shared TypeScript types
│   │   ├── utils/
│   │   │   └── format.ts            # Pure formatting helpers
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
│
└── backend/
    ├── models/
    │   └── schemas.py               # Pydantic request/response models
    ├── routers/
    │   └── analysis.py              # GET /analyze endpoint
    ├── services/
    │   └── analysis.py              # Scoring & geocoding logic
    ├── .env.example
    ├── config.py                    # Pydantic-settings config
    ├── main.py                      # FastAPI app + middleware
    └── requirements.txt
```

---

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.11+
- A [Mapbox access token](https://account.mapbox.com/access-tokens/)

---

### 1. Clone & configure

```bash
git clone <your-repo-url>
cd renewable-energy-analyzer
```

### 2. Backend

```bash
cd backend

# Create and activate a virtual environment
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env if needed (defaults work for local development)

# Start the API server
uvicorn main:app --reload --port 8000
```

API is now running at **http://localhost:8000**
Interactive docs available at **http://localhost:8000/docs**

---

### 3. Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Open .env.local and set your Mapbox token:
#   VITE_MAPBOX_TOKEN=pk.your_token_here

# Start the dev server
npm run dev
```

Frontend is now running at **http://localhost:5173**

The Vite dev server proxies `/api/*` → `http://localhost:8000/*`, so no CORS
configuration is needed during development.

---

## Environment Variables

### Frontend (`frontend/.env.local`)

| Variable             | Required | Description                                  |
|----------------------|----------|----------------------------------------------|
| `VITE_MAPBOX_TOKEN`  | ✅ Yes   | Your Mapbox public access token              |
| `VITE_API_BASE_URL`  | No       | API base URL. Defaults to `/api` (Vite proxy)|

### Backend (`backend/.env`)

| Variable        | Default             | Description                          |
|-----------------|---------------------|--------------------------------------|
| `APP_ENV`       | `development`       | `development` or `production`        |
| `APP_HOST`      | `0.0.0.0`           | Server bind address                  |
| `APP_PORT`      | `8000`              | Server port                          |
| `CORS_ORIGINS`  | `http://localhost:5173,...` | Comma-separated allowed origins |

---

## API Reference

### `GET /analyze`

Analyze a geographic location for renewable energy potential.

**Query Parameters**

| Name  | Type  | Required | Description                |
|-------|-------|----------|----------------------------|
| `lat` | float | ✅        | Latitude (-90 to 90)       |
| `lng` | float | ✅        | Longitude (-180 to 180)    |

**Example**

```
GET /analyze?lat=35.222&lng=-101.831
```

**Response**

```json
{
  "solarScore": 8.47,
  "windScore": 6.12,
  "recommendation": "Solar",
  "location": "Great Plains (35.222°, -101.831°)",
  "coordinates": { "lat": 35.222, "lng": -101.831 },
  "analyzedAt": "2024-01-15T14:30:00+00:00"
}
```

---

## Architectural Decisions

### Frontend

**Custom hooks over component-local state**
`useMapbox` isolates all Mapbox GL JS imperative DOM operations. `useAnalysis`
owns the full async state machine. This keeps `App.tsx` and `MapView.tsx`
declarative and easy to test.

**`AsyncState<T>` discriminated union**
The `idle | loading | success | error` union forces exhaustive handling at every
call site (the panel's sub-views). No `isLoading: boolean` + `data?: T` footgun.

**Vite proxy in development**
The frontend calls `/api/*`; Vite rewrites to the backend. No CORS configuration
needed during development, and the production URL only needs a single env var
change.

**Tailwind with a custom token system**
Color and animation tokens are defined once in `tailwind.config.js` and referenced
throughout. Changing the palette requires editing exactly one file.

### Backend

**Service layer separation**
`routers/analysis.py` is thin — it validates HTTP concerns and delegates to
`services/analysis.py`. When you swap mock scores for real NREL/NASA data, the
router is untouched.

**Pydantic-settings for config**
All environment variables are strongly typed. Missing required vars fail at
startup with a clear error, not at request time.

**Deterministic mock scores**
The mock uses `sin`/`cos` of the coordinates so the same location always returns
the same scores. This makes manual testing and future screenshot comparisons
reliable.

---

## Roadmap (post-MVP)

- [ ] Integrate [NREL Solar Resource API](https://developer.nrel.gov/docs/solar/) for real GHI data
- [ ] Integrate [Open-Meteo Wind API](https://open-meteo.com/en/docs/wind-api) for real wind speeds
- [ ] Persist analysis history to PostgreSQL with SQLAlchemy (async)
- [ ] Mapbox Geocoding for human-readable location names
- [ ] Comparison mode: pin multiple sites side-by-side
- [ ] Export analysis as PDF report
