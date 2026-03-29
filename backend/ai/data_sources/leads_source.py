"""
Lead Data Source

Extracts lead data from the Lead model for AI indexing and retrieval
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from django.utils import timezone
from student.models import Lead
from ai.core.permissions import filter_data_by_permission
from .base import BaseDataSource


class LeadDataSource(BaseDataSource):
    """Data source for Lead model"""
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract lead data
        
        Args:
            user: Django User object
            filters: Optional filters (e.g., {'status': 'new', 'follow_up_type': 'pending'})
        
        Returns:
            List of serialized lead dictionaries
        """
        # Get queryset with permission filtering
        queryset = Lead.objects.all()
        queryset = filter_data_by_permission(user, queryset, 'lead', 'student')
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize leads
        return [self._serialize_lead(lead) for lead in queryset]
    
    def _serialize_lead(self, lead: Lead) -> Dict[str, Any]:
        """
        Serialize a Lead object to a dictionary
        
        Args:
            lead: Lead model instance
        
        Returns:
            Dictionary with lead data
        """
        return {
            'id': lead.id,
            'full_name': lead.full_name,
            'email': lead.email,
            'phone': lead.phone,
            'college_name': lead.college_name,
            'interested_course': lead.interested_course,
            'notes': lead.notes or '',
            'enquiry_date': self._serialize_date(lead.enquiry_date),
            'status': lead.status,
            'follow_up_type': lead.follow_up_type,
            'next_follow_up_date': self._serialize_date(lead.next_follow_up_date),
            'is_follow_up_overdue': lead.is_follow_up_overdue(),
            'is_follow_up_today': lead.is_follow_up_today(),
            'created_at': self._serialize_datetime(lead.created_at),
        }
    
    def get_leads_needing_followup(self, user: User) -> List[Dict[str, Any]]:
        """Get leads that need follow-up (pending or overdue)"""
        today = timezone.now().date()
        queryset = Lead.objects.filter(
            follow_up_type='pending',
            next_follow_up_date__lte=today
        )
        queryset = filter_data_by_permission(user, queryset, 'lead', 'student')
        return [self._serialize_lead(lead) for lead in queryset]
    
    def get_hot_leads(self, user: User) -> List[Dict[str, Any]]:
        """Get hot leads (overdue follow-ups or contacted recently)"""
        leads = self.get_data(user)
        # Filter for overdue or follow-up today
        hot_leads = [
            lead for lead in leads 
            if lead['is_follow_up_overdue'] or lead['is_follow_up_today']
        ]
        return hot_leads
