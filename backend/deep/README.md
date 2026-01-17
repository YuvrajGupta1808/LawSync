# Deep Research Proxy API

A FastAPI proxy server that forwards requests to the external deep research API to avoid CORS issues.

## Features

- Proxies `/query` endpoint to external API
- Parses and cleans response text
- CORS-enabled for frontend access
- Health check endpoint

## Setup

1. Install dependencies:
```bash
cd backend/deep
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

2. Configure environment:
```bash
# Edit .env file
EXTERNAL_API_URL=https://aid-hon-cms-paintings.trycloudflare.com
HOST=0.0.0.0
PORT=8004
```

3. Run the server:
```bash
python server.py
```

The server will start on `http://localhost:8004`

## API Endpoints

### POST /query
Send a research query

**Request:**
```json
{
  "message": "What is artificial intelligence?"
}
```

**Response:**
```json
{
  "response": "Artificial Intelligence (AI) is...",
  "raw": { ... }
}
```

### GET /health
Health check endpoint

**Response:**
```json
{
  "status": "healthy"
}
```

## Frontend Integration

The frontend is configured to use this proxy via `VITE_DEEP_API_URL=http://localhost:8004` in `frontend/.env`
