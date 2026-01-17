"""FastAPI server for Scout Agent."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from pydantic import BaseModel
from typing import Optional, List
import json
import re
import requests
from agents.scout_agent import scout_agent
from tools.yutori_tools import yutori_tools
from config import config

app = FastAPI(title="Scout Agent API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class EnhanceRequest(BaseModel):
    """Request to enhance a prompt."""
    query: str


class EnhanceResponse(BaseModel):
    """Response with enhanced prompts."""
    enhanced_prompts: List[str]


class CreateScoutRequest(BaseModel):
    """Request to create a scout."""
    query: str
    output_interval: Optional[int] = 86400
    user_timezone: Optional[str] = "America/Los_Angeles"


class CreateScoutResponse(BaseModel):
    """Response after creating a scout."""
    scout_id: str
    query: str
    display_name: str
    next_run: Optional[str]
    created_at: str


class ScoutListResponse(BaseModel):
    """Response with list of scouts."""
    scouts: List[dict]
    total: int


@app.get("/")
async def root():
    """Root endpoint."""
    return {
        "service": "Scout Agent API",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
async def health():
    """Health check endpoint."""
    return {"status": "healthy"}


@app.post("/enhance", response_model=EnhanceResponse)
async def enhance_prompt(request: EnhanceRequest):
    """Generate enhanced prompt variations.
    
    Args:
        request: Request with user query
    
    Returns:
        3-4 enhanced prompt variations
    """
    try:
        # Get enhanced prompts from agent
        agent_result = await scout_agent.invoke_async(request.query)
        
        # Extract text from AgentResult
        response_text = agent_result.message['content'][0]['text']
        
        # Extract JSON from response
        # Look for JSON object in the response
        json_match = re.search(r'\{[\s\S]*"enhanced_prompts"[\s\S]*\}', response_text)
        
        if json_match:
            data = json.loads(json_match.group())
            enhanced_prompts = data.get("enhanced_prompts", [])
        else:
            # Fallback: try to parse entire response as JSON
            try:
                data = json.loads(response_text)
                enhanced_prompts = data.get("enhanced_prompts", [])
            except:
                # If all else fails, return a default set
                enhanced_prompts = [
                    f"Tell me about the latest news, updates, announcements, and developments about {request.query}.",
                    f"Monitor specific product updates, technical developments, and innovations related to {request.query}.",
                    f"Track business news, financial updates, and market developments about {request.query}."
                ]
        
        return EnhanceResponse(enhanced_prompts=enhanced_prompts)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/scouts", response_model=CreateScoutResponse)
async def create_scout(request: CreateScoutRequest):
    """Create a new scout.
    
    Args:
        request: Scout creation request
    
    Returns:
        Created scout details
    """
    try:
        # Call Yutori API directly
        result = yutori_tools.create_scout(
            query=request.query,
            output_interval=request.output_interval,
            user_timezone=request.user_timezone,
            skip_email=True
        )
        
        if result.get("status") == "error":
            raise HTTPException(status_code=500, detail=result["content"][0]["text"])
        
        scout_data = result["content"][0]["json"]
        
        return CreateScoutResponse(
            scout_id=scout_data["scout_id"],
            query=scout_data["query"],
            display_name=scout_data["display_name"],
            next_run=scout_data.get("next_run"),
            created_at=scout_data["created_at"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/scouts", response_model=ScoutListResponse)
async def list_scouts():
    """List all scouts.
    
    Returns:
        List of scouts
    """
    try:
        result = yutori_tools.list_scouts()
        
        if result.get("status") == "error":
            raise HTTPException(status_code=500, detail=result["content"][0]["text"])
        
        data = result["content"][0]["json"]
        
        return ScoutListResponse(
            scouts=data["scouts"],
            total=data["total_scouts"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/scouts/{scout_id}")
async def get_scout(scout_id: str):
    """Get scout details.
    
    Args:
        scout_id: Scout UUID
    
    Returns:
        Scout details
    """
    try:
        result = yutori_tools.get_scout_detail(scout_id)
        
        if result.get("status") == "error":
            raise HTTPException(status_code=404, detail=result["content"][0]["text"])
        
        return result["content"][0]["json"]
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/scouts/{scout_id}/updates")
async def get_scout_updates(scout_id: str, page_size: int = 20):
    """Get scout updates.
    
    Args:
        scout_id: Scout UUID
        page_size: Number of updates to retrieve
    
    Returns:
        Scout updates
    """
    try:
        result = yutori_tools.get_scout_updates(scout_id, page_size)
        
        if result.get("status") == "error":
            raise HTTPException(status_code=404, detail=result["content"][0]["text"])
        
        return result["content"][0]["json"]
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/scouts/{scout_id}/pause")
async def pause_scout(scout_id: str):
    """Pause a scout (mark as done).
    
    Args:
        scout_id: Scout UUID
    
    Returns:
        Success message
    """
    try:
        result = yutori_tools.mark_scout_done(scout_id)
        
        if result.get("status") == "error":
            raise HTTPException(status_code=500, detail=result["content"][0]["text"])
        
        return {"message": result["content"][0]["text"]}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/scouts/{scout_id}/done")
async def mark_scout_as_done(scout_id: str):
    """Mark a scout as done.
    
    Args:
        scout_id: Scout UUID
    
    Returns:
        Success message
    """
    try:
        result = yutori_tools.mark_scout_done(scout_id)
        
        if result.get("status") == "error":
            raise HTTPException(status_code=500, detail=result["content"][0]["text"])
        
        return {"message": result["content"][0]["text"]}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class UpdateScoutRequest(BaseModel):
    """Request to update scout settings."""
    output_interval: Optional[int] = None
    user_timezone: Optional[str] = None


@app.patch("/scouts/{scout_id}")
async def update_scout(scout_id: str, request: UpdateScoutRequest):
    """Update scout settings (interval or timezone).
    
    Args:
        scout_id: Scout UUID
        request: Update request with optional fields
    
    Returns:
        Updated scout details
    """
    try:
        result = yutori_tools.update_scout(
            scout_id=scout_id,
            output_interval=request.output_interval,
            user_timezone=request.user_timezone
        )
        
        if result.get("status") == "error":
            raise HTTPException(status_code=500, detail=result["content"][0]["text"])
        
        return result["content"][0]["json"]
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/scouts/{scout_id}")
async def delete_scout(scout_id: str):
    """Delete a scout.
    
    Args:
        scout_id: Scout UUID
    
    Returns:
        Success message
    """
    try:
        result = yutori_tools.delete_scout(scout_id)
        
        if result.get("status") == "error":
            raise HTTPException(status_code=500, detail=result["content"][0]["text"])
        
        return {"message": result["content"][0]["text"]}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


class UpdateEmailSettingsRequest(BaseModel):
    """Request to update email settings."""
    skip_email: Optional[bool] = None
    subscribers_to_add: Optional[List[str]] = None
    subscribers_to_remove: Optional[List[str]] = None


@app.put("/scouts/{scout_id}/email-settings")
async def update_email_settings(scout_id: str, request: UpdateEmailSettingsRequest):
    """Update email settings for a scout.
    
    Args:
        scout_id: Scout UUID
        request: Email settings update request
    
    Returns:
        Updated email settings response
    """
    try:
        result = yutori_tools.update_email_settings(
            scout_id=scout_id,
            skip_email=request.skip_email,
            subscribers_to_add=request.subscribers_to_add,
            subscribers_to_remove=request.subscribers_to_remove
        )
        
        if result.get("status") == "error":
            error_text = result["content"][0]["text"]
            # Check for specific error types
            if "403" in error_text or "permission" in error_text.lower():
                raise HTTPException(status_code=403, detail=error_text)
            elif "404" in error_text:
                raise HTTPException(status_code=404, detail=error_text)
            else:
                raise HTTPException(status_code=400, detail=error_text)
        
        return result["content"][0]["json"]
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/proxy/yutori/{scout_id}", response_class=HTMLResponse)
async def proxy_yutori_page(scout_id: str):
    """Proxy Yutori scout page to bypass X-Frame-Options.
    
    Args:
        scout_id: Scout UUID
    
    Returns:
        HTML content of the Yutori page
    """
    try:
        url = f"https://scouts.yutori.com/{scout_id}"
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        
        # Get the HTML content
        html_content = response.text
        
        # Inject base tag to fix relative URLs
        base_tag = f'<base href="https://scouts.yutori.com/">'
        if '<head>' in html_content:
            html_content = html_content.replace('<head>', f'<head>{base_tag}')
        else:
            html_content = base_tag + html_content
        
        return HTMLResponse(content=html_content)
        
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch Yutori page: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    
    # Validate configuration
    try:
        config.validate()
    except ValueError as e:
        print(f"❌ Configuration Error: {e}")
        print("\nPlease check your .env file:")
        print("  - YUTORI_API_KEY")
        print("  - GEMINI_API_KEY")
        exit(1)
    
    print("✅ Configuration validated")
    print(f"✅ Using model: {config.MODEL_NAME}")
    print(f"✅ Starting server on http://{config.HOST}:{config.PORT}")
    print("")
    
    uvicorn.run(
        "api.server:app",
        host=config.HOST,
        port=config.PORT,
        reload=True,
        log_level="info"
    )
