# CUA Browser Agent

Simple agent that opens Edge browser, navigates to Yutori Scout, and fullscreens the browser.

## Architecture

- **browser_agent.py** - Main CUA agent script that controls the browser
- **api.py** - FastAPI server that exposes HTTP endpoints to trigger the agent
- **Frontend Integration** - Scout detail page can trigger the agent via API

## Setup

1. **Create and activate virtual environment:**
   ```bash
   cd backend/sandbox
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment:**
   Edit `.env` file and add:
   - `CUA_API_KEY` - Your CUA API key (from https://cua.dev)
   - `SANDBOX_NAME` - Your sandbox name (from CUA CLI or website)

4. **Run the API server:**
   ```bash
   python api.py
   ```
   
   Or run the agent directly:
   ```bash
   python browser_agent.py <task_id>
   ```
   
   Example:
   ```bash
   python browser_agent.py abc123def456
   ```

## What it does

1. Connects to your CUA sandbox using Computer SDK (much faster than Agent)
2. Opens Microsoft Edge browser using Windows Run dialog
3. Navigates to `https://scouts.yutori.com/{task_id}`
4. Presses F11 to fullscreen the browser

The Computer SDK approach is significantly faster as it directly controls the computer without AI inference.

## Integration with Frontend

The agent is designed to work with the Scout detail page. When viewing a scout at `/scout/{scoutId}`, click the "Open in Browser" button to:
1. Trigger the CUA agent via API
2. Open Edge in your sandbox
3. Navigate to the scout's Yutori page
4. Fullscreen the browser automatically

## Requirements

- CUA API key
- Active CUA sandbox (Windows/Linux/macOS)
- Python 3.8+
- FastAPI and dependencies (see requirements.txt)

## API Documentation

See [RUN_API.md](./RUN_API.md) for detailed API documentation and testing instructions.
