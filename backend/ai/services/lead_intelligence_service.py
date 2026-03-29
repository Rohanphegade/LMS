"""
Lead Intelligence Service

Provides lead prioritization and follow-up recommendations
"""
from typing import Dict, Any, List
from django.contrib.auth.models import User
from django.utils import timezone
from ai.data_sources import LeadDataSource
from ai.prompts import build_lead_intelligence_prompt
from .base import BaseAIService


class LeadIntelligenceService(BaseAIService):
    """
    AI Lead Intelligence Assistant
    
    Capabilities:
    - Lead prioritization (Hot / Warm / Cold)
    - Follow-up recommendations
    - Lead conversion insights
    - Lead summaries
    """
    
    def process(self, user: User, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process lead intelligence request
        
        Args:
            user: Django User object
            input_data: {
                'query_type': 'prioritize' | 'followup' | 'summary',
                'filters': optional filters (e.g., {'status': 'new'})
            }
        
        Returns:
            AI response with lead insights
        """
        query_type = input_data.get('query_type', 'prioritize')
        filters = input_data.get('filters', {})
        
        # Get lead data
        lead_source = LeadDataSource()
        
        # Retrieve and prioritize leads
        retrieved_data = self._retrieve_lead_data(user, lead_source, query_type, filters)
        
        # Build prompt
        prompt = build_lead_intelligence_prompt(query_type, retrieved_data)
        
        # Call LLM
        answer = self._call_llm(prompt)
        
        # Format response
        return self._format_response(
            query=f"Lead {query_type} analysis",
            answer=answer,
            sources=['leads'],
            metadata={
                'query_type': query_type,
                'total_leads': len(retrieved_data.get('leads', [])),
                'hot_leads_count': len(retrieved_data.get('hot_leads', [])),
                'followup_needed_count': len(retrieved_data.get('followup_needed', []))
            }
        )
    
    def _retrieve_lead_data(self, user: User, lead_source: LeadDataSource, 
                           query_type: str, filters: Dict[str, Any]) -> Dict[str, Any]:
        """Retrieve and organize lead data based on query type"""
        retrieved_data = {}
        
        if query_type == 'prioritize':
            # Get all leads and categorize them
            all_leads = lead_source.get_data(user, filters)
            
            # Categorize leads as Hot, Warm, Cold
            categorized = self._categorize_leads(all_leads)
            retrieved_data.update(categorized)
            retrieved_data['leads'] = all_leads[:30]  # Limit for LLM context
        
        elif query_type == 'followup':
            # Get leads needing follow-up
            retrieved_data['followup_needed'] = lead_source.get_leads_needing_followup(user)
            retrieved_data['hot_leads'] = lead_source.get_hot_leads(user)
        
        elif query_type == 'summary':
            # Get summary data
            all_leads = lead_source.get_data(user, filters)
            retrieved_data['leads'] = all_leads[:50]
            retrieved_data['total_count'] = len(all_leads)
            
            # Count by status
            status_counts = {}
            for lead in all_leads:
                status = lead.get('status', 'unknown')
                status_counts[status] = status_counts.get(status, 0) + 1
            retrieved_data['status_breakdown'] = status_counts
        
        else:
            # Default: get recent leads
            retrieved_data['leads'] = lead_source.get_data(user, filters)[:20]
        
        return retrieved_data
    
    def _categorize_leads(self, leads: List[Dict[str, Any]]) -> Dict[str, List[Dict[str, Any]]]:
        """
        Categorize leads as Hot, Warm, or Cold based on follow-up status
        
        Criteria:
        - Hot: Overdue follow-ups or follow-up today
        - Warm: Follow-up scheduled within next 7 days
        - Cold: No follow-up scheduled or follow-up far in future
        """
        hot_leads = []
        warm_leads = []
        cold_leads = []
        
        today = timezone.now().date()
        
        for lead in leads:
            if lead.get('is_follow_up_overdue') or lead.get('is_follow_up_today'):
                hot_leads.append(lead)
            elif lead.get('next_follow_up_date'):
                # Check if follow-up is within next 7 days
                try:
                    from datetime import datetime
                    followup_date = datetime.fromisoformat(lead['next_follow_up_date']).date()
                    days_until_followup = (followup_date - today).days
                    
                    if 0 < days_until_followup <= 7:
                        warm_leads.append(lead)
                    else:
                        cold_leads.append(lead)
                except:
                    cold_leads.append(lead)
            else:
                cold_leads.append(lead)
        
        return {
            'hot_leads': hot_leads,
            'warm_leads': warm_leads,
            'cold_leads': cold_leads
        }
