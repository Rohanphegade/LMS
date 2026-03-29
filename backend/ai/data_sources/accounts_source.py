"""
Accounts Data Source

Extracts fee/payment data from Student model for AI indexing and retrieval
Note: Fees are tracked in the Student model (total_fees, paid_fees, remaining_fees)
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from django.db.models import Sum
from student.models import Student
from ai.core.permissions import filter_data_by_permission
from .base import BaseDataSource


class AccountsDataSource(BaseDataSource):
    """Data source for fee/payment data"""
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract fee/payment data from students
        
        Args:
            user: Django User object
            filters: Optional filters (e.g., {'status': 'active'})
        
        Returns:
            List of serialized fee dictionaries
        """
        # Get queryset with permission filtering
        queryset = Student.objects.all()
        queryset = filter_data_by_permission(user, queryset, 'student')
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize fee data
        return [self._serialize_fee_data(student) for student in queryset]
    
    def _serialize_fee_data(self, student: Student) -> Dict[str, Any]:
        """Serialize fee data from a Student object"""
        return {
            'student_id': student.id,
            'student_name': student.full_name,
            'course_name': student.course_name,
            'total_fees': float(student.total_fees),
            'paid_fees': float(student.paid_fees),
            'remaining_fees': float(student.remaining_fees),
            'payment_status': 'paid' if student.remaining_fees == 0 else 'pending',
            'payment_percentage': round((float(student.paid_fees) / float(student.total_fees) * 100), 2) if student.total_fees > 0 else 0,
            'admission_date': self._serialize_date(student.admission_date),
            'status': student.status,
        }
    
    def get_pending_fees_summary(self, user: User) -> Dict[str, Any]:
        """Get summary of all pending fees"""
        students = Student.objects.filter(remaining_fees__gt=0)
        students = filter_data_by_permission(user, students, 'student')
        
        total_pending = students.aggregate(total=Sum('remaining_fees'))['total'] or 0
        total_students = students.count()
        
        return {
            'total_students_with_pending': total_students,
            'total_pending_amount': float(total_pending),
            'students': [self._serialize_fee_data(s) for s in students]
        }
    
    def get_students_with_pending_fees(self, user: User) -> List[Dict[str, Any]]:
        """Get students with pending fees"""
        filters = {'remaining_fees__gt': 0}
        return self.get_data(user, filters)
    
    def get_fee_summary_by_course(self, user: User) -> List[Dict[str, Any]]:
        """Get fee summary grouped by course"""
        students = Student.objects.all()
        students = filter_data_by_permission(user, students, 'student')
        
        # Group by course
        courses = {}
        for student in students:
            course = student.course_name
            if course not in courses:
                courses[course] = {
                    'course_name': course,
                    'total_students': 0,
                    'total_fees': 0,
                    'total_paid': 0,
                    'total_pending': 0,
                }
            
            courses[course]['total_students'] += 1
            courses[course]['total_fees'] += float(student.total_fees)
            courses[course]['total_paid'] += float(student.paid_fees)
            courses[course]['total_pending'] += float(student.remaining_fees)
        
        return list(courses.values())
