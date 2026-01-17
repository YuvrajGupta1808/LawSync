"""Configuration management for Scout Agent."""
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    """Application configuration."""
    
    # Yutori API
    YUTORI_API_KEY = os.getenv("YUTORI_API_KEY", "")
    YUTORI_API_BASE_URL = os.getenv("YUTORI_API_BASE_URL", "https://api.yutori.com")
    
    # Model Configuration
    MODEL_PROVIDER = os.getenv("MODEL_PROVIDER", "gemini")
    MODEL_NAME = os.getenv("MODEL_NAME", "gemini-2.0-flash-exp")
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", os.getenv("GOOGLE_API_KEY", ""))
    
    # Server
    HOST = os.getenv("HOST", "0.0.0.0")
    PORT = int(os.getenv("PORT", "8000"))
    
    @classmethod
    def validate(cls):
        """Validate required configuration."""
        if not cls.YUTORI_API_KEY:
            raise ValueError("YUTORI_API_KEY is required")
        if cls.MODEL_PROVIDER == "gemini" and not cls.GEMINI_API_KEY:
            raise ValueError("GEMINI_API_KEY or GOOGLE_API_KEY is required for Gemini provider")

config = Config()
