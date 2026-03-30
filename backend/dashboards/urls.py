from django.urls import path
from . import views
from . import api_views
from student import api_views as student_api_views
from documents import api_views as document_api_views
from company_documents import api_views as company_doc_api_views
from attendance import api_views as attendance_api_views
from attendance import views as attendance_views
from certificates import api_views as certificate_api_views

urlpatterns = [
    # Existing HTML template views
    path('', views.dashboard_home, name='dashboard'),
    path('documents/', views.document_list, name='dashboard_documents'),
    path('accounts/', views.account_list, name='dashboard_accounts'),

    # JSON API endpoints for React frontend
    path('api/auth/login/', api_views.api_login, name='api_login'),
    path('api/auth/google/', api_views.api_google_login, name='api_google_login'),
    path('api/auth/logout/', api_views.api_logout, name='api_logout'),
    path('api/auth/register/', api_views.api_register, name='api_register'),
    path('api/auth/change-password/', api_views.api_change_password, name='api_change_password'),
    path('api/auth/me/', api_views.api_me, name='api_me'),
    path('api/auth/users/', api_views.api_manage_users, name='api_manage_users'),
    path('api/auth/users/<int:user_id>/', api_views.api_manage_users, name='api_delete_user'),
    path('api/dashboard/stats/', api_views.api_dashboard_stats, name='api_dashboard_stats'),
    
    # Leads API
    path('api/leads/', student_api_views.api_lead_list, name='api_lead_list'),
    path('api/leads/create/', student_api_views.api_lead_create, name='api_lead_create'),
    path('api/leads/import/', student_api_views.api_lead_import, name='api_lead_import'),
    path('api/leads/<int:pk>/', student_api_views.api_lead_detail, name='api_lead_detail'),
    path('api/leads/<int:pk>/update/', student_api_views.api_lead_update, name='api_lead_update'),
    path('api/leads/<int:pk>/delete/', student_api_views.api_lead_delete, name='api_lead_delete'),
    path('api/leads/<int:pk>/convert/', student_api_views.api_lead_convert, name='api_lead_convert'),
    
    # Students API
    path('api/students/', student_api_views.api_student_list, name='api_student_list'),
    path('api/students/create/', student_api_views.api_student_create, name='api_student_create'),
    path('api/students/<int:student_id>/', student_api_views.api_student_detail, name='api_student_detail'),
    path('api/students/<int:student_id>/update/', student_api_views.api_student_update, name='api_student_update'),
    path('api/students/<int:student_id>/delete/', student_api_views.api_student_delete, name='api_student_delete'),
    
    # Documents API
    path('api/documents/', document_api_views.api_document_list, name='api_document_list'),
    path('api/documents/upload/', document_api_views.api_upload_document, name='api_upload_document'),
    path('api/documents/<int:doc_id>/delete/', document_api_views.api_delete_document, name='api_delete_document'),
    
    # Accounts API
    path('api/accounts/', api_views.api_account_list, name='api_account_list'),
    
    # Company Documents API
    path('api/company-documents/', company_doc_api_views.api_company_document_list, name='api_company_document_list'),
    path('api/company-documents/upload/', company_doc_api_views.api_upload_company_document, name='api_upload_company_document'),
    path('api/company-documents/<int:doc_id>/delete/', company_doc_api_views.api_delete_company_document, name='api_delete_company_document'),

    # Attendance API
    path('api/attendance/stats/', attendance_api_views.api_attendance_stats, name='api_attendance_stats'),
    path('api/attendance/students/', attendance_api_views.api_attendance_student_list, name='api_attendance_student_list'),
    path('api/attendance/student/<int:student_id>/', attendance_api_views.api_student_attendance_detail, name='api_student_attendance_detail'),
    path('api/attendance/student/<int:student_id>/mark/', attendance_api_views.api_mark_attendance, name='api_mark_attendance'),
    path('api/attendance/import/', attendance_api_views.api_attendance_import, name='api_attendance_import'),
    
    # Export API (Excel/CSV)
    path('api/attendance/export/excel/', attendance_views.export_course_attendance_excel, name='api_attendance_export_excel'),
    path('api/attendance/export/csv/', attendance_views.export_course_attendance_csv, name='api_attendance_export_csv'),
    path('api/attendance/export/student/<int:student_id>/excel/', attendance_views.export_student_attendance_excel, name='api_attendance_export_student_excel'),
    path('api/attendance/export/student/<int:student_id>/csv/', attendance_views.export_student_attendance_csv, name='api_attendance_export_student_csv'),

    # Certificate API
    path('api/certificates/generate/', certificate_api_views.api_generate_certificate, name='api_certificate_generate'),
]
