from django.urls import path
from . import views
from . import api_views

urlpatterns = [
    # Student list with filters and pagination
    path('', views.AttendanceStudentListView.as_view(), name='attendance_student_list'),
    
    # Student attendance calendar view
    path('student/<int:student_id>/', views.student_attendance_view, name='attendance_student_detail'),
    
    # Mark attendance (POST only)
    path('student/<int:student_id>/mark/', views.mark_attendance, name='mark_attendance'),

    # Student-wise export
    path(
        'student/<int:student_id>/export/csv/',
        views.export_student_attendance_csv,
        name='export_student_attendance_csv'
    ),

    path(
        'student/<int:student_id>/export/excel/',
        views.export_student_attendance_excel,
        name='export_student_attendance_excel'
    ),

    # Course-wise / All students export
    path(
        'export/course/csv/',
        views.export_course_attendance_csv,
        name='export_course_attendance_csv'
    ),

    path(
        'export/course/excel/',
        views.export_course_attendance_excel,
        name='export_course_attendance_excel'
    ),

    # API Endpoints
    path('api/stats/', api_views.api_attendance_stats, name='api_attendance_stats'),
    path('api/students/', api_views.api_attendance_student_list, name='api_attendance_student_list'),
    path('api/student/<int:student_id>/', api_views.api_student_attendance_detail, name='api_student_attendance_detail'),
    path('api/student/<int:student_id>/mark/', api_views.api_mark_attendance, name='api_mark_attendance'),
    path('api/import/', api_views.api_attendance_import, name='api_attendance_import'),
]
