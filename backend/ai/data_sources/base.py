"""
Base Data Source

Abstract base class for all data sources that extract data from Django models
"""
from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User


class BaseDataSource(ABC):
    """
    Abstract base class for data sources
    
    All data sources must:
    - Extract data from Django models
    - Respect user permissions
    - Return structured, serializable data
    - Be read-only (no mutations)
    """
    
    @abstractmethod
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract data from Django models
        
        Args:
            user: Django User object (for permission filtering)
            filters: Optional filters to apply (e.g., {'course': 'CS', 'status': 'active'})
        
        Returns:
            List of dictionaries containing serialized data
        """
        pass
    
    def _serialize_date(self, date_obj):
        """Helper to serialize date objects"""
        if date_obj is None:
            return None
        return date_obj.isoformat()
    
    def _serialize_datetime(self, datetime_obj):
        """Helper to serialize datetime objects"""
        if datetime_obj is None:
            return None
        return datetime_obj.isoformat()
    
    def _apply_filters(self, queryset, filters):
        """
        Apply filters to a queryset
        
        Args:
            queryset: Django QuerySet
            filters: Dictionary of filters
        
        Returns:
            Filtered QuerySet
        """
        if not filters:
            return queryset
        
        for key, value in filters.items():
            if value is not None:
                queryset = queryset.filter(**{key: value})
        
        return queryset
