"""
Admin Assistant Service

Natural language query service for admins and managers
"""
from typing import Dict, Any
from django.contrib.auth.models import User
from ai.data_sources import (
    StudentDataSource,
    LeadDataSource,
    AttendanceDataSource,
    AccountsDataSource,
    DocumentsDataSource
)
from ai.prompts import build_admin_query_prompt
from .base import BaseAIService


class AdminAssistantService(BaseAIService):
    """
    AI Admin/Manager Assistant
    
    Handles natural language queries about:
    - Students
    - Leads
    - Attendance
    - Fees/Payments
    - Documents
    """
    
    def process(self, user: User, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process admin query
        
        Args:
            user: Django User object
            input_data: {'query': 'natural language question'}
        
        Returns:
            AI response with answer and sources
        """
        query = input_data.get('query', '')
        
        if not query:
            return {
                'error': 'No query provided',
                'query': '',
                'answer': '',
                'sources': []
            }
        
        # Identify relevant data sources based on query keywords
        sources_to_query = self._identify_relevant_sources(query)
        
        # Retrieve data from identified sources
        retrieved_data = self._retrieve_data(user, sources_to_query, query)
        
        # Build prompt
        prompt = build_admin_query_prompt(query, retrieved_data)
        
        # Call LLM
        answer = self._call_llm(prompt)
        
        # Format response
        return self._format_response(
            query=query,
            answer=answer,
            sources=list(sources_to_query.keys()),
            metadata={'data_summary': self._summarize_data(retrieved_data)}
        )
    
    def _identify_relevant_sources(self, query: str) -> Dict[str, Any]:
        """
        Identify which data sources to query based on keywords
        
        Args:
            query: User query string
        
        Returns:
            Dictionary of data sources to query
        """
        query_lower = query.lower()
        sources = {}
        
        # Student-related keywords
        if any(kw in query_lower for kw in ['student', 'enrollment', 'course', 'active', 'completed']):
            sources['students'] = StudentDataSource()
        
        # Lead-related keywords
        if any(kw in query_lower for kw in ['lead', 'follow', 'prospect', 'enquiry', 'conversion']):
            sources['leads'] = LeadDataSource()
        
        # Attendance-related keywords
        if any(kw in query_lower for kw in ['attendance', 'absent', 'present', 'low attendance']):
            sources['attendance'] = AttendanceDataSource()
        
        # Fee-related keywords
        if any(kw in query_lower for kw in ['fee', 'payment', 'pending', 'paid', 'amount', 'rupee', 'rs']):
            sources['accounts'] = AccountsDataSource()
        
        # Document-related keywords
        if any(kw in query_lower for kw in ['document', 'certificate', 'upload', 'missing', 'file']):
            sources['documents'] = DocumentsDataSource()
        
        # If no specific keywords, query all sources (broad query)
        if not sources:
            sources = {
                'students': StudentDataSource(),
                'leads': LeadDataSource(),
                'attendance': AttendanceDataSource(),
                'accounts': AccountsDataSource(),
                'documents': DocumentsDataSource(),
            }
        
        return sources
    
    def _retrieve_data(self, user: User, sources: Dict[str, Any], query: str) -> Dict[str, Any]:
        """
        Retrieve data from identified sources
        
        Args:
            user: Django User object
            sources: Dictionary of data sources
            query: User query (for context-specific retrieval)
        
        Returns:
            Dictionary with retrieved data from each source
        """
        retrieved_data = {}
        
        for source_name, source_instance in sources.items():
            try:
                if source_name == 'students':
                    # Check for specific student queries
                    if 'pending fee' in query.lower():
                        retrieved_data[source_name] = source_instance.get_students_with_pending_fees(user)
                    elif 'active' in query.lower():
                        retrieved_data[source_name] = source_instance.get_active_students(user)
                    else:
                        retrieved_data[source_name] = source_instance.get_data(user)[:20]  # Limit to 20
                
                elif source_name == 'leads':
                    if 'follow' in query.lower():
                        retrieved_data[source_name] = source_instance.get_leads_needing_followup(user)
                    elif 'hot' in query.lower():
                        retrieved_data[source_name] = source_instance.get_hot_leads(user)
                    else:
                        retrieved_data[source_name] = source_instance.get_data(user)[:20]
                
                elif source_name == 'attendance':
                    if 'low' in query.lower() or 'risk' in query.lower():
                        retrieved_data[source_name] = source_instance.get_low_attendance_students(user)
                    else:
                        retrieved_data[source_name] = source_instance.get_data(user)[:50]
                
                elif source_name == 'accounts':
                    if 'pending' in query.lower():
                        retrieved_data[source_name] = source_instance.get_pending_fees_summary(user)
                    elif 'course' in query.lower():
                        retrieved_data[source_name] = source_instance.get_fee_summary_by_course(user)
                    else:
                        retrieved_data[source_name] = source_instance.get_data(user)[:20]
                
                elif source_name == 'documents':
                    if 'missing' in query.lower():
                        retrieved_data[source_name] = source_instance.get_students_with_missing_documents(user)
                    else:
                        retrieved_data[source_name] = source_instance.get_data(user)[:20]
            
            except Exception as e:
                retrieved_data[source_name] = {'error': str(e)}
        
        return retrieved_data
    
    def _summarize_data(self, retrieved_data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate summary of retrieved data"""
        summary = {}
        
        for source_name, data in retrieved_data.items():
            if isinstance(data, list):
                summary[source_name] = f"{len(data)} records"
            elif isinstance(data, dict) and 'error' not in data:
                summary[source_name] = "summary data"
            else:
                summary[source_name] = "error"
        
        return summary
