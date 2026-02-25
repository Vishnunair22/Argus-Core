# Argus Core - Deepfake Detection Platform

A comprehensive deepfake detection platform with AI-powered analysis for images, videos, audio, and text content.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Backend Models & Frontend Integration](#backend-models--frontend-integration)
- [API Endpoints](#api-endpoints)
- [WebSocket Events](#websocket-events)
- [Frontend Type Mappings](#frontend-type-mappings)
- [Maintenance Guide](#maintenance-guide)

---

## Overview

Argus Core is a multi-modal deepfake detection platform that analyzes:
- **Images**: AI-generated image detection, face manipulation analysis
- **Videos**: Spatial/temporal analysis, lip-sync detection
- **Audio**: Synthetic voice detection, vocoder artifact analysis
- **Text**: AI-generated text detection with perplexity analysis

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (Next.js 14)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │   Pages     │  │ Components  │  │     Services/Hooks      │  │
│  │  /analyze   │  │  Results    │  │  analysisApi.ts         │  │
│  │  /analysis  │  │  Upload     │  │  useWebSocket.ts        │  │
│  │             │  │  History    │  │  useAnalysisDetail.ts   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTP/WebSocket
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BACKEND (FastAPI Python)                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ API Router  │  │ Orchestrator│  │     Analyzers           │  │
│  │ /api/v1/*   │  │ Celery Tasks│  │  ImageAnalyzer          │  │
│  │             │  │             │  │  VideoAnalyzer          │  │
│  │             │  │             │  │  AudioAnalyzer          │  │
│  │             │  │             │  │  TextAnalyzer           │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│   MongoDB     │   │    Redis      │   │    MinIO      │
│  (Analysis    │   │  (Queue/      │   │  (Object      │
│   Storage)    │   │   Cache)      │   │   Storage)    │
└───────────────┘   └───────────────┘   └───────────────┘
```

---

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 20+ (for local frontend development)
- Python 3.11+ (for local backend development)

### Running with Docker

```bash
# Start all services
docker-compose up -d --build

# Check container status
docker ps

# View backend logs
docker logs argus-backend -f

# View frontend logs
docker logs argus-frontend -f
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| MinIO Console | http://localhost:9001 |

---

## Backend Models & Frontend Integration

### Core Enums

#### AnalysisStatus
**Backend**: `backend/schemas/schemas.py`
```python
class AnalysisStatus(str, Enum):
    PENDING = "pending"
    PREPROCESSING = "preprocessing"
    ANALYZING = "analyzing"
    AGGREGATING = "aggregating"
    COMPLETED = "completed"
    FAILED = "failed"
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export type AnalysisStatus =
  | 'pending'
  | 'preprocessing'
  | 'analyzing'
  | 'aggregating'
  | 'completed'
  | 'failed';
```

#### Verdict
**Backend**: `backend/schemas/schemas.py`
```python
class Verdict(str, Enum):
    AUTHENTIC = "authentic"        # Score 80-100
    LIKELY_AUTHENTIC = "likely_authentic"  # Score 60-79
    UNCERTAIN = "uncertain"        # Score 40-59
    LIKELY_FAKE = "likely_fake"    # Score 20-39
    FAKE = "fake"                  # Score 0-19
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export type Verdict =
  | 'authentic'
  | 'likely_authentic'
  | 'uncertain'
  | 'likely_fake'
  | 'fake';
```

#### Modality
**Backend**: `backend/schemas/schemas.py`
```python
class Modality(str, Enum):
    VIDEO = "video"
    AUDIO = "audio"
    IMAGE = "image"
    TEXT = "text"
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export type Modality = 'video' | 'audio' | 'image' | 'text';
```

---

### Core Response Schemas

#### AnalysisResponse (Basic)
Used for list views and status checks.

**Backend**: `backend/schemas/schemas.py`
```python
class AnalysisResponse(BaseSchema):
    analysis_id: str
    status: AnalysisStatus
    trust_score: Optional[TrustScore] = None
    verdict: Optional[Verdict] = None
    explanation: Optional[Explanation] = None
    report_url: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    input: Optional[FileInput] = None
    heatmap_urls: List[str] = Field(default_factory=list)
    evidence_package_url: Optional[str] = None
    confidence_interval: Optional[Dict[str, float]] = None
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export interface AnalysisResponse {
  analysis_id: string;
  status: AnalysisStatus;
  trust_score?: TrustScore;
  verdict?: Verdict;
  explanation?: Explanation;
  report_url?: string;
  created_at: string;
  completed_at?: string;
  input?: FileInput;
}
```

#### AnalysisDetailResponse (Detailed)
Used for full analysis results page.

**Backend**: `backend/schemas/schemas.py`
```python
class AnalysisDetailResponse(AnalysisResponse):
    video_result: Optional[VideoResult] = None
    audio_result: Optional[AudioResult] = None
    text_result: Optional[TextResult] = None
    image_result: Optional[ImageResult] = None
    metadata_result: Optional[MetadataResult] = None
    processing_time_seconds: Optional[float] = None
    evidence_package: Optional[EvidencePackage] = None
    feature_importance: List[FeatureImportance] = Field(default_factory=list)
    scientific_references: List[ScientificReference] = Field(default_factory=list)
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export interface AnalysisDetailResponse extends AnalysisResponse {
  input?: FileInput;
  video_result?: VideoResult;
  audio_result?: AudioResult;
  text_result?: TextResult;
  image_result?: ImageResult;
  metadata_result?: MetadataResult;
  processing_time_seconds?: number;
  evidence_package?: EvidencePackage;
  feature_importance: FeatureImportance[];
  scientific_references: ScientificReference[];
}
```

---

### Result Schemas by Modality

#### VideoResult
**Backend**: `backend/schemas/schemas.py`
```python
class VideoResult(BaseSchema):
    spatial: SpatialResult           # Per-frame analysis
    temporal: TemporalResult         # Cross-frame consistency
    lip_sync: Optional[LipSyncResult] = None  # Audio-visual sync
    aggregate_score: float           # Weighted combined score
    frames_analyzed: int
    face_detected: bool
    frame_heatmap_urls: List[str]
    temporal_heatmap_url: Optional[str]
    confidence_interval: Optional[Dict[str, float]]
```

**Frontend Mapping**:
```typescript
// frontend/src/types/analysis.ts
export interface VideoResult {
  aggregated_score: number;
  confidence: number;
  spatial: SpatialResult;
  temporal: TemporalResult;
  lipsync?: LipsyncResult;
  frames_processed: number;
  duration_analyzed_seconds: number;
}
```

#### ImageResult
**Backend**: `backend/schemas/schemas.py`
```python
class ImageResult(BaseSchema):
    ai_generated_probability: float
    fake_probability: float
    face_detected: bool
    num_faces: int
    face_manipulation_scores: List[float]
    heatmap_url: Optional[str]
    dct_anomaly_score: float
    spectral_flatness: float
    siglip_score: float
    efficientnet_score: float
    manipulation_regions: List[ManipulationRegion]
    confidence_interval: Optional[Dict[str, float]]
```

#### AudioResult
**Backend**: `backend/schemas/schemas.py`
```python
class AudioResult(BaseSchema):
    synthetic_probability: float
    vocoder_artifacts_detected: bool
    voice_consistency_score: float
    spectrogram_url: Optional[str]
    artifact_regions: List[AudioArtifactRegion]
    frequency_anomaly_score: float
    aasist_score: Optional[float]
```

#### TextResult
**Backend**: `backend/schemas/schemas.py`
```python
class TextResult(BaseSchema):
    ai_probability: float
    perplexity_score: float
    burstiness_score: float
    radar_score: Optional[float]
    token_attributions: List[TokenAttribution]
    perplexity_breakdown: List[PerplexityBreakdown]
    roberta_score: Optional[float]
    vocabulary_diversity: float
```

---

### Input Schemas

#### FileInput
**Backend**: `backend/schemas/schemas.py`
```python
class FileInput(BaseSchema):
    file_id: str
    file_type: str              # MIME type (image/jpeg, video/mp4, etc.)
    original_filename: str      # User's original filename
    file_hash: str              # SHA-256 hash
    file_size: int              # Bytes
    duration_seconds: Optional[float] = None  # For audio/video
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export interface FileInput {
  file_id: string;
  file_type: string;
  original_filename: string;
  file_hash: string;
  file_size: number;
  duration_seconds?: number;
}
```

#### AnalyzeOptions
**Backend**: `backend/schemas/schemas.py`
```python
class AnalyzeOptions(BaseSchema):
    modalities: Optional[List[Modality]] = None  # None = auto-detect
    generate_report: bool = True
    generate_heatmaps: bool = True
    defense_level: str = "standard"  # none, standard, aggressive
```

**Frontend**: `frontend/src/types/analysis.ts`
```typescript
export interface AnalysisOptions {
  generateReport: boolean;
  generateHeatmaps: boolean;
  defenseLevel: DefenseLevel;
  modalities?: Modality[];
}
```

---

## API Endpoints

### Analysis Endpoints

| Method | Endpoint | Description | Response Type |
|--------|----------|-------------|---------------|
| POST | `/api/v1/analyze` | Upload & analyze media | `AnalysisResponse` |
| POST | `/api/v1/analyze/text` | Analyze text content | `AnalysisResponse` |
| GET | `/api/v1/analyze` | List analyses | `List[AnalysisResponse]` |
| GET | `/api/v1/analyze/{id}` | Get analysis status | `AnalysisResponse` |
| GET | `/api/v1/analyze/{id}/detail` | Get full results | `AnalysisDetailResponse` |
| DELETE | `/api/v1/analyze/{id}` | Delete analysis | `{ deleted: bool }` |
| DELETE | `/api/v1/analyze` | Clear all history | `{ status: str, deleted_count: int }` |
| GET | `/api/v1/analyze/{id}/report` | Get PDF report | `{ report_url: str }` |
| GET | `/api/v1/analyze/{id}/heatmaps` | Get heatmap URLs | `HeatmapResponse` |
| GET | `/api/v1/analyze/{id}/xai` | Get XAI explanation | `XAIResponse` |

### System Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/v1/models` | List available models |

---

## WebSocket Events

### Connection
```
WS_URL: ws://localhost:8000/ws/progress/{analysis_id}
```

### Progress Update Schema
**Backend**: `backend/schemas/schemas.py`
```python
class ProgressUpdate(BaseSchema):
    analysis_id: str
    status: AnalysisStatus
    progress_percent: float      # 0-100
    current_stage: str           # Human-readable stage name
    message: Optional[str] = None
```

**Frontend Handling**: `frontend/src/hooks/useWebSocket.ts`
```typescript
interface ProgressUpdate {
  analysis_id: string;
  status: AnalysisStatus;
  progress_percent: number;
  current_stage: string;
  message?: string;
}
```

### Stage Labels
```typescript
// frontend/src/store/progressStore.ts
export const STAGE_LABELS: Record<string, string> = {
  pending: 'Queued',
  preprocessing: 'Extracting Media',
  analyzing: 'Running Detection',
  aggregating: 'Computing Results',
  completed: 'Complete',
  failed: 'Failed'
};
```

---

## Frontend Type Mappings

### Location
All frontend types are defined in: `frontend/src/types/analysis.ts`

### Transformation Layer
API responses are transformed in: `frontend/src/services/analysisApi.ts`

```typescript
// Key transformation function
function transformAnalysisResponse(data: AnalysisResponse): AnalysisResponse {
  return {
    analysis_id: data.analysis_id,
    status: data.status,
    trust_score: data.trust_score,
    verdict: data.verdict,
    explanation: data.explanation,
    report_url: data.report_url,
    created_at: data.created_at,
    completed_at: data.completed_at,
    input: data.input,  // IMPORTANT: Must include for history panel
  };
}
```

### Critical Fields for UI

| Field | Used In | Purpose |
|-------|---------|---------|
| `input.original_filename` | HistoryPanel | Display file name |
| `input.file_type` | HistoryPanel | File type icon |
| `trust_score.overall` | Results Page | Main score display |
| `verdict` | Results Page | Verdict badge |
| `status` | All Pages | Progress tracking |
| `created_at` | HistoryPanel | Relative time display |

---

## Maintenance Guide

### When Backend Changes Occur

#### 1. New Field Added to Response
**Example**: Backend adds `new_field` to `AnalysisResponse`

1. Update `frontend/src/types/analysis.ts`:
```typescript
export interface AnalysisResponse {
  // ... existing fields
  new_field?: string;  // Add the new field
}
```

2. Update `frontend/src/services/analysisApi.ts`:
```typescript
function transformAnalysisResponse(data: AnalysisResponse): AnalysisResponse {
  return {
    // ... existing fields
    new_field: data.new_field,  // Add to transformation
  };
}
```

#### 2. New Enum Value Added
**Example**: Backend adds `PAUSED` to `AnalysisStatus`

1. Update `frontend/src/types/analysis.ts`:
```typescript
export type AnalysisStatus =
  | 'pending'
  | 'preprocessing'
  // ... existing values
  | 'paused';  // Add new value
```

2. Update any switch statements or conditionals:
```typescript
// frontend/src/store/progressStore.ts
export const STAGE_LABELS: Record<string, string> = {
  // ... existing labels
  paused: 'Paused',
};
```

#### 3. New Result Type Added
**Example**: Backend adds `DocumentResult` for PDF analysis

1. Create the type in `frontend/src/types/analysis.ts`:
```typescript
export interface DocumentResult {
  page_count: number;
  text_authenticity_score: number;
  // ... other fields
}
```

2. Add to `AnalysisDetailResponse`:
```typescript
export interface AnalysisDetailResponse extends AnalysisResponse {
  // ... existing fields
  document_result?: DocumentResult;
}
```

3. Create display component:
```typescript
// frontend/src/components/modality/DocumentAnalysisPanel.tsx
export function DocumentAnalysisPanel({ result }: { result: DocumentResult }) {
  // Component implementation
}
```

4. Add to modality tabs in `frontend/src/components/modality/ModalityTabs.tsx`

#### 4. Field Renamed in Backend
**Example**: `trust_score` renamed to `confidence_score`

1. Update transformation in `frontend/src/services/analysisApi.ts`:
```typescript
function transformAnalysisResponse(data: any): AnalysisResponse {
  return {
    // Map old frontend field to new backend field
    trust_score: data.confidence_score,  // Backend renamed
    // ... other fields
  };
}
```

2. Keep frontend types unchanged to minimize component updates

#### 5. Field Type Changed
**Example**: `trust_score.overall` changes from `number` to `TrustScore` object

1. Update type definition:
```typescript
// Before
export interface TrustScore {
  overall: number;
  confidence: number;
}

// After (if backend structure changes)
export interface TrustScore {
  overall: number;
  confidence: number;
  breakdown?: ScoreBreakdown;  // New nested field
}
```

2. Update components that access the field:
```typescript
// Check if any component assumes the old structure
const score = trust_score?.overall;  // May need update
```

### Testing After Backend Changes

1. **Type Check**: Run `npm run build` to catch TypeScript errors
2. **API Test**: Use browser dev tools to verify API responses
3. **Component Test**: Check all pages that display the changed data
4. **WebSocket Test**: Verify real-time updates still work

### Common Pitfalls

1. **Missing `input` field in transformation**: Causes "Unknown file" in history
2. **Incorrect port**: Backend runs on 8000, not 8001
3. **CORS issues**: Ensure backend CORS settings include frontend URL
4. **WebSocket disconnection**: Check Redis connection for progress updates

---

## File Structure Reference

### Backend Key Files
```
backend/
├── schemas/schemas.py      # All data models (SINGLE SOURCE OF TRUTH)
├── api/router.py           # API endpoints
├── api/websocket.py        # WebSocket handlers
├── core/orchestrator.py    # Analysis pipeline
├── analyzers/              # Modality-specific analyzers
│   ├── image.py
│   ├── video_analyzer.py
│   ├── audio.py
│   └── text.py
└── storage/
    ├── storage.py          # MinIO client
    └── db.py               # MongoDB client
```

### Frontend Key Files
```
frontend/src/
├── types/analysis.ts       # All TypeScript types
├── services/analysisApi.ts # API client & transformations
├── hooks/
│   ├── useAnalysis.ts      # Analysis submission
│   ├── useAnalysisDetail.ts # Fetch detailed results
│   └── useWebSocket.ts     # Real-time progress
├── components/
│   ├── results/            # Results display components
│   ├── modality/           # Modality-specific panels
│   └── upload/             # File upload components
└── app/
    ├── page.tsx            # Home page
    ├── analyze/page.tsx    # Upload page
    └── analysis/[id]/page.tsx  # Results page
```

---

## Environment Variables

### Backend (.env)
```env
MONGO_URL=mongodb://mongodb:27017
DB_NAME=argus_core
REDIS_URL=redis://redis:6379/0
MINIO_ENDPOINT=minio:9000
MINIO_ACCESS_KEY=argusadmin
MINIO_SECRET_KEY=argussecret123
```

### Frontend (.env)
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

---

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Unknown file" in history | `input` field not in response | Check `transformAnalysisResponse` |
| Score shows 0 | Analysis not complete | Wait for `completed` status |
| PDF download fails | MinIO URL inaccessible | Check presigned URL hostname |
| WebSocket not connecting | Wrong WS URL | Verify `NEXT_PUBLIC_WS_URL` |
| CORS errors | Backend CORS config | Add frontend URL to allowed origins |

### Debug Commands
```bash
# Check backend health
curl http://localhost:8000/health

# Check MongoDB data
docker exec argus-mongodb mongosh --eval "db.getSiblingDB('argus_core').analyses.find().limit(1)"

# Check backend logs
docker logs argus-backend --tail 50

# Rebuild specific service
docker-compose up -d --build backend
```

---

## License

MIT License - See LICENSE file for details.
