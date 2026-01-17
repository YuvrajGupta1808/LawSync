# Run Backend - Step by Step

## Setup (One Time)

```bash
# 1. Navigate to backend/scout
cd backend/scout

# 2. Create virtual environment
python3 -m venv venv

# 3. Activate virtual environment
source venv/bin/activate

# 4. Install dependencies
pip install -r requirements.txt

# 5. Create .env file
cp .env.example .env

# 6. Edit .env and add your API keys
# YUTORI_API_KEY=your_key_here
# GEMINI_API_KEY=your_key_here
```

## Run Server

```bash
# Make sure you're in backend/scout directory
cd backend/scout

# Activate venv (if not already activated)
source venv/bin/activate

# Run server with Python module syntax
python -m api.server

# OR use uvicorn directly
uvicorn api.server:app --host 0.0.0.0 --port 8000 --reload
```

## Quick Commands

```bash
# One-line setup
cd backend/scout && python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt

# One-line run
cd backend/scout && source venv/bin/activate && python -m api.server
```

## Verify It's Working

```bash
# In another terminal
curl http://localhost:8000/health
```

Should return: `{"status":"healthy"}`
