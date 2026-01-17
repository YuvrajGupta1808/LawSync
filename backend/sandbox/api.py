"""
FastAPI endpoint to trigger the CUA browser agent
"""
import asyncio
import subprocess
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
from pathlib import Path

app = FastAPI(title="CUA Browser Agent API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class BrowserAgentRequest(BaseModel):
    task_id: str

class BrowserAgentResponse(BaseModel):
    status: str
    message: str
    task_id: str

@app.post("/api/browser-agent/trigger", response_model=BrowserAgentResponse)
async def trigger_browser_agent(request: BrowserAgentRequest):
    """
    Trigger the CUA browser agent to open Edge and navigate to Yutori Scout
    """
    print(f"🔔 Received request to trigger browser agent for task: {request.task_id}")
    
    try:
        # Get the script directory
        script_dir = Path(__file__).parent
        script_path = script_dir / "browser_agent.py"
        
        if not script_path.exists():
            print(f"❌ Script not found at: {script_path}")
            raise HTTPException(status_code=500, detail="Browser agent script not found")
        
        print(f"✅ Found script at: {script_path}")
        print(f"🚀 Starting browser agent process...")
        
        # Run the browser agent in the background
        process = subprocess.Popen(
            ["./venv/bin/python", str(script_path), request.task_id],
            cwd=str(script_dir),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        print(f"✅ Process started with PID: {process.pid}")
        
        # Don't wait for completion - let it run in background
        return BrowserAgentResponse(
            status="started",
            message=f"Browser agent started for task {request.task_id}",
            task_id=request.task_id
        )
        
    except Exception as e:
        print(f"❌ Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/browser-agent/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "CUA Browser Agent API"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8001))
    uvicorn.run(app, host="0.0.0.0", port=port)
