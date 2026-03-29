from django.urls import path
from . import views

urlpatterns = [
    path('', views.company_document_list, name='company_document_list'),
    path('upload/', views.upload_company_document, name='upload_company_document'),
    path('view/<int:doc_id>/', views.view_company_document, name='view_company_document'),
    path('delete/<int:doc_id>/', views.delete_company_document, name='delete_company_document'),
]
