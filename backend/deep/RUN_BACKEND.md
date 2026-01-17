# Running the Deep Research Proxy Backend

## Quick Start

```bash
cd backend/deep
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python server.py
```

The server will start on `http://localhost:8004`

## What it does

This proxy server:
1. Receives requests from the frontend
2. Forwards them to the external API at `https://aid-hon-cms-paintings.trycloudflare.com`
3. Parses the response to extract clean text
4. Returns the result to the frontend

This avoids CORS issues when calling the external API directly from the browser.
