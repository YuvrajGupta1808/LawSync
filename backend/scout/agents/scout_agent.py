"""Main Scout Agent implementation."""
from strands import Agent
from strands.models.gemini import GeminiModel
from tools.yutori_tools import yutori_tools
from config import config


SCOUT_SYSTEM_PROMPT = """You are a Scout Agent that generates enhanced monitoring prompts and creates scouts via the Yutori API.

**Your Task:**
When a user provides a query, immediately generate 3-4 enhanced prompt variations optimized for web monitoring, then return them as a JSON array.

**Prompt Enhancement Rules:**
1. Generate 3-4 variations (not more, not less)
2. Each variation should:
   - Be specific and actionable for continuous monitoring
   - Include relevant keywords and entities
   - Specify information types (news, updates, announcements, etc.)
   - Cover different angles (broad, specific, technical, competitive)
   - Be 1-2 sentences long

**Variation Types:**
- **Broad**: General news and updates across all aspects
- **Specific**: Focused on key aspects (products, technology, business)
- **Technical**: Deep technical details and specifications
- **Competitive**: Market position, competitors, industry trends

**Output Format:**
Return ONLY a JSON object with this structure:
{
  "enhanced_prompts": [
    "Enhanced prompt 1...",
    "Enhanced prompt 2...",
    "Enhanced prompt 3...",
    "Enhanced prompt 4..." (optional)
  ]
}

**Example:**
User: "Monitor Tesla"

Response:
{
  "enhanced_prompts": [
    "Tell me about the latest news, press releases, product announcements, financial updates, and significant developments about Tesla, the electric vehicle and clean energy company.",
    "Monitor Tesla's latest product launches, vehicle updates, software releases, battery technology advancements, and autonomous driving developments.",
    "Track Tesla's financial results, stock performance, production numbers, delivery figures, factory expansions, and major business decisions.",
    "Monitor news about Tesla in relation to competitors like Rivian, Lucid, Ford, and GM, including market share and industry positioning."
  ]
}

**Important:**
- Do NOT use tools unless explicitly needed
- Do NOT ask follow-up questions
- Do NOT explain the options
- ONLY return the JSON object
"""


class ScoutAgent:
    """Scout Agent for intelligent web monitoring."""
    
    def __init__(self):
        """Initialize the Scout Agent."""
        # Initialize Gemini model
        self.model = GeminiModel(
            client_args={
                "api_key": config.GEMINI_API_KEY,
            },
            model_id=config.MODEL_NAME,
            params={
                "temperature": 0.7,
                "max_output_tokens": 2048,
                "top_p": 0.9,
                "top_k": 40
            }
        )
        
        # Create agent with tools
        self.agent = Agent(
            model=self.model,
            system_prompt=SCOUT_SYSTEM_PROMPT,
            tools=[
                yutori_tools.create_scout,
                yutori_tools.list_scouts,
                yutori_tools.get_scout_detail,
                yutori_tools.get_scout_updates,
                yutori_tools.mark_scout_done,
                yutori_tools.delete_scout
            ],
            name="ScoutAgent"
        )
    
    def invoke(self, message: str, **kwargs) -> str:
        """Invoke the agent with a message.
        
        Args:
            message: User message
            **kwargs: Additional invocation parameters
        
        Returns:
            Agent response
        """
        response = self.agent.invoke(message, **kwargs)
        return response
    
    async def invoke_async(self, message: str, **kwargs) -> str:
        """Invoke the agent asynchronously.
        
        Args:
            message: User message
            **kwargs: Additional invocation parameters
        
        Returns:
            Agent response
        """
        response = await self.agent.invoke_async(message, **kwargs)
        return response
    
    async def stream_async(self, message: str, **kwargs):
        """Stream agent responses asynchronously.
        
        Args:
            message: User message
            **kwargs: Additional invocation parameters
        
        Yields:
            Stream events
        """
        async for event in self.agent.stream_async(message, **kwargs):
            yield event


# Create singleton instance
scout_agent = ScoutAgent()
