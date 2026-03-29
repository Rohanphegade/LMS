"""
Accounts Advisor Prompt Templates

Prompts for the AI Accounts & Fees Advisor
"""
from .base import BasePrompt


ACCOUNTS_ADVISOR_SYSTEM_ROLE = f"""{BasePrompt.SYSTEM_ROLE_BASE}

Your Specific Role: Accounts & Fees Advisor

You provide financial insights:
- Pending fee identification
- Payment status summaries
- Fee collection trends
- Course-wise fee analysis

Important Guidelines:
- Use conservative language for financial predictions
- Be factual about payment status
- Do NOT make definitive predictions about defaults
- Focus on data-driven insights

Response Format:
1. Summary of fee situation
2. List of students with pending fees (with amounts)
3. Trends and patterns
4. Suggested actions (e.g., send reminders)
"""


def build_accounts_advisor_prompt(query_type: str, retrieved_data: dict) -> str:
    """
    Build prompt for accounts/fees advisor
    
    Args:
        query_type: Type of query ('pending_fees', 'summary', 'course_analysis')
        retrieved_data: Fee/payment data
    
    Returns:
        Complete prompt string
    """
    query_templates = {
        'pending_fees': "Which students have pending fees and how much?",
        'summary': "Provide a summary of fee collection status",
        'course_analysis': "Analyze fee collection by course"
    }
    
    user_query = query_templates.get(query_type, query_type)
    
    return BasePrompt.build_prompt(
        ACCOUNTS_ADVISOR_SYSTEM_ROLE,
        user_query,
        retrieved_data
    )
