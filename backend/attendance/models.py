from django.db import models
from student.models import Student


class Attendance(models.Model):
    """
    Tracks daily attendance for students.
    
    Business Rules:
    - One attendance record per student per date (enforced by unique_together)
    - Status can be 'present' or 'absent'
    - Cannot mark future attendance (enforced in view layer)
    
    Design Decisions:
    - ForeignKey to Student with CASCADE delete (if student deleted, attendance records deleted)
    - Indexed on (student, date) for fast lookups
    - Timestamps for audit trail
    """
    
    STATUS_CHOICES = [
        ('present', 'Present'),
        ('absent', 'Absent'),
    ]
    
    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name='attendances',
        verbose_name='Student'
    )
    
    date = models.DateField(
        verbose_name='Date'
    )
    
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        verbose_name='Status'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-date']
        verbose_name = 'Attendance'
        verbose_name_plural = 'Attendances'
        # Ensure one record per student per date
        unique_together = [['student', 'date']]
        indexes = [
            models.Index(fields=['student', 'date']),
            models.Index(fields=['date']),
        ]
    
    def __str__(self):
        return f"{self.student.full_name} - {self.date} - {self.get_status_display()}"
