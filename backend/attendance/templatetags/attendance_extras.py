from django import template
from datetime import date

register = template.Library()


@register.simple_tag
def make_date(year, month, day):
    """
    Create a date object from year, month, day integers.
    Used in templates to create date objects for comparison.
    
    Usage: {% make_date year month day as full_date %}
    """
    try:
        return date(year, month, day)
    except (ValueError, TypeError):
        return None


@register.filter
def get_item(dictionary, key):
    """
    Get item from dictionary using key.
    Used to access attendance_dict with date keys.
    
    Usage: {{ attendance_dict|get_item:full_date }}
    """
    if dictionary is None:
        return None
    return dictionary.get(key)
