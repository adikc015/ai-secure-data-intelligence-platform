# AI Secure Data Intelligence Platform

An end-to-end log security analysis platform with:
- FastAPI backend for detection, risk scoring, policy enforcement, and AI summarization
- React + Vite + Tailwind frontend for upload, analysis, and visualization

## Features

- Line-by-line log parsing and regex-based detection
- Sensitive data detection:
  - email
  - phone
  - api_key
  - password
  - token
- Risk classification and scoring
- Policy engine with:
  - block_high_risk
  - mask
- AI-generated summary and insights (Gemini API)
- Modern UI with:
  - drag-and-drop upload
  - result panel
  - log viewer with line highlighting

## Project Structure

- backend: FastAPI app
- frontend: React app (Vite + Tailwind)

## Prerequisites

- Python 3.10+
- Node.js 18+
- npm

## Backend Setup

1. Navigate to backend:

```powershell
cd ai-secure-platform/backend
```

2. Install Python dependencies:

```powershell
pip install -r requirements.txt
```

3. Configure environment file:

Create/update backend/.env:

```env
GEMINI_API_KEY=your_api_key_here
```

4. Start backend server:

```powershell
python run.py
```

Backend runs on:
- http://localhost:8000

Health check:
- GET http://localhost:8000/health

Analyze endpoint:
- POST http://localhost:8000/api/v1/analyze

## Frontend Setup

1. Navigate to frontend:

```powershell
cd ai-secure-platform/frontend
```

2. Install dependencies:

```powershell
npm install
```

3. Start development server:

```powershell
npm run dev
```

4. Build for production:

```powershell
npm run build
```

## Analyze API Request Format

```json
{
  "input_type": "log",
  "content": "password=admin123",
  "options": {
    "mask": false,
    "block_high_risk": false,
    "log_analysis": true
  }
}
```

## Policy Behavior

### Blocking

If block_high_risk is true and computed risk is high/critical, analysis returns early:

```json
{
  "status": "blocked",
  "action": "blocked",
  "message": "High risk content blocked",
  "risk_level": "critical"
}
```

### Masking

If mask is true (and request is not blocked), sensitive values are masked:
- password=.* -> password=****
- api_key=.* -> api_key=****

Response includes:
- action: masked
- processed_content: masked content
- findings with masked values where applicable

## Frontend Notes

- UploadBox supports drag-drop and file picker for .log and .txt
- ResultPanel shows summary, risk analysis, findings, and insights
- LogViewer displays processed_content when returned by backend; otherwise original input

## Troubleshooting

- If frontend shows API connection errors, verify backend is running on port 8000.
- If analyze fails from frontend, ensure endpoint path is /api/v1/analyze.
- If AI summary is unavailable, verify GEMINI_API_KEY is set in backend/.env.
