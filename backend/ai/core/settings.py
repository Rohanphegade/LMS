"""
AI Core Settings and Configuration

This module centralizes all AI-related configuration including:
- LLM provider settings (OpenAI, Google Gemini, Groq)
- Index storage paths
- Caching configuration
- Model parameters
"""
import os
from pathlib import Path
from django.conf import settings

# Base directory for AI module
AI_BASE_DIR = Path(__file__).resolve().parent.parent

# Index storage directory
AI_INDEX_STORAGE_PATH = getattr(
    settings, 
    'AI_INDEX_STORAGE_PATH', 
    AI_BASE_DIR / 'ai_indexes'
)

# Create index storage directory if it doesn't exist
AI_INDEX_STORAGE_PATH.mkdir(exist_ok=True)

# LLM Provider Configuration
AI_CONFIG = {
    # Primary LLM provider: 'openai', 'google', or 'groq'
    'llm_provider': os.getenv('AI_LLM_PROVIDER', 'groq'),
    
    # OpenAI Configuration
    'openai': {
        'api_key': os.getenv('OPENAI_API_KEY', ''),
        'model': os.getenv('OPENAI_MODEL', 'gpt-4'),
        'temperature': float(os.getenv('OPENAI_TEMPERATURE', '0.7')),
        'max_tokens': int(os.getenv('OPENAI_MAX_TOKENS', '1000')),
    },
    
    # Google Gemini Configuration
    'google': {
        'api_key': os.getenv('GOOGLE_API_KEY', ''),
        'model': os.getenv('GOOGLE_MODEL', 'gemini-pro'),
        'temperature': float(os.getenv('GOOGLE_TEMPERATURE', '0.7')),
        'max_tokens': int(os.getenv('GOOGLE_MAX_TOKENS', '1000')),
    },
    
    # Groq Configuration
    'groq': {
        'api_key': os.getenv('GROQ_API_KEY', ''),
        'model': os.getenv('GROQ_MODEL', 'llama-3.3-70b-versatile'),
        'temperature': float(os.getenv('GROQ_TEMPERATURE', '0.7')),
        'max_tokens': int(os.getenv('GROQ_MAX_TOKENS', '1000')),
    },
    
    # Index Configuration
    'index_storage_path': AI_INDEX_STORAGE_PATH,
    'chunk_size': int(os.getenv('AI_CHUNK_SIZE', '512')),
    'chunk_overlap': int(os.getenv('AI_CHUNK_OVERLAP', '50')),
    
    # Retrieval Configuration
    'similarity_top_k': int(os.getenv('AI_SIMILARITY_TOP_K', '10')),
    
    # Cache Configuration
    'cache_enabled': os.getenv('AI_CACHE_ENABLED', 'True').lower() == 'true',
    'cache_ttl': int(os.getenv('AI_CACHE_TTL', '3600')),  # 1 hour
    
    # Embedding Configuration
    'embedding_model': os.getenv('AI_EMBEDDING_MODEL', 'text-embedding-ada-002'),
}


def get_llm_config():
    """Get the active LLM provider configuration"""
    provider = AI_CONFIG['llm_provider']
    if provider not in ['openai', 'google', 'groq']:
        raise ValueError(f"Invalid LLM provider: {provider}. Must be 'openai', 'google', or 'groq'")
    
    config = AI_CONFIG[provider]
    if not config['api_key']:
        raise ValueError(f"API key not set for {provider}. Please set {provider.upper()}_API_KEY environment variable")
    
    return {
        'provider': provider,
        **config
    }


def get_index_path(index_name):
    """Get the full path for a specific index"""
    return AI_INDEX_STORAGE_PATH / f"{index_name}.index"
