"""Yutori API integration tools for Scout Agent."""
import requests
from typing import Dict, List, Optional, Any
from strands import tool, ToolContext
from config import config


class YutoriAPITools:
    """Tools for interacting with Yutori Scouting API."""
    
    def __init__(self, api_key: str, base_url: str):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            "X-API-Key": api_key,
            "Content-Type": "application/json"
        }
    
    @tool
    def create_scout(
        self,
        query: str,
        output_interval: int = 86400,
        user_timezone: str = "America/Los_Angeles",
        skip_email: bool = True
    ) -> Dict[str, Any]:
        """Create a new scout task to monitor information.
        
        Args:
            query: Natural language description of what to monitor
            output_interval: Interval in seconds (default: 86400 = daily)
            user_timezone: User's timezone (default: America/Los_Angeles)
            skip_email: Skip email notifications (default: True)
        """
        try:
            payload = {
                "query": query,
                "output_interval": output_interval,
                "user_timezone": user_timezone,
                "skip_email": skip_email
            }
            
            response = requests.post(
                f"{self.base_url}/v1/scouting/tasks",
                headers=self.headers,
                json=payload,
                timeout=30
            )
            response.raise_for_status()
            
            data = response.json()
            return {
                "status": "success",
                "content": [{
                    "json": {
                        "scout_id": data.get("id"),
                        "query": data.get("query"),
                        "display_name": data.get("display_name"),
                        "next_run": data.get("next_run_timestamp"),
                        "created_at": data.get("created_at")
                    }
                }]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to create scout: {str(e)}"}]
            }
    
    @tool
    def list_scouts(self) -> Dict[str, Any]:
        """List all active scouts for the authenticated user."""
        try:
            response = requests.get(
                f"{self.base_url}/v1/scouting/tasks",
                headers=self.headers,
                timeout=30
            )
            response.raise_for_status()
            
            data = response.json()
            scouts = data.get("scouts", [])
            
            return {
                "status": "success",
                "content": [{
                    "json": {
                        "total_scouts": len(scouts),
                        "scouts": scouts
                    }
                }]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to list scouts: {str(e)}"}]
            }
    
    @tool
    def get_scout_detail(self, scout_id: str) -> Dict[str, Any]:
        """Get detailed information about a specific scout.
        
        Args:
            scout_id: UUID of the scout to retrieve
        """
        try:
            response = requests.get(
                f"{self.base_url}/v1/scouting/tasks/{scout_id}",
                headers=self.headers,
                timeout=30
            )
            response.raise_for_status()
            
            return {
                "status": "success",
                "content": [{"json": response.json()}]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to get scout details: {str(e)}"}]
            }
    
    @tool
    def get_scout_updates(
        self,
        scout_id: str,
        page_size: int = 20
    ) -> Dict[str, Any]:
        """Get updates from a specific scout.
        
        Args:
            scout_id: UUID of the scout
            page_size: Number of updates to retrieve (default: 20)
        """
        try:
            params = {"page_size": page_size}
            response = requests.get(
                f"{self.base_url}/v1/scouting/tasks/{scout_id}/updates",
                headers=self.headers,
                params=params,
                timeout=30
            )
            response.raise_for_status()
            
            data = response.json()
            updates = data.get("updates", [])
            
            return {
                "status": "success",
                "content": [{
                    "json": {
                        "total_updates": len(updates),
                        "updates": updates,
                        "next_cursor": data.get("next_cursor"),
                        "prev_cursor": data.get("prev_cursor")
                    }
                }]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to get updates: {str(e)}"}]
            }
    
    @tool
    def mark_scout_done(self, scout_id: str) -> Dict[str, Any]:
        """Mark a scout as done and stop it from running.
        
        Args:
            scout_id: UUID of the scout to mark as done
        """
        try:
            response = requests.post(
                f"{self.base_url}/v1/scouting/tasks/{scout_id}/done",
                headers=self.headers,
                timeout=30
            )
            response.raise_for_status()
            
            return {
                "status": "success",
                "content": [{"text": f"Scout {scout_id} marked as done"}]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to mark scout as done: {str(e)}"}]
            }
    
    @tool
    def update_scout(
        self,
        scout_id: str,
        output_interval: Optional[int] = None,
        user_timezone: Optional[str] = None
    ) -> Dict[str, Any]:
        """Update scout configuration (output interval or timezone).
        
        Args:
            scout_id: UUID of the scout to update
            output_interval: New interval in seconds (optional)
            user_timezone: New timezone (optional)
        """
        try:
            payload = {}
            if output_interval is not None:
                payload["output_interval"] = output_interval
            if user_timezone is not None:
                payload["user_timezone"] = user_timezone
            
            response = requests.patch(
                f"{self.base_url}/v1/scouting/tasks/{scout_id}",
                headers=self.headers,
                json=payload,
                timeout=30
            )
            response.raise_for_status()
            
            return {
                "status": "success",
                "content": [{"json": response.json()}]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to update scout: {str(e)}"}]
            }
    
    @tool
    def delete_scout(self, scout_id: str) -> Dict[str, Any]:
        """Delete a scout permanently.
        
        Args:
            scout_id: UUID of the scout to delete
        """
        try:
            response = requests.delete(
                f"{self.base_url}/v1/scouting/tasks/{scout_id}",
                headers=self.headers,
                timeout=30
            )
            response.raise_for_status()
            
            return {
                "status": "success",
                "content": [{"text": f"Scout {scout_id} deleted successfully"}]
            }
        except requests.exceptions.RequestException as e:
            return {
                "status": "error",
                "content": [{"text": f"Failed to delete scout: {str(e)}"}]
            }
    
    @tool
    def update_email_settings(
        self,
        scout_id: str,
        skip_email: Optional[bool] = None,
        subscribers_to_add: Optional[List[str]] = None,
        subscribers_to_remove: Optional[List[str]] = None
    ) -> Dict[str, Any]:
        """Update email notification settings and manage subscribers for a scout.
        
        Args:
            scout_id: UUID of the scout to update
            skip_email: Enable/disable email notifications (optional)
            subscribers_to_add: List of email addresses to add (optional)
            subscribers_to_remove: List of email addresses to remove (optional)
        """
        try:
            payload = {}
            if skip_email is not None:
                payload["skip_email"] = skip_email
            if subscribers_to_add:
                payload["subscribers_to_add"] = subscribers_to_add
            if subscribers_to_remove:
                payload["subscribers_to_remove"] = subscribers_to_remove
            
            if not payload:
                return {
                    "status": "error",
                    "content": [{"text": "At least one field must be provided"}]
                }
            
            response = requests.put(
                f"{self.base_url}/v1/scouting/tasks/{scout_id}/email-settings",
                headers=self.headers,
                json=payload,
                timeout=30
            )
            response.raise_for_status()
            
            return {
                "status": "success",
                "content": [{"json": response.json()}]
            }
        except requests.exceptions.RequestException as e:
            error_msg = str(e)
            if hasattr(e, 'response') and e.response is not None:
                try:
                    error_data = e.response.json()
                    error_msg = error_data.get('detail', error_msg)
                except:
                    pass
            return {
                "status": "error",
                "content": [{"text": f"Failed to update email settings: {error_msg}"}]
            }


# Initialize tools with configuration
yutori_tools = YutoriAPITools(
    api_key=config.YUTORI_API_KEY,
    base_url=config.YUTORI_API_BASE_URL
)
