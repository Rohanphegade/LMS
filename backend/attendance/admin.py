from django.contrib import admin
from .models import Attendance


@admin.register(Attendance)
class AttendanceAdmin(admin.ModelAdmin):
    """
    Admin interface for Attendance model.
    Provides filtering, searching, and date hierarchy for easy management.
    """
    list_display = ('student', 'date', 'status', 'created_at')
    list_filter = ('status', 'date', 'created_at')
    search_fields = ('student__full_name', 'student__email')
    date_hierarchy = 'date'
    ordering = ('-date',)
    
    fieldsets = (
        ('Attendance Information', {
            'fields': ('student', 'date', 'status')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')
