"""AI Prompts Module"""
from .base import BasePrompt
from .admin_assistant_prompt import build_admin_query_prompt, ADMIN_ASSISTANT_SYSTEM_ROLE
from .attendance_insight_prompt import build_attendance_insight_prompt, ATTENDANCE_INSIGHT_SYSTEM_ROLE
from .document_qa_prompt import build_document_qa_prompt, DOCUMENT_QA_SYSTEM_ROLE
from .lead_intelligence_prompt import build_lead_intelligence_prompt, LEAD_INTELLIGENCE_SYSTEM_ROLE
from .accounts_advisor_prompt import build_accounts_advisor_prompt, ACCOUNTS_ADVISOR_SYSTEM_ROLE

__all__ = [
    'BasePrompt',
    'build_admin_query_prompt',
    'build_attendance_insight_prompt',
    'build_document_qa_prompt',
    'build_lead_intelligence_prompt',
    'build_accounts_advisor_prompt',
    'ADMIN_ASSISTANT_SYSTEM_ROLE',
    'ATTENDANCE_INSIGHT_SYSTEM_ROLE',
    'DOCUMENT_QA_SYSTEM_ROLE',
    'LEAD_INTELLIGENCE_SYSTEM_ROLE',
    'ACCOUNTS_ADVISOR_SYSTEM_ROLE',
]
