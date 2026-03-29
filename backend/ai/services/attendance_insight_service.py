"""
Attendance Insight Service

Provides attendance analysis and at-risk student identification
"""
from typing import Dict, Any
from django.contrib.auth.models import User
from ai.data_sources import AttendanceDataSource, StudentDataSource
from ai.prompts import build_attendance_insight_prompt
from .base import BaseAIService


class AttendanceInsightService(BaseAIService):
    """
    AI Attendance Insight Engine
    
    Capabilities:
    - Identify at-risk students (low attendance)
    - Attendance trends
    - Monthly summaries
    """
    
    def process(self, user: User, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process attendance insight request
        
        Args:
            user: Django User object
            input_data: {
                'query_type': 'at_risk' | 'trends' | 'summary',
                'threshold': 75.0 (optional, for at_risk queries),
                'days': 30 (optional, lookback period)
            }
        
        Returns:
            AI response with insights
        """
        query_type = input_data.get('query_type', 'at_risk')
        threshold = input_data.get('threshold', 75.0)
        days = input_data.get('days', 30)
        
        # Get attendance data
        attendance_source = AttendanceDataSource()
        
        if query_type == 'at_risk':
            retrieved_data = {
                'at_risk_students': attendance_source.get_low_attendance_students(user, threshold, days),
                'threshold': threshold,
                'period_days': days
            }
        else:
            # For other query types, get general attendance data
            retrieved_data = {
                'attendance_records': attendance_source.get_data(user)[:100],
                'period_days': days
            }
        
        # Build prompt
        prompt = build_attendance_insight_prompt(query_type, retrieved_data, threshold)
        
        # Call LLM
        answer = self._call_llm(prompt)
        
        # Format response
        return self._format_response(
            query=f"Attendance {query_type} analysis",
            answer=answer,
            sources=['attendance', 'students'],
            metadata={
                'query_type': query_type,
                'threshold': threshold,
                'days': days,
                'at_risk_count': len(retrieved_data.get('at_risk_students', []))
            }
        )
