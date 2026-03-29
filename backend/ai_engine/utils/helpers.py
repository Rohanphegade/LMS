"""
AI Engine Utility Functions

Helper functions for safe data access and common operations.
"""

from django.utils import timezone


def safe_get_date_difference(date1, date2=None):
    """
    Safely calculate the difference in days between two dates.
    
    Args:
        date1: First date (datetime.date or None)
        date2: Second date (defaults to today if None)
        
    Returns:
        int: Number of days difference, or 0 if date1 is None
    """
    if date1 is None:
        return 0
    
    if date2 is None:
        date2 = timezone.now().date()
    
    try:
        return (date2 - date1).days
    except (TypeError, AttributeError):
        return 0


def safe_string_length(text):
    """
    Safely get the length of a string, handling None values.
    
    Args:
        text: String or None
        
    Returns:
        int: Length of trimmed string, or 0 if None
    """
    if text is None:
        return 0
    
    return len(str(text).strip())


def normalize_course_name(course_name):
    """
    Normalize course name for comparison.
    
    Args:
        course_name: Course name string or None
        
    Returns:
        str: Lowercase, trimmed course name, or empty string if None
    """
    if course_name is None:
        return ''
    
    return str(course_name).lower().strip()
