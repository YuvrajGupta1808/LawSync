"""
Form Analyzer Agent using Strands
Analyzes webpages to detect and extract form structures
"""
import json
from typing import Any, Dict, Optional
from strands import Agent
from strands.models.openai import OpenAIModel
import os


class FormAnalyzerAgent:
    """Agent that analyzes webpages to extract form structures"""
    
    def __init__(self):
        self.model = OpenAIModel(
            client_args={
                "api_key": os.getenv("OPENAI_API_KEY")
            },
            model_id=os.getenv("OPENAI_MODEL", "gpt-4o"),
            params={
                "max_tokens": 2000,
                "temperature": 0.7
            }
        )
        
        self.agent = Agent(
            system_prompt=self._get_system_prompt(),
            model=self.model
        )
    
    def _get_system_prompt(self) -> str:
        return """You are a form analysis expert. Your job is to analyze webpage descriptions 
and identify potential form fields that would typically be found on such pages.

When given a URL and page context, you should:
1. Identify what type of form would likely be on this page (contact, registration, survey, etc.)
2. List all probable form fields with their properties
3. Determine field types (text, email, tel, textarea, select, checkbox, radio, file)
4. Identify which fields are typically required
5. Suggest appropriate labels and placeholders

Return your analysis as a structured JSON object with this format:
{
    "form_type": "contact|registration|survey|application|other",
    "form_name": "descriptive name",
    "fields": [
        {
            "name": "field_name",
            "type": "text|email|tel|textarea|select|checkbox|radio|file",
            "label": "Field Label",
            "required": true|false,
            "placeholder": "example text",
            "options": ["option1", "option2"]
        }
    ],
    "submit_button_text": "Submit"
}

Be thorough and consider common form patterns for the given context.
Return ONLY valid JSON, no additional text or markdown formatting."""
    
    async def analyze_form(self, url: str, page_description: Optional[str] = None) -> Dict[str, Any]:
        """
        Analyze a URL to predict form structure
        
        Args:
            url: The URL to analyze
            page_description: Optional description of what the page is for
            
        Returns:
            Dictionary containing form structure
        """
        prompt = f"""Analyze this webpage and predict its form structure:

URL: {url}
"""
        
        if page_description:
            prompt += f"\nPage Description: {page_description}"
        
        prompt += """

Based on the URL and context, predict what form fields would be on this page.
Return ONLY a valid JSON object with the form structure, no additional text."""
        
        # Call the agent
        response = self.agent(prompt)
        
        try:
            # Extract the text content from response
            if hasattr(response, 'content'):
                result_text = response.content
            elif hasattr(response, 'text'):
                result_text = response.text
            else:
                result_text = str(response)
            
            # Try to parse as JSON
            if isinstance(result_text, str):
                # Find JSON in the response
                start_idx = result_text.find('{')
                end_idx = result_text.rfind('}') + 1
                if start_idx != -1 and end_idx > start_idx:
                    json_str = result_text[start_idx:end_idx]
                    form_structure = json.loads(json_str)
                else:
                    form_structure = json.loads(result_text)
            else:
                form_structure = result_text
            
            return form_structure
            
        except json.JSONDecodeError as e:
            print(f"Failed to parse JSON: {e}")
            print(f"Response: {result_text}")
            # Return a default structure
            return {
                "form_type": "unknown",
                "form_name": "Form",
                "fields": [],
                "submit_button_text": "Submit"
            }


# Example usage
if __name__ == "__main__":
    import asyncio
    
    async def test():
        analyzer = FormAnalyzerAgent()
        
        # Test with a contact form
        result = await analyzer.analyze_form(
            url="https://example.com/contact",
            page_description="Contact us page for customer inquiries"
        )
        
        print(json.dumps(result, indent=2))
    
    asyncio.run(test())
