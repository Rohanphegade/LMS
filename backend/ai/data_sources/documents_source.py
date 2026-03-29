"""
Documents Data Source

Extracts document metadata from the Document model for AI indexing and retrieval
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from documents.models import Document
from student.models import Student
from ai.core.permissions import filter_data_by_permission
from .base import BaseDataSource


class DocumentsDataSource(BaseDataSource):
    """Data source for Document model"""
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract document metadata
        
        Args:
            user: Django User object
            filters: Optional filters (e.g., {'student_id': 1, 'document_type': 'offer_letter'})
        
        Returns:
            List of serialized document dictionaries
        """
        # Get queryset with permission filtering
        queryset = Document.objects.select_related('student').all()
        queryset = filter_data_by_permission(user, queryset, 'document', 'documents')
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize documents
        return [self._serialize_document(doc) for doc in queryset]
    
    def _serialize_document(self, document: Document) -> Dict[str, Any]:
        """Serialize a Document object to a dictionary"""
        return {
            'id': document.id,
            'student_id': document.student.id,
            'student_name': document.student.full_name,
            'document_type': document.document_type,
            'document_type_display': document.get_document_type_display(),
            'other_document_name': document.other_document_name or '',
            'file_name': document.file.name if document.file else '',
            'file_extension': document.get_file_extension(),
            'file_category': document.get_file_category(),
            'is_previewable': document.is_previewable(),
            'uploaded_at': self._serialize_datetime(document.uploaded_at),
        }
    
    def get_student_documents(self, user: User, student_id: int) -> List[Dict[str, Any]]:
        """Get all documents for a specific student"""
        filters = {'student_id': student_id}
        return self.get_data(user, filters)
    
    def get_missing_documents_for_student(self, user: User, student_id: int) -> Dict[str, Any]:
        """
        Check which standard documents are missing for a student
        
        Returns:
            Dictionary with uploaded and missing documents
        """
        # Define required document types
        required_docs = ['offer_letter', 'internship_certificate', 'experience_letter']
        
        # Get student's documents
        student_docs = self.get_student_documents(user, student_id)
        uploaded_types = [doc['document_type'] for doc in student_docs]
        
        # Find missing documents
        missing_docs = [doc_type for doc_type in required_docs if doc_type not in uploaded_types]
        
        return {
            'student_id': student_id,
            'uploaded_documents': student_docs,
            'missing_document_types': missing_docs,
            'total_uploaded': len(student_docs),
            'total_missing': len(missing_docs),
        }
    
    def get_students_with_missing_documents(self, user: User) -> List[Dict[str, Any]]:
        """Get all students with missing documents"""
        students = Student.objects.filter(status='active')
        students = filter_data_by_permission(user, students, 'student')
        
        students_with_missing = []
        
        for student in students:
            missing_info = self.get_missing_documents_for_student(user, student.id)
            if missing_info['total_missing'] > 0:
                students_with_missing.append({
                    'student_id': student.id,
                    'student_name': student.full_name,
                    'course_name': student.course_name,
                    **missing_info
                })
        
        return students_with_missing
