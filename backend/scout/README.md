# Scout Agent System

An intelligent web monitoring agent built with Strands Agents that integrates with the Yutori API to create and manage scouts for continuous information monitoring.

## 🚀 Quick Start

See [QUICKSTART.md](QUICKSTART.md) for a 5-minute setup guide.

## Features

- **Google Search Integration**: Agent can search for current information to enhance prompts
- **API Verification**: Built-in tool to verify Yutori API connectivity
- **Intelligent Prompt Enhancement**: Generates 4-6 optimized prompt variations for any monitoring query
- **Yutori API Integration**: Full integration with Yutori's scouting platform
- **Scout Management**: Create, list, view, update, and delete scouts
- **Update Retrieval**: Fetch and format scout updates
- **Streaming Support**: Real-time streaming responses
- **RESTful API**: FastAPI-based server for easy integration
- **Interactive Testing**: Built-in test script for easy experimentation

## Architecture

```
backend/scout/
├── agents/
│   ├── __init__.py
│   └── scout_agent.py          # Main Scout Agent implementation
├── tools/
│   ├── __init__.py
│   ├── yutori_tools.py         # Yutori API integration tools
│   └── prompt_enhancer.py      # Prompt enhancement tools
├── api/
│   ├── __init__.py
│   └── server.py               # FastAPI server
├── config.py                   # Configuration management
├── requirements.txt            # Python dependencies
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Setup

### 1. Install Dependencies

```bash
cd backend/scout
pip install -r requirements.txt
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in your API keys:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Yutori API Configuration
YUTORI_API_KEY=your_yutori_api_key
YUTORI_API_BASE_URL=https://api.yutori.com

# Model Configuration
MODEL_PROVIDER=anthropic
MODEL_NAME=claude-3-5-sonnet-20241022
ANTHROPIC_API_KEY=your_anthropic_api_key

# Server Configuration
HOST=0.0.0.0
PORT=8000
```

### 3. Run the Server

```bash
python api/server.py
```

Or with uvicorn:

```bash
uvicorn api.server:app --host 0.0.0.0 --port 8000 --reload
```

## Usage

### API Endpoints

#### Chat Endpoint

```bash
POST /chat
Content-Type: application/json

{
  "message": "Monitor news about Tesla",
  "session_id": "optional-session-id"
}
```

Response:
```json
{
  "response": "I'll create enhanced monitoring prompts for Tesla...",
  "session_id": "optional-session-id"
}
```

#### Stream Endpoint

```bash
POST /stream
Content-Type: application/json

{
  "message": "Create a scout for AI news",
  "session_id": "optional-session-id"
}
```

Returns Server-Sent Events (SSE) stream.

#### Health Check

```bash
GET /health
```

### Example Workflow

1. **User submits query**:
   ```
   "Monitor news about Tesla"
   ```

2. **Agent generates 4-6 enhanced options**:
   - Broad news monitoring
   - Product & technology focus
   - Business & financial
   - Competitive intelligence
   - Regulatory & legal
   - Leadership & strategy

3. **User selects option**:
   ```
   "Use option 2"
   ```

4. **Agent creates scout via Yutori API**:
   - Returns scout ID and details
   - Confirms creation

5. **User can manage scouts**:
   - "List my scouts"
   - "Get updates for scout [id]"
   - "Delete scout [id]"

## Prompt Enhancement Strategy

The agent generates 6 types of enhanced prompts:

1. **Broad Monitoring**: General news and updates across all aspects
2. **Specific Focus**: Targeted to key aspects (products, technology, etc.)
3. **Source-Specific**: Press releases, official announcements, verified sources
4. **Competitive Intelligence**: Market position, competitors, industry trends
5. **Technical/Detailed**: Product updates, technical specifications, deep dives
6. **Social/Community**: Social media, community discussions, public sentiment

Each option is optimized for:
- Continuous monitoring
- Relevant keyword inclusion
- Clear information types
- Actionable specificity

## Tools Available

### Yutori API Tools

- `create_scout`: Create a new scout task
- `list_scouts`: List all scouts for the user
- `get_scout_detail`: Get detailed information about a scout
- `get_scout_updates`: Retrieve updates from a scout
- `mark_scout_done`: Mark a scout as completed
- `delete_scout`: Delete a scout permanently

### Prompt Enhancement Tools

- `enhance_prompt`: Generate enhanced prompt variations
- `format_prompt_options`: Format options for user selection

## Configuration

### Model Providers

Currently supports:
- Anthropic (Claude models)

To add more providers, update `config.py` and initialize the appropriate model in `scout_agent.py`.

### Yutori API Settings

- `output_interval`: Default 86400 seconds (daily)
- `user_timezone`: Default "America/Los_Angeles"
- `skip_email`: Default True (webhook-only notifications)

## Development

### Adding New Tools

1. Create tool in `tools/` directory
2. Use `@tool` decorator
3. Add to agent initialization in `scout_agent.py`

Example:
```python
from strands import tool

@tool
def my_new_tool(param: str) -> dict:
    """Tool description.
    
    Args:
        param: Parameter description
    """
    return {
        "status": "success",
        "content": [{"text": "Result"}]
    }
```

### Testing

Run automated tests:

```bash
python test_agent.py test
```

Interactive mode:

```bash
python test_agent.py interactive
```

Quick test:

```bash
python -c "
import asyncio
from agents.scout_agent import scout_agent
response = asyncio.run(scout_agent.invoke_async('Verify the Yutori API'))
print(response)
"
```

## Troubleshooting

### Common Issues

1. **Missing API Keys**: Ensure `.env` file has all required keys
2. **Import Errors**: Check that all dependencies are installed
3. **Connection Errors**: Verify Yutori API endpoint is accessible

### Logs

The server logs all requests and errors. Check console output for debugging.

## License

MIT License
