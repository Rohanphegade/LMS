"""AI Services Module"""
from .base import BaseAIService
from .admin_assistant_service import AdminAssistantService
from .attendance_insight_service import AttendanceInsightService
from .document_qa_service import DocumentQAService
from .lead_intelligence_service import LeadIntelligenceService
from .accounts_advisor_service import AccountsAdvisorService

# Register services
from ai.core.registry import AIServiceRegistry

AIServiceRegistry.register('admin_assistant', AdminAssistantService)
AIServiceRegistry.register('attendance_insight', AttendanceInsightService)
AIServiceRegistry.register('document_qa', DocumentQAService)
AIServiceRegistry.register('lead_intelligence', LeadIntelligenceService)
AIServiceRegistry.register('accounts_advisor', AccountsAdvisorService)

__all__ = [
    'BaseAIService',
    'AdminAssistantService',
    'AttendanceInsightService',
    'DocumentQAService',
    'LeadIntelligenceService',
    'AccountsAdvisorService',
]
