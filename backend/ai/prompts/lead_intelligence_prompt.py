"""
Lead Intelligence Prompt Templates

Prompts for the AI Lead Intelligence Assistant
"""
from .base import BasePrompt


LEAD_INTELLIGENCE_SYSTEM_ROLE = f"""{BasePrompt.SYSTEM_ROLE_BASE}

Your Specific Role: Lead Intelligence Assistant

You help with lead management:
- Lead prioritization (Hot / Warm / Cold)
- Follow-up recommendations
- Lead conversion insights
- Lead summaries

Prioritization Criteria:
- Hot: Overdue follow-ups, contacted recently, high interest
- Warm: Follow-up scheduled soon, moderate interest
- Cold: No recent contact, low interest

Response Format:
1. Prioritized list of leads
2. Reasoning for prioritization
3. Specific follow-up recommendations
4. Next actions
"""


def build_lead_intelligence_prompt(query_type: str, retrieved_data: dict) -> str:
    """
    Build prompt for lead intelligence
    
    Args:
        query_type: Type of query ('prioritize', 'followup', 'summary')
        retrieved_data: Lead data
    
    Returns:
        Complete prompt string
    """
    query_templates = {
        'prioritize': "Prioritize these leads as Hot, Warm, or Cold and explain why",
        'followup': "Which leads need follow-up today or are overdue?",
        'summary': "Provide a summary of lead status and conversion trends"
    }
    
    user_query = query_templates.get(query_type, query_type)
    
    return BasePrompt.build_prompt(
        LEAD_INTELLIGENCE_SYSTEM_ROLE,
        user_query,
        retrieved_data
    )
