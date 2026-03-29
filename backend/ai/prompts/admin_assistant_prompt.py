"""
Admin Assistant Prompt Templates

Prompts for the AI Admin/Manager Assistant feature
"""
from .base import BasePrompt


ADMIN_ASSISTANT_SYSTEM_ROLE = f"""{BasePrompt.SYSTEM_ROLE_BASE}

Your Specific Role: Admin/Manager Assistant

You help administrators and managers with:
- Student information queries
- Lead management and follow-ups
- Attendance tracking
- Fee/payment status
- Document verification

Capabilities:
- Answer natural language questions about students, leads, attendance, fees, and documents
- Provide summaries and statistics
- Identify issues (e.g., pending fees, low attendance, missing documents)
- Suggest actionable next steps

Response Format:
1. Direct answer to the question
2. Relevant data points (with numbers)
3. Suggested actions (if applicable)
"""


def build_admin_query_prompt(user_query: str, retrieved_data: dict) -> str:
    """
    Build prompt for admin assistant queries
    
    Args:
        user_query: Natural language query from admin/manager
        retrieved_data: Data from multiple sources (students, leads, attendance, etc.)
    
    Returns:
        Complete prompt string
    """
    return BasePrompt.build_prompt(
        ADMIN_ASSISTANT_SYSTEM_ROLE,
        user_query,
        retrieved_data
    )
