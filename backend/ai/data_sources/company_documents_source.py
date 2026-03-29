"""
Company Documents Data Source

Extracts internal company documents for AI indexing and retrieval
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from company_documents.models import CompanyDocument
from ai.core.permissions import filter_data_by_permission
from .base import BaseDataSource


class CompanyDocumentsDataSource(BaseDataSource):
    """Data source for CompanyDocument model"""
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract company document metadata
        
        Args:
            user: Django User object
            filters: Optional filters
        
        Returns:
            List of serialized company document dictionaries
        """
        # Get queryset with permission filtering
        queryset = CompanyDocument.objects.all()
        queryset = filter_data_by_permission(user, queryset, 'companydocument', 'company_documents')
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize documents
        return [self._serialize_document(doc) for doc in queryset]
    
    def _serialize_document(self, document: CompanyDocument) -> Dict[str, Any]:
        """Serialize a CompanyDocument object to a dictionary"""
        return {
            'id': document.id,
            'title': document.title,
            'description': document.description or '',
            'file_name': document.file.name if document.file else '',
            'file_extension': document.get_file_extension(),
            'uploaded_at': self._serialize_datetime(document.uploaded_at),
        }
