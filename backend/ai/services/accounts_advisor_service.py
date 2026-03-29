"""
Accounts Advisor Service

Provides fee/payment insights and financial summaries
"""
from typing import Dict, Any
from django.contrib.auth.models import User
from ai.data_sources import AccountsDataSource, StudentDataSource
from ai.prompts import build_accounts_advisor_prompt
from .base import BaseAIService


class AccountsAdvisorService(BaseAIService):
    """
    AI Accounts & Fees Advisor
    
    Capabilities:
    - Pending fee identification
    - Payment status summaries
    - Fee collection trends
    - Course-wise fee analysis
    """
    
    def process(self, user: User, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process accounts/fees query
        
        Args:
            user: Django User object
            input_data: {
                'query_type': 'pending_fees' | 'summary' | 'course_analysis',
                'filters': optional filters (e.g., {'status': 'active'})
            }
        
        Returns:
            AI response with financial insights
        """
        query_type = input_data.get('query_type', 'pending_fees')
        filters = input_data.get('filters', {})
        
        # Get accounts data
        accounts_source = AccountsDataSource()
        
        # Retrieve financial data
        retrieved_data = self._retrieve_accounts_data(user, accounts_source, query_type, filters)
        
        # Build prompt
        prompt = build_accounts_advisor_prompt(query_type, retrieved_data)
        
        # Call LLM
        answer = self._call_llm(prompt)
        
        # Format response
        return self._format_response(
            query=f"Accounts {query_type} analysis",
            answer=answer,
            sources=['accounts', 'students'],
            metadata={
                'query_type': query_type,
                'total_pending_amount': retrieved_data.get('total_pending_amount', 0),
                'students_with_pending': retrieved_data.get('students_with_pending_count', 0)
            }
        )
    
    def _retrieve_accounts_data(self, user: User, accounts_source: AccountsDataSource, 
                                query_type: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        """Retrieve relevant financial data based on query type"""
        retrieved_data = {}
        
        if query_type == 'pending_fees':
            # Get pending fees summary
            pending_summary = accounts_source.get_pending_fees_summary(user)
            retrieved_data.update(pending_summary)
            retrieved_data['students_with_pending_count'] = pending_summary.get('total_students_with_pending', 0)
            retrieved_data['total_pending_amount'] = pending_summary.get('total_pending_amount', 0)
        
        elif query_type == 'course_analysis':
            # Get course-wise fee breakdown
            course_summary = accounts_source.get_fee_summary_by_course(user)
            retrieved_data['course_breakdown'] = course_summary
            
            # Calculate totals
            total_fees = sum(c['total_fees'] for c in course_summary)
            total_paid = sum(c['total_paid'] for c in course_summary)
            total_pending = sum(c['total_pending'] for c in course_summary)
            
            retrieved_data['totals'] = {
                'total_fees': total_fees,
                'total_paid': total_paid,
                'total_pending': total_pending,
                'collection_percentage': round((total_paid / total_fees * 100), 2) if total_fees > 0 else 0
            }
        
        elif query_type == 'summary':
            # Get overall summary
            all_fee_data = accounts_source.get_data(user, filters)
            pending_summary = accounts_source.get_pending_fees_summary(user)
            
            retrieved_data['all_students'] = all_fee_data[:50]  # Limit for LLM
            retrieved_data.update(pending_summary)
            
            # Calculate additional metrics
            total_students = len(all_fee_data)
            students_paid_full = len([s for s in all_fee_data if s['remaining_fees'] == 0])
            
            retrieved_data['metrics'] = {
                'total_students': total_students,
                'students_paid_full': students_paid_full,
                'students_with_pending': pending_summary.get('total_students_with_pending', 0),
                'full_payment_percentage': round((students_paid_full / total_students * 100), 2) if total_students > 0 else 0
            }
        
        else:
            # Default: get recent fee data
            retrieved_data['fee_data'] = accounts_source.get_data(user, filters)[:20]
        
        return retrieved_data
