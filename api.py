from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from agent import run_agent
import os

app = FastAPI(title="RE-ANALYST-01 API")

# Mount the static directory to serve generated images
app.mount("/static", StaticFiles(directory="."), name="static")

class ChatRequest(BaseModel):
    query: str

class ChatResponse(BaseModel):
    response: str
    image_url: str | None = None

@app.get("/")
async def read_root():
    return FileResponse("index.html")

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    try:
        # run_agent now returns a structured dict
        result = run_agent(request.query)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    # Using port 8092 to avoid conflicts
    uvicorn.run(app, host="0.0.0.0", port=8092)
