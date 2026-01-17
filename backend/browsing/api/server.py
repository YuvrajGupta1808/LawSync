"""
Browsing Agent API Server
FastAPI server with chat-based form automation using Strands + Gemini
"""
import os
import sys
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
from typing import Dict, Any, Optional, List
from dotenv import load_dotenv

from agents.form_screenshot_analyzer import FormAnalyzer

# Load environment variables
env_path = Path(__file__).parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

if not os.getenv("YUTORI_API_KEY"):
    print("❌ ERROR: YUTORI_API_KEY not found")
    sys.exit(1)

if not os.getenv("GOOGLE_API_KEY"):
    print("⚠️  WARNING: GOOGLE_API_KEY not found - chat agent will not work")

print(f"✅ Environment loaded")

app = FastAPI(
    title="Browsing Agent API",
    description="Chat-based form automation using Strands + Gemini",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

form_analyzer = FormAnalyzer()

# Lazy load chat agent
_chat_agent = None

def get_chat_agent():
    global _chat_agent
    if _chat_agent is None:
        from agents.browsing_chat_agent import get_agent
        _chat_agent = get_agent()
    return _chat_agent


# Request/Response Models
class AnalyzeFormRequest(BaseModel):
    url: HttpUrl
    description: Optional[str] = None


class FormField(BaseModel):
    name: str
    type: str
    label: str
    required: bool
    placeholder: Optional[str] = None
    options: Optional[List[str]] = None


class AnalyzeFormResponse(BaseModel):
    form_type: str
    form_name: str
    fields: List[FormField]
    submit_button_text: str


class FillFormRequest(BaseModel):
    url: HttpUrl
    form_data: Dict[str, Any]
    description: Optional[str] = None


class FillFormResponse(BaseModel):
    success: bool
    task_id: str
    view_url: str
    status: str
    result: Optional[str] = None
    error: Optional[str] = None


class ChatRequest(BaseModel):
    session_id: Optional[str] = None
    message: str


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatResponse(BaseModel):
    session_id: str
    message: str
    history: List[ChatMessage]


# API Endpoints
@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "Browsing Agent API v2"}


# Direct API endpoints (for programmatic use)
@app.post("/api/forms/analyze", response_model=AnalyzeFormResponse)
async def analyze_form(request: AnalyzeFormRequest):
    """Analyze a form and extract all fields"""
    try:
        print(f"🔍 Analyzing form at: {request.url}")
        result = form_analyzer.analyze_form(
            url=str(request.url),
            description=request.description
        )
        
        fields = [
            FormField(
                name=f.get("name", ""),
                type=f.get("type", "text"),
                label=f.get("label", ""),
                required=f.get("required", False),
                placeholder=f.get("placeholder"),
                options=f.get("options")
            )
            for f in result.get("fields", [])
        ]
        
        return AnalyzeFormResponse(
            form_type=result.get("form_type", "unknown"),
            form_name=result.get("form_name", "Form"),
            fields=fields,
            submit_button_text=result.get("submit_button_text", "Submit")
        )
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(status_code=500, detail=f"Form analysis failed: {str(e)}")


@app.post("/api/forms/fill", response_model=FillFormResponse)
async def fill_form(request: FillFormRequest):
    """Fill out a form with provided data"""
    try:
        print(f"📝 Filling form at: {request.url}")
        result = form_analyzer.fill_form(
            url=str(request.url),
            form_data=request.form_data,
            description=request.description
        )
        
        return FillFormResponse(
            success=result.get("success", False),
            task_id=result.get("task_id", ""),
            view_url=result.get("view_url", ""),
            status=result.get("status", "unknown"),
            result=result.get("result"),
            error=result.get("error")
        )
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(status_code=500, detail=f"Form fill failed: {str(e)}")


# Chat API endpoints
@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Send a message to the browsing chat agent"""
    try:
        agent = get_chat_agent()
        
        session_id = request.session_id or str(uuid.uuid4())
        print(f"💬 Chat [{session_id[:8]}]: {request.message[:50]}...")
        
        response = agent.chat(session_id, request.message)
        history = agent.get_history(session_id)
        
        # Convert history to response format
        chat_history = []
        for msg in history:
            role = msg.get("role", "user")
            content = msg.get("content", [])
            text = content[0].get("text", "") if content else ""
            chat_history.append(ChatMessage(role=role, content=text))
        
        return ChatResponse(
            session_id=session_id,
            message=response,
            history=chat_history
        )
    except Exception as e:
        print(f"❌ Chat error: {e}")
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


@app.post("/api/chat/sessions")
async def create_session():
    """Create a new chat session"""
    session_id = str(uuid.uuid4())
    return {"session_id": session_id}


@app.get("/api/chat/sessions/{session_id}")
async def get_session(session_id: str):
    """Get chat history for a session"""
    try:
        agent = get_chat_agent()
        history = agent.get_history(session_id)
        
        chat_history = []
        for msg in history:
            role = msg.get("role", "user")
            content = msg.get("content", [])
            text = content[0].get("text", "") if content else ""
            chat_history.append({"role": role, "content": text})
        
        return {"session_id": session_id, "history": chat_history}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/api/chat/sessions/{session_id}")
async def delete_session(session_id: str):
    """Delete a chat session"""
    try:
        agent = get_chat_agent()
        agent.clear_session(session_id)
        return {"message": "Session deleted"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8003))
    host = os.getenv("HOST", "0.0.0.0")
    print(f"🚀 Starting on {host}:{port}")
    uvicorn.run("server:app", host=host, port=port, reload=True)
