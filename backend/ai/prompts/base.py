"""
Base Prompt Templates

Common prompt utilities and base templates for all AI features
"""


class BasePrompt:
    """Base class for prompt templates"""
    
    SYSTEM_ROLE_BASE = """
You are an AI assistant for a Student Management Portal.

Core Principles:
- Answer questions based ONLY on the retrieved data provided
- Never make up information or hallucinate
- Use conservative language (e.g., "Based on the data..." instead of "I'm certain...")
- If data is insufficient, clearly state what information is missing
- Provide actionable insights when possible

Output Guidelines:
- Be concise and clear
- Include relevant data points (numbers, names, dates)
- Format responses in a structured way
- Suggest next actions when appropriate
"""
    
    @staticmethod
    def format_data_context(data: dict) -> str:
        """Format retrieved data for prompt injection"""
        import json
        return json.dumps(data, indent=2, default=str)
    
    @staticmethod
    def build_prompt(system_role: str, user_query: str, retrieved_data: dict) -> str:
        """
        Build a complete prompt with system role, query, and data
        
        Args:
            system_role: System role description
            user_query: User's question
            retrieved_data: Data retrieved from indexes
        
        Returns:
            Complete prompt string
        """
        data_context = BasePrompt.format_data_context(retrieved_data)
        
        return f"""{system_role}

User Query: {user_query}

Retrieved Data:
{data_context}

Please answer the user's query based on the retrieved data above. If the data is insufficient, clearly state what information is missing."""
