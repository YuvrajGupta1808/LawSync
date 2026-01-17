# LawSync

AI-powered legal research and document analysis platform with multiple specialized agents.

## Features

- **Deep Research Agent** - Advanced legal research and analysis
- **Scout Agent** - Document discovery and information gathering
- **Browsing Agent** - Automated web browsing and form filling
- **SQL Intelligence** - Natural language database queries
- **Chat Agent** - Conversational AI assistant

## Quick Start

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Backend Services

**Deep Agent**
```bash
cd backend/deep
pip install -r requirements.txt
python server.py
```

**Scout Agent**
```bash
cd backend/scout
pip install -r requirements.txt
python api/server.py
```

**Browsing Agent**
```bash
cd backend/browsing
pip install -r requirements.txt
python api/server.py
```

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Python + FastAPI + Strands Agents
- **AI**: OpenAI GPT-4, Anthropic Claude

## Environment Setup

Create `.env` files in each backend service directory with your API keys:
```
OPENAI_API_KEY=your_key_here
ANTHROPIC_API_KEY=your_key_here
```

## License

MIT
