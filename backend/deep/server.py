"""
Deep Research API Proxy Server
Proxies requests to the external deep research API to avoid CORS issues
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Deep Research Proxy API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

EXTERNAL_API_URL = os.getenv("EXTERNAL_API_URL", "https://aid-hon-cms-paintings.trycloudflare.com")


class QueryRequest(BaseModel):
    """Request model for query endpoint"""
    message: str


class QueryResponse(BaseModel):
    """Response model for query endpoint"""
    response: str
    raw: dict | None = None


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "service": "Deep Research Proxy API",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy"}


@app.post("/query", response_model=QueryResponse)
async def query(request: QueryRequest):
    """
    Proxy query requests to the external API
    
    Args:
        request: Query request with message
    
    Returns:
        Query response with parsed text
    """
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                f"{EXTERNAL_API_URL}/query",
                json={"message": request.message}
            )
            response.raise_for_status()
            
            data = response.json()
            
            # Parse the response - extract just the text content
            response_text = data.get("response", "")
            
            # The response is a string representation of a dict, parse it
            if isinstance(response_text, str) and response_text.startswith("{'role':"):
                # Extract text from the string representation
                import ast
                try:
                    parsed = ast.literal_eval(response_text)
                    if isinstance(parsed, dict) and "content" in parsed:
                        content = parsed["content"]
                        if isinstance(content, list) and len(content) > 0:
                            response_text = content[0].get("text", response_text)
                except:
                    pass
            
            return QueryResponse(
                response=response_text,
                raw=data.get("raw")
            )
            
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=e.response.status_code,
            detail=f"External API error: {e.response.text}"
        )
    except httpx.RequestError as e:
        raise HTTPException(
            status_code=503,
            detail=f"Failed to connect to external API: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Internal server error: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8004))
    
    print(f"✅ Starting Deep Research Proxy Server on http://{host}:{port}")
    print(f"✅ Proxying to: {EXTERNAL_API_URL}")
    
    uvicorn.run(
        "server:app",
        host=host,
        port=port,
        reload=True,
        log_level="info"
    )
