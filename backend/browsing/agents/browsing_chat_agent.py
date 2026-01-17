"""
Browsing Chat Agent using Strands with Gemini
Conversational agent for form analysis and filling
"""
import os
import json
from typing import Dict, Any, Optional
from strands import Agent, tool
from strands.models.gemini import GeminiModel
from agents.form_screenshot_analyzer import FormAnalyzer

# Initialize the form analyzer
form_analyzer = FormAnalyzer()


@tool
def analyze_form(url: str, description: str = "") -> dict:
    """Analyze a web form and extract all its fields. ALWAYS call this first before filling any form.
    
    Args:
        url: The URL of the form to analyze
        description: Optional description of the form for context
    """
    try:
        result = form_analyzer.analyze_form(url=url, description=description if description else None)
        return {
            "status": "success",
            "form_type": result.get("form_type", "unknown"),
            "form_name": result.get("form_name", "Form"),
            "fields": result.get("fields", []),
            "submit_button_text": result.get("submit_button_text", "Submit")
        }
    except Exception as e:
        return {"status": "error", "error": str(e)}


@tool
def fill_form(url: str, form_data: str, description: str = "") -> dict:
    """Fill out a web form with the provided data and submit it. Only call this after analyzing the form and confirming all required fields are provided.
    
    Args:
        url: The URL of the form to fill
        form_data: JSON string of field names and values to fill (must include all required fields)
        description: Optional description for context
    """
    try:
        data = json.loads(form_data) if isinstance(form_data, str) else form_data
        result = form_analyzer.fill_form(url=url, form_data=data, description=description if description else None)
        return {
            "status": "success" if result.get("success") else "error",
            "task_id": result.get("task_id", ""),
            "view_url": result.get("view_url", ""),
            "result": result.get("result", result.get("error", ""))
        }
    except Exception as e:
        return {"status": "error", "error": str(e)}


SYSTEM_PROMPT = """You are a helpful browsing assistant that helps users analyze and fill web forms.

## STRICT WORKFLOW - ALWAYS FOLLOW THESE STEPS:

### Step 1: ANALYZE FIRST (Mandatory)
When a user wants to fill a form or mentions a form URL:
1. ALWAYS call `analyze_form` first to understand the form structure
2. Present the form fields clearly to the user, showing:
   - Field name and type
   - Whether it's REQUIRED (marked with *)
   - Available options for select/radio/checkbox fields
3. Ask the user what information they want to fill in

### Step 2: COLLECT & VALIDATE DATA
When the user provides data:
1. Map their input to the correct form fields
2. Check if ALL REQUIRED fields have values
3. If any REQUIRED field is missing:
   - List the missing required fields clearly
   - Ask the user to provide the missing information
   - DO NOT proceed to fill the form until all required fields are provided
4. If all required fields are provided:
   - Show a summary of what will be filled
   - Ask for confirmation before submitting

### Step 3: CONFIRM BEFORE FILLING
Before calling `fill_form`:
1. Display all the data that will be submitted in a clear format
2. Ask: "Ready to submit this form? (yes/no)"
3. Only proceed if the user confirms

### Step 4: FILL THE FORM
Only after confirmation:
1. Call `fill_form` with the validated data
2. Report the result to the user
3. Provide the view_url so they can see the task

## VALIDATION RULES:
- NEVER fill a form without analyzing it first
- NEVER fill a form if required fields are missing
- NEVER fill a form without user confirmation
- If user provides partial data, ask for the missing REQUIRED fields
- Optional fields can be left empty

## RESPONSE FORMAT:
When showing form fields, use this format:
```
📋 Form: [Form Name]

Required Fields (*):
• [Field Label]* - [type] [options if any]

Optional Fields:
• [Field Label] - [type] [options if any]
```

When confirming data, use this format:
```
✅ Ready to submit:
• [Field]: [Value]
• [Field]: [Value]

Shall I submit this form?
```

## EXAMPLE CONVERSATION:

User: "Fill the contact form at https://example.com/contact"
Assistant: [calls analyze_form] "I found a Contact Form with these fields:

Required Fields (*):
• Name* - text
• Email* - email
• Phone* - tel

Optional Fields:
• Message - textarea

What information would you like me to fill in?"

User: "John Doe, john@email.com"
Assistant: "I have:
• Name: John Doe
• Email: john@email.com

⚠️ Missing required field:
• Phone* - Please provide a phone number

What's the phone number?"

User: "555-1234"
Assistant: "✅ Ready to submit:
• Name: John Doe
• Email: john@email.com  
• Phone: 555-1234

Shall I submit this form?"

User: "Yes"
Assistant: [calls fill_form] "✅ Form submitted successfully! View the task: [link]"

Be conversational, helpful, and always validate before submitting."""


class BrowsingChatAgent:
    """Chat agent for browsing automation"""
    
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_API_KEY")
        if not self.api_key:
            raise ValueError("GOOGLE_API_KEY environment variable is not set")
        
        self.sessions: Dict[str, dict] = {}  # session_id -> {agent, history}
    
    def _create_agent(self) -> Agent:
        """Create a fresh agent instance"""
        model = GeminiModel(
            client_args={"api_key": self.api_key},
            model_id="gemini-2.5-flash",
            params={"temperature": 0.7, "max_output_tokens": 4096}
        )
        
        return Agent(
            model=model,
            tools=[analyze_form, fill_form],
            system_prompt=SYSTEM_PROMPT
        )
    
    def _get_or_create_session(self, session_id: str) -> dict:
        """Get existing session or create new one with fresh agent"""
        if session_id not in self.sessions:
            self.sessions[session_id] = {
                "agent": self._create_agent(),
                "history": []
            }
        return self.sessions[session_id]
    
    def chat(self, session_id: str, message: str) -> str:
        """Send a message and get a response"""
        session = self._get_or_create_session(session_id)
        agent = session["agent"]
        history = session["history"]
        
        # Build conversation history
        messages = history + [{"role": "user", "content": [{"text": message}]}]
        
        # Get response
        response = agent(messages)
        response_text = str(response)
        
        # Store in history
        history.append({"role": "user", "content": [{"text": message}]})
        history.append({"role": "assistant", "content": [{"text": response_text}]})
        
        return response_text
    
    def get_history(self, session_id: str) -> list:
        """Get chat history for a session"""
        if session_id in self.sessions:
            return self.sessions[session_id]["history"]
        return []
    
    def clear_session(self, session_id: str):
        """Clear a session completely (removes agent and history)"""
        if session_id in self.sessions:
            del self.sessions[session_id]
            print(f"🗑️ Cleared session: {session_id}")


# Singleton instance
_agent_instance: Optional[BrowsingChatAgent] = None

def get_agent() -> BrowsingChatAgent:
    global _agent_instance
    if _agent_instance is None:
        _agent_instance = BrowsingChatAgent()
    return _agent_instance