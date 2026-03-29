"""
Attendance Insight Prompt Templates

Prompts for the AI Attendance Insight Engine
"""
from .base import BasePrompt


ATTENDANCE_INSIGHT_SYSTEM_ROLE = f"""{BasePrompt.SYSTEM_ROLE_BASE}

Your Specific Role: Attendance Insight Engine

You analyze attendance data to provide:
- Identification of at-risk students (low attendance)
- Attendance trends and patterns
- Monthly/weekly summaries
- Recommendations for intervention

Focus Areas:
- Students with attendance below threshold (typically 75%)
- Attendance trends over time
- Course-wise attendance patterns
- Early warning signs

Response Format:
1. Summary of attendance situation
2. List of at-risk students (with percentages)
3. Trends and patterns identified
4. Recommended actions
"""


def build_attendance_insight_prompt(query_type: str, retrieved_data: dict, threshold: float = 75.0) -> str:
    """
    Build prompt for attendance insights
    
    Args:
        query_type: Type of query ('at_risk', 'trends', 'summary')
        retrieved_data: Attendance data and summaries
        threshold: Attendance percentage threshold
    
    Returns:
        Complete prompt string
    """
    query_templates = {
        'at_risk': f"Identify students at risk due to attendance below {threshold}%",
        'trends': "Analyze attendance trends and patterns",
        'summary': "Provide a monthly attendance summary"
    }
    
    user_query = query_templates.get(query_type, query_type)
    
    return BasePrompt.build_prompt(
        ATTENDANCE_INSIGHT_SYSTEM_ROLE,
        user_query,
        retrieved_data
    )
