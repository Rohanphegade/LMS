"""
Student Data Source

Extracts student data from the Student model for AI indexing and retrieval
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from student.models import Student
from ai.core.permissions import filter_data_by_permission
from .base import BaseDataSource


class StudentDataSource(BaseDataSource):
    """Data source for Student model"""
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract student data
        
        Args:
            user: Django User object
            filters: Optional filters (e.g., {'status': 'active', 'course_name': 'CS'})
        
        Returns:
            List of serialized student dictionaries
        """
        # Get queryset with permission filtering
        queryset = Student.objects.select_related().all()
        queryset = filter_data_by_permission(user, queryset, 'student')
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize students
        return [self._serialize_student(student) for student in queryset]
    
    def get_student_by_id(self, user: User, student_id: int) -> Optional[Dict[str, Any]]:
        """Get a single student by ID"""
        try:
            student = Student.objects.get(id=student_id)
            return self._serialize_student(student)
        except Student.DoesNotExist:
            return None
    
    def _serialize_student(self, student: Student) -> Dict[str, Any]:
        """
        Serialize a Student object to a dictionary
        
        Args:
            student: Student model instance
        
        Returns:
            Dictionary with student data
        """
        return {
            'id': student.id,
            'full_name': student.full_name,
            'email': student.email,
            'phone': student.phone,
            'course_name': student.course_name,
            'admission_date': self._serialize_date(student.admission_date),
            'completion_date': self._serialize_date(student.completion_date),
            'total_fees': float(student.total_fees),
            'paid_fees': float(student.paid_fees),
            'remaining_fees': float(student.remaining_fees),
            'status': student.status,
            'lms_username': student.lms_username or '',
            'certificate_id': student.certificate_id or '',
            'created_at': self._serialize_datetime(student.created_at),
            'updated_at': self._serialize_datetime(student.updated_at),
        }
    
    def get_students_with_pending_fees(self, user: User) -> List[Dict[str, Any]]:
        """Get students with pending fees (remaining_fees > 0)"""
        filters = {'remaining_fees__gt': 0}
        return self.get_data(user, filters)
    
    def get_active_students(self, user: User) -> List[Dict[str, Any]]:
        """Get only active students"""
        filters = {'status': 'active'}
        return self.get_data(user, filters)
