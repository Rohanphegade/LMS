"""
Attendance Data Source

Extracts attendance data from the Attendance model for AI indexing and retrieval
"""
from typing import Dict, List, Any, Optional
from django.contrib.auth.models import User
from django.db.models import Count, Q
from django.utils import timezone
from datetime import timedelta
from attendance.models import Attendance
from student.models import Student
from ai.core.permissions import filter_data_by_permission
from .base import BaseDataSource


class AttendanceDataSource(BaseDataSource):
    """Data source for Attendance model"""
    
    def get_data(self, user: User, filters: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Extract attendance data
        
        Args:
            user: Django User object
            filters: Optional filters (e.g., {'student_id': 1, 'date__gte': '2026-01-01'})
        
        Returns:
            List of serialized attendance dictionaries
        """
        # Get queryset with permission filtering
        queryset = Attendance.objects.select_related('student').all()
        queryset = filter_data_by_permission(user, queryset, 'attendance')
        
        # Apply additional filters
        queryset = self._apply_filters(queryset, filters)
        
        # Serialize attendance records
        return [self._serialize_attendance(record) for record in queryset]
    
    def _serialize_attendance(self, attendance: Attendance) -> Dict[str, Any]:
        """Serialize an Attendance object to a dictionary"""
        return {
            'id': attendance.id,
            'student_id': attendance.student.id,
            'student_name': attendance.student.full_name,
            'student_course': attendance.student.course_name,
            'date': self._serialize_date(attendance.date),
            'status': attendance.status,
            'created_at': self._serialize_datetime(attendance.created_at),
            'updated_at': self._serialize_datetime(attendance.updated_at),
        }
    
    def get_student_attendance_summary(self, user: User, student_id: int, days: int = 30) -> Dict[str, Any]:
        """
        Get attendance summary for a specific student
        
        Args:
            user: Django User object
            student_id: Student ID
            days: Number of days to look back (default: 30)
        
        Returns:
            Dictionary with attendance statistics
        """
        end_date = timezone.now().date()
        start_date = end_date - timedelta(days=days)
        
        attendance_records = Attendance.objects.filter(
            student_id=student_id,
            date__gte=start_date,
            date__lte=end_date
        )
        
        total_days = attendance_records.count()
        present_days = attendance_records.filter(status='present').count()
        absent_days = attendance_records.filter(status='absent').count()
        
        attendance_percentage = (present_days / total_days * 100) if total_days > 0 else 0
        
        return {
            'student_id': student_id,
            'period_days': days,
            'total_marked_days': total_days,
            'present_days': present_days,
            'absent_days': absent_days,
            'attendance_percentage': round(attendance_percentage, 2),
            'start_date': self._serialize_date(start_date),
            'end_date': self._serialize_date(end_date),
        }
    
    def get_low_attendance_students(self, user: User, threshold: float = 75.0, days: int = 30) -> List[Dict[str, Any]]:
        """
        Get students with attendance below threshold
        
        Args:
            user: Django User object
            threshold: Attendance percentage threshold (default: 75%)
            days: Number of days to look back (default: 30)
        
        Returns:
            List of students with low attendance
        """
        students = Student.objects.filter(status='active')
        students = filter_data_by_permission(user, students, 'student')
        
        low_attendance_students = []
        
        for student in students:
            summary = self.get_student_attendance_summary(user, student.id, days)
            if summary['attendance_percentage'] < threshold and summary['total_marked_days'] > 0:
                low_attendance_students.append({
                    'student_id': student.id,
                    'student_name': student.full_name,
                    'course_name': student.course_name,
                    **summary
                })
        
        # Sort by attendance percentage (lowest first)
        low_attendance_students.sort(key=lambda x: x['attendance_percentage'])
        
        return low_attendance_students
