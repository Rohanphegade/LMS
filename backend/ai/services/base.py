"""
Base AI Service

Abstract base class for all AI services with LLM integration
"""
from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from django.contrib.auth.models import User
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)


class BaseAIService(ABC):
    """
    Abstract base class for AI services
    
    All services must:
    - Orchestrate data retrieval
    - Build prompts
    - Call LLM
    - Format responses
    - Handle errors gracefully
    """
    
    def __init__(self):
        """Initialize service"""
        from ai.core.settings import get_llm_config
        self.llm_config = get_llm_config()
        self.provider = self.llm_config['provider']
    
    @abstractmethod
    def process(self, user: User, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Main entry point for AI feature
        
        Args:
            user: Django User object
            input_data: Input parameters for the service
        
        Returns:
            Dictionary with AI response
        """
        pass
    
    def _call_llm(self, prompt: str) -> str:
        """
        Call LLM with error handling
        
        Args:
            prompt: Complete prompt string
        
        Returns:
            LLM response text
        """
        try:
            if self.provider == 'openai':
                return self._call_openai(prompt)
            elif self.provider == 'google':
                return self._call_google(prompt)
            elif self.provider == 'groq':
                return self._call_groq(prompt)
            else:
                raise ValueError(f"Unsupported LLM provider: {self.provider}")
        except Exception as e:
            logger.error(f"LLM call failed: {str(e)}")
            return f"Error: Unable to generate AI response. {str(e)}"
    
    def _call_openai(self, prompt: str) -> str:
        """Call OpenAI API"""
        try:
            from openai import OpenAI
            
            client = OpenAI(api_key=self.llm_config['api_key'])
            
            response = client.chat.completions.create(
                model=self.llm_config['model'],
                messages=[
                    {"role": "user", "content": prompt}
                ],
                temperature=self.llm_config['temperature'],
                max_tokens=self.llm_config['max_tokens']
            )
            
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"OpenAI API error: {str(e)}")
            raise
    
    def _call_google(self, prompt: str) -> str:
        """Call Google Gemini API"""
        try:
            import google.generativeai as genai
            
            genai.configure(api_key=self.llm_config['api_key'])
            model = genai.GenerativeModel(self.llm_config['model'])
            
            response = model.generate_content(
                prompt,
                generation_config={
                    'temperature': self.llm_config['temperature'],
                    'max_output_tokens': self.llm_config['max_tokens'],
                }
            )
            
            return response.text
        except Exception as e:
            logger.error(f"Google Gemini API error: {str(e)}")
            raise
    
    def _call_groq(self, prompt: str) -> str:
        """Call Groq API"""
        try:
            from groq import Groq
            
            client = Groq(api_key=self.llm_config['api_key'])
            
            response = client.chat.completions.create(
                model=self.llm_config['model'],
                messages=[
                    {"role": "user", "content": prompt}
                ],
                temperature=self.llm_config['temperature'],
                max_tokens=self.llm_config['max_tokens']
            )
            
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Groq API error: {str(e)}")
            raise
    
    def _format_response(self, query: str, answer: str, sources: list, metadata: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Format service response
        
        Args:
            query: Original user query
            answer: LLM response
            sources: List of data sources used
            metadata: Optional additional metadata
        
        Returns:
            Structured response dictionary
        """
        response = {
            'query': query,
            'answer': answer,
            'sources': sources,
            'timestamp': timezone.now().isoformat(),
            'provider': self.provider,
        }
        
        if metadata:
            response['metadata'] = metadata
        
        return response
