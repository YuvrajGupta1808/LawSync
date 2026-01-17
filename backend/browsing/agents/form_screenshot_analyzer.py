"""
Form Analyzer using Yutori Browsing API
Uses Yutori's browsing task API to analyze and fill forms
"""
import os
import time
import requests
from typing import Dict, Any, Optional


class FormAnalyzer:
    """Analyzes and fills forms using Yutori's browsing task API"""
    
    def __init__(self):
        self.api_key = os.getenv("YUTORI_API_KEY")
        if not self.api_key:
            raise ValueError("YUTORI_API_KEY environment variable is not set")
        
        self.base_url = "https://api.yutori.com/v1"
        self.headers = {
            "X-API-Key": self.api_key,
            "Content-Type": "application/json"
        }
        print(f"✅ FormAnalyzer initialized with Yutori API")
    
    def create_task(self, task: str, start_url: str, output_schema: Optional[Dict] = None, max_steps: int = 50) -> Dict[str, Any]:
        """
        Create a browsing task
        
        Args:
            task: Natural language description of the task
            start_url: URL to start from
            output_schema: Optional JSON schema for structured output
            max_steps: Maximum number of steps (default 50)
            
        Returns:
            Task response with task_id, view_url, and status
        """
        payload = {
            "task": task,
            "start_url": start_url,
            "max_steps": max_steps,
            "agent": "navigator-n1-preview-2025-11"
        }
        
        if output_schema:
            payload["task_spec"] = {
                "output_schema": {
                    "type": "json",
                    "json_schema": output_schema
                }
            }
        
        print(f"📤 Sending request to Yutori API...")
        print(f"   URL: {self.base_url}/browsing/tasks")
        print(f"   Task: {task[:100]}...")
        
        response = requests.post(
            f"{self.base_url}/browsing/tasks",
            headers=self.headers,
            json=payload
        )
        
        if response.status_code != 200:
            print(f"❌ API Error: {response.status_code}")
            print(f"   Response: {response.text}")
            response.raise_for_status()
        
        return response.json()
    
    def get_task_status(self, task_id: str) -> Dict[str, Any]:
        """
        Get the status and results of a task
        
        Args:
            task_id: The task ID returned from create_task
            
        Returns:
            Task status with result if completed
        """
        response = requests.get(
            f"{self.base_url}/browsing/tasks/{task_id}",
            headers=self.headers
        )
        
        if response.status_code != 200:
            print(f"❌ API Error getting status: {response.status_code}")
            print(f"   Response: {response.text}")
            response.raise_for_status()
        
        return response.json()
    
    def wait_for_task(self, task_id: str, timeout: int = 300, poll_interval: int = 3) -> Dict[str, Any]:
        """
        Wait for a task to complete
        
        Args:
            task_id: The task ID
            timeout: Maximum time to wait in seconds (default 300)
            poll_interval: Time between polls in seconds (default 3)
            
        Returns:
            Final task status with results
        """
        start_time = time.time()
        
        while time.time() - start_time < timeout:
            status = self.get_task_status(task_id)
            
            if status["status"] in ["succeeded", "failed"]:
                return status
            
            print(f"⏳ Task {status['status']}... (elapsed: {int(time.time() - start_time)}s)")
            time.sleep(poll_interval)
        
        raise TimeoutError(f"Task did not complete within {timeout} seconds")
    
    def analyze_form(self, url: str, description: Optional[str] = None) -> Dict[str, Any]:
        """
        Analyze a form and extract all fields
        
        Args:
            url: URL of the form
            description: Optional description of the form
            
        Returns:
            Dictionary with form analysis
        """
        # Define the output schema for form fields
        output_schema = {
            "type": "object",
            "properties": {
                "form_type": {
                    "type": "string",
                    "description": "Type of form (contact, registration, survey, application, other)"
                },
                "form_name": {
                    "type": "string",
                    "description": "Descriptive name of the form"
                },
                "fields": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string", "description": "Field name or ID"},
                            "type": {"type": "string", "description": "Field type (text, email, tel, textarea, select, checkbox, radio, date, file, number)"},
                            "label": {"type": "string", "description": "Visible label text"},
                            "required": {"type": "boolean", "description": "Whether field is required"},
                            "placeholder": {"type": ["string", "null"], "description": "Placeholder text if any"},
                            "options": {"type": ["array", "null"], "items": {"type": "string"}, "description": "Options for select/radio/checkbox"}
                        },
                        "required": ["name", "type", "label", "required"]
                    }
                },
                "submit_button_text": {
                    "type": "string",
                    "description": "Text on the submit button"
                }
            },
            "required": ["form_type", "form_name", "fields", "submit_button_text"]
        }
        
        # Build task description
        task_desc = f"Analyze this form and extract all form fields with their properties (name, type, label, required status, placeholder, and options if applicable)."
        if description:
            task_desc += f" Context: {description}"
        
        print(f"🚀 Creating form analysis task for {url}")
        task_response = self.create_task(
            task=task_desc,
            start_url=url,
            output_schema=output_schema,
            max_steps=30
        )
        
        print(f"📋 Task created: {task_response['task_id']}")
        print(f"🔗 View at: {task_response['view_url']}")
        
        # Wait for completion
        result = self.wait_for_task(task_response['task_id'])
        
        if result['status'] == 'succeeded':
            print(f"✅ Form analysis completed")
            return result.get('structured_result', {})
        else:
            print(f"❌ Form analysis failed")
            raise Exception(f"Task failed: {result.get('result', 'Unknown error')}")
    
    def fill_form(self, url: str, form_data: Dict[str, Any], description: Optional[str] = None) -> Dict[str, Any]:
        """
        Fill out a form with provided data
        
        Args:
            url: URL of the form
            form_data: Dictionary of field names to values
            description: Optional description
            
        Returns:
            Task result
        """
        # Build task description
        task_desc = f"Fill out this form with the following information:\n"
        for field, value in form_data.items():
            readable_field = field.replace('_', ' ').replace('-', ' ').title()
            task_desc += f"- {readable_field}: {value}\n"
        task_desc += "\nAfter filling all fields, submit the form."
        
        if description:
            task_desc = f"{description}\n\n{task_desc}"
        
        print(f"🚀 Creating form fill task for {url}")
        task_response = self.create_task(
            task=task_desc,
            start_url=url,
            max_steps=50
        )
        
        task_id = task_response['task_id']
        view_url = task_response['view_url']
        
        print(f"📋 Task created: {task_id}")
        print(f"🔗 View at: {view_url}")
        
        # Wait for completion
        result = self.wait_for_task(task_id)
        
        if result['status'] == 'succeeded':
            print(f"✅ Form filled successfully")
            return {
                "success": True,
                "task_id": task_id,
                "view_url": view_url,
                "status": "succeeded",
                "result": result.get('result', 'Form submitted successfully')
            }
        else:
            print(f"❌ Form fill failed")
            return {
                "success": False,
                "task_id": task_id,
                "view_url": view_url,
                "status": "failed",
                "error": result.get('result', 'Unknown error')
            }


# Example usage
if __name__ == "__main__":
    analyzer = FormAnalyzer()
    
    # Test form analysis
    result = analyzer.analyze_form(
        url="https://docs.google.com/forms/d/e/1FAIpQLScpYLfkfwPvqAh8yHg4kJa8qr-pyLslT6-_nF03epraBHLA6A/viewform",
        description="Meeting Request and Scheduling Form"
    )
    
    print("\n📊 Form Analysis Result:")
    print(result)
