"""
AI Module URL Configuration
"""
from django.urls import path
from . import views

app_name = 'ai'

urlpatterns = [
    # Dashboard
    path('', views.ai_dashboard, name='dashboard'),
    
    # Admin Assistant
    path('admin-assistant/', views.admin_assistant, name='admin_assistant'),
    path('api/admin-assistant/', views.admin_assistant_query,
         name='admin_assistant_api'),
    
    # Attendance Insights
    path('attendance-insights/', views.attendance_insights,
         name='attendance_insights'),
    path('api/attendance-insights/', views.attendance_insights_query,
         name='attendance_insights_api'),
    
    # Document QA
    path('document-qa/', views.document_qa, name='document_qa'),
    path('api/document-qa/', views.document_qa_query, name='document_qa_api'),
    
    # Lead Intelligence
    path('lead-intelligence/', views.lead_intelligence,
         name='lead_intelligence'),
    path('api/lead-intelligence/', views.lead_intelligence_query,
         name='lead_intelligence_api'),
    
    # Accounts Advisor
    path('accounts-advisor/', views.accounts_advisor, name='accounts_advisor'),
    path('api/accounts-advisor/', views.accounts_advisor_query,
         name='accounts_advisor_api'),
    path('api/feature-query/', views.feature_query, name='feature_query'),
]
