"""
OCR Data Source

Provides read-only access to OCR extracted content with permission filtering.
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from ai.models import DocumentOCRContent, ExtractedField
from ai.core.permissions import filter_data_by_permission
from ai.data_sources.base import BaseDataSource
import logging

logger = logging.getLogger(__name__)


class OCRDataSource(BaseDataSource):
    """
    Data source for OCR extracted content
    
    Provides permission-aware access to:
    - Extracted text from documents
    - Structured data (tables, sections)
    - Extracted key-value fields
    
    All access is filtered by user permissions via student relationship.
    """
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Get OCR content with permission filtering
        
        Args:
            user: Django User object
            filters: Optional filters
                - student_id: int
                - document_type: str
                - document_id: int
                - date_range: tuple (start_date, end_date)
        
        Returns:
            List of serialized OCR content dictionaries
        """
        # Get queryset with related document and student
        queryset = DocumentOCRContent.objects.select_related(
            'document',
            'document__student'
        ).all()
        
        # Apply permission filtering via student
        # Note: We filter through the document's student relationship
        queryset = self._apply_permission_filter(user, queryset)
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize
        return [self._serialize_ocr_content(ocr) for ocr in queryset]
    
    def _apply_permission_filter(self, user: User, queryset):
        """Apply permission filtering based on user role"""
        if user.is_superuser:
            # Admins see all
            return queryset
        
        # Managers see only their assigned students
        # This assumes a relationship between user and students
        # Adjust based on your actual permission model
        if hasattr(user, 'managed_students'):
            student_ids = user.managed_students.values_list('id', flat=True)
            return queryset.filter(student_id__in=student_ids)
        
        # Default: no access
        return queryset.none()
    
    def _serialize_ocr_content(self, ocr: DocumentOCRContent) -> Dict[str, Any]:
        """Serialize OCR content to dictionary"""
        return {
            'id': ocr.id,
            'document_id': ocr.document_id,
            'student_id': ocr.student_id,
            'student_name': ocr.document.student.full_name,
            'document_type': ocr.document_type,
            'document_type_display': ocr.document.get_document_type_display(),
            'full_text': ocr.full_text,
            'normalized_text': ocr.normalized_text,
            'structured_data': ocr.structured_data,
            'extraction_metadata': ocr.extraction_metadata,
            'text_length': ocr.get_text_length(),
            'confidence': ocr.get_confidence(),
            'extracted_at': self._serialize_datetime(ocr.extracted_at),
            'updated_at': self._serialize_datetime(ocr.updated_at),
        }
    
    def get_by_student(self, user: User, student_id: int) -> List[Dict[str, Any]]:
        """
        Get all OCR content for a specific student
        
        Args:
            user: Django User object
            student_id: Student ID
        
        Returns:
            List of OCR content for the student
        """
        filters = {'student_id': student_id}
        return self.get_data(user, filters)
    
    def get_by_document(self, user: User, document_id: int) -> Optional[Dict[str, Any]]:
        """
        Get OCR content for a specific document
        
        Args:
            user: Django User object
            document_id: Document ID
        
        Returns:
            OCR content dictionary or None
        """
        try:
            ocr = DocumentOCRContent.objects.select_related(
                'document',
                'document__student'
            ).get(document_id=document_id)
            
            # Check permission
            if not self._has_permission(user, ocr):
                logger.warning(f"User {user.username} denied access to OCR for document {document_id}")
                return None
            
            return self._serialize_ocr_content(ocr)
        
        except DocumentOCRContent.DoesNotExist:
            return None
    
    def get_by_document_type(self, user: User, document_type: str) -> List[Dict[str, Any]]:
        """
        Get OCR content by document type
        
        Args:
            user: Django User object
            document_type: Document type (e.g., 'offer_letter', 'internship_certificate')
        
        Returns:
            List of OCR content
        """
        filters = {'document_type': document_type}
        return self.get_data(user, filters)
    
    def get_extracted_fields(self, user: User, ocr_content_id: int) -> List[Dict[str, Any]]:
        """
        Get extracted fields for OCR content
        
        Args:
            user: Django User object
            ocr_content_id: OCR content ID
        
        Returns:
            List of extracted fields
        """
        try:
            ocr = DocumentOCRContent.objects.select_related('document__student').get(id=ocr_content_id)
            
            # Check permission
            if not self._has_permission(user, ocr):
                return []
            
            fields = ExtractedField.objects.filter(ocr_content=ocr)
            return [self._serialize_field(field) for field in fields]
        
        except DocumentOCRContent.DoesNotExist:
            return []
    
    def search_text(self, user: User, query: str, limit: int = 20) -> List[Dict[str, Any]]:
        """
        Full-text search across OCR content
        
        Args:
            user: Django User object
            query: Search query
            limit: Maximum results
        
        Returns:
            List of matching OCR content
        """
        # Get permission-filtered queryset
        queryset = DocumentOCRContent.objects.select_related(
            'document',
            'document__student'
        ).all()
        
        queryset = self._apply_permission_filter(user, queryset)
        
        # Simple text search (can be improved with PostgreSQL full-text search)
        queryset = queryset.filter(normalized_text__icontains=query)[:limit]
        
        return [self._serialize_ocr_content(ocr) for ocr in queryset]
    
    def _serialize_field(self, field: ExtractedField) -> Dict[str, Any]:
        """Serialize extracted field"""
        return {
            'id': field.id,
            'field_name': field.field_name,
            'field_value': field.field_value,
            'confidence': field.confidence,
            'created_at': self._serialize_datetime(field.created_at),
        }
    
    def _has_permission(self, user: User, ocr: DocumentOCRContent) -> bool:
        """Check if user has permission to access OCR content"""
        if user.is_superuser:
            return True
        
        # Check if user has access to this student
        if hasattr(user, 'managed_students'):
            return user.managed_students.filter(id=ocr.student_id).exists()
        
        return False
