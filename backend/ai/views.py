"""
AI Module Views

Django views for AI features frontend
"""
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
from ai.core.permissions import require_ai_permission
from ai.services import (
    AdminAssistantService,
    AttendanceInsightService,
    DocumentQAService,
    LeadIntelligenceService,
    AccountsAdvisorService
)
import json
from ai.core.registry import AIServiceRegistry  # Import AIServiceRegistry


@login_required
@require_ai_permission()
def ai_dashboard(request):
    """AI Dashboard - Main landing page for AI features"""
    context = {
        'page_title': 'AI Assistant',
        'services': [
            {
                'name': 'Admin Assistant',
                'description': 'Ask questions in natural language',
                'icon': 'bi-chat-dots',
                'url': 'ai:admin_assistant',
                'color': 'primary'
            },
            {
                'name': 'Attendance Insights',
                'description': 'Identify at-risk students',
                'icon': 'bi-calendar-check',
                'url': 'ai:attendance_insights',
                'color': 'success'
            },
            {
                'name': 'Document QA',
                'description': 'Check document status',
                'icon': 'bi-file-earmark-text',
                'url': 'ai:document_qa',
                'color': 'info'
            },
            {
                'name': 'Lead Intelligence',
                'description': 'Prioritize and manage leads',
                'icon': 'bi-people',
                'url': 'ai:lead_intelligence',
                'color': 'warning'
            },
            {
                'name': 'Accounts Advisor',
                'description': 'Fee and payment insights',
                'icon': 'bi-cash-coin',
                'url': 'ai:accounts_advisor',
                'color': 'danger'
            }
        ]
    }
    return render(request, 'ai/dashboard.html', context)


@login_required
@require_ai_permission('admin_assistant')
def admin_assistant(request):
    """Admin Assistant - Natural language query interface"""
    context = {
        'page_title': 'AI Admin Assistant',
        'service_name': 'admin_assistant'
    }
    return render(request, 'ai/admin_assistant.html', context)


@login_required
@require_ai_permission('admin_assistant')
@require_http_methods(["POST"])
def admin_assistant_query(request):
    """API endpoint for admin assistant queries"""
    try:
        data = json.loads(request.body)
        query = data.get('query', '')
        
        if not query:
            return JsonResponse({'error': 'No query provided'}, status=400)
        
        # Dynamically fetch the service based on the feature
        service = AIServiceRegistry.get('admin_assistant')
        if not service:
            return JsonResponse({'error': 'Invalid feature selected'}, status=400)

        response = service.process(request.user, {'query': query})
        
        return JsonResponse(response)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@require_ai_permission('attendance_insight')
def attendance_insights(request):
    """Attendance Insights - At-risk student analysis"""
    context = {
        'page_title': 'Attendance Insights',
        'service_name': 'attendance_insight'
    }
    return render(request, 'ai/attendance_insights.html', context)


@login_required
@require_ai_permission('attendance_insight')
@require_http_methods(["POST"])
def attendance_insights_query(request):
    """API endpoint for attendance insights"""
    try:
        data = json.loads(request.body)
        query_type = data.get('query_type', 'at_risk')
        threshold = float(data.get('threshold', 75.0))
        days = int(data.get('days', 30))
        
        service = AttendanceInsightService()
        response = service.process(request.user, {
            'query_type': query_type,
            'threshold': threshold,
            'days': days
        })
        
        return JsonResponse(response)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@require_ai_permission('document_qa')
def document_qa(request):
    """Document QA - Document status queries"""
    context = {
        'page_title': 'Document Q&A',
        'service_name': 'document_qa'
    }
    return render(request, 'ai/document_qa.html', context)


@login_required
@require_ai_permission('document_qa')
@require_http_methods(["POST"])
def document_qa_query(request):
    """API endpoint for document queries"""
    try:
        data = json.loads(request.body)
        query = data.get('query', '')
        student_id = data.get('student_id')
        
        if not query:
            return JsonResponse({'error': 'No query provided'}, status=400)
        
        service = DocumentQAService()
        response = service.process(request.user, {
            'query': query,
            'student_id': student_id
        })
        
        return JsonResponse(response)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@require_ai_permission('lead_intelligence')
def lead_intelligence(request):
    """Lead Intelligence - Lead prioritization"""
    context = {
        'page_title': 'Lead Intelligence',
        'service_name': 'lead_intelligence'
    }
    return render(request, 'ai/lead_intelligence.html', context)


@login_required
@require_ai_permission('lead_intelligence')
@require_http_methods(["POST"])
def lead_intelligence_query(request):
    """API endpoint for lead intelligence"""
    try:
        data = json.loads(request.body)
        query_type = data.get('query_type', 'prioritize')
        
        service = LeadIntelligenceService()
        response = service.process(request.user, {
            'query_type': query_type
        })
        
        return JsonResponse(response)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@login_required
@require_ai_permission('accounts_advisor')
def accounts_advisor(request):
    """Accounts Advisor - Fee insights"""
    context = {
        'page_title': 'Accounts Advisor',
        'service_name': 'accounts_advisor'
    }
    return render(request, 'ai/accounts_advisor.html', context)


@login_required
@require_ai_permission('accounts_advisor')
@require_http_methods(["POST"])
def accounts_advisor_query(request):
    """API endpoint for accounts advisor"""
    try:
        data = json.loads(request.body)
        query_type = data.get('query_type', 'pending_fees')
        
        service = AccountsAdvisorService()
        response = service.process(request.user, {
            'query_type': query_type
        })
        
        return JsonResponse(response)
    
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)

@login_required
@require_http_methods(["POST"])
def feature_query(request):
    """API endpoint for dynamic feature queries"""
    try:
        data = json.loads(request.body)
        query = data.get('query', '')
        feature = data.get('feature', '')

        if not query or not feature:
            return JsonResponse(
                {'error': 'Query or feature not provided'},
                status=400
            )

        # Dynamically fetch the service based on the feature
        service = AIServiceRegistry.get(feature)
        if not service:
            return JsonResponse(
                {'error': 'Invalid feature selected'},
                status=400
            )

        response = service.process(request.user, {'query': query})
        return JsonResponse(response)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
