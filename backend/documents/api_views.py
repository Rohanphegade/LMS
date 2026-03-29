"""
Lightweight JSON API views for the React frontend Documents feature.
"""
import json
import os
from django.http import JsonResponse, FileResponse, Http404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.core.paginator import Paginator, EmptyPage
from django.shortcuts import get_object_or_404
from django.db.models import Q

from documents.models import Document
from documents.forms import DocumentForm
from student.models import Student
from accounts.utils import is_admin_or_manager, is_student

@require_http_methods(["GET"])
def api_document_list(request):
    """
    Returns a paginated list of documents with optional filtering.
    Filters: student_name, document_type, from_date, to_date
    """
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)
        
    documents = Document.objects.all().select_related('student').order_by('-uploaded_at')
    
    # If student, only show their own documents
    if is_student(request.user):
        documents = documents.filter(student__user=request.user)
    
    # 1. Filters
    student_id = request.GET.get('student_id', '').strip()
    if student_id:
        documents = documents.filter(student_id=student_id)

    student_name = request.GET.get('student_name', '').strip()
    if student_name:
        documents = documents.filter(student__full_name__icontains=student_name)
        
    doc_type = request.GET.get('document_type', '').strip()
    if doc_type and doc_type != 'All':
        documents = documents.filter(document_type=doc_type)
        
    from_date = request.GET.get('from_date', '').strip()
    if from_date:
        documents = documents.filter(uploaded_at__date__gte=from_date)
        
    to_date = request.GET.get('to_date', '').strip()
    if to_date:
        documents = documents.filter(uploaded_at__date__lte=to_date)
        
    # 2. Pagination
    try:
        page_number = int(request.GET.get('page', 1))
    except ValueError:
        page_number = 1
        
    paginator = Paginator(documents, 15) # 15 items per page
    
    try:
        page_obj = paginator.get_page(page_number)
    except EmptyPage:
        page_obj = paginator.get_page(paginator.num_pages)
        
    # 3. Serialization
    doc_data = []
    for doc in page_obj:
        # ✅ FIX: safe file_url handling
        try:
            file_url = doc.file.url if doc.file else None
        except Exception:
            file_url = None

        doc_data.append({
            'id': doc.id,
            'student_name': doc.student.full_name,
            'student_id': doc.student.id,
            'document_type': doc.document_type,
            'document_type_display': doc.get_document_type_display(),
            'other_document_name': doc.other_document_name,
            'uploaded_at': doc.uploaded_at.isoformat(),
            'file_url': file_url,
            'is_previewable': doc.is_previewable(),
            'file_extension': doc.get_file_extension(),
            'file_category': doc.get_file_category(),
        })
        
    return JsonResponse({
        'documents': doc_data,
        'pagination': {
            'current_page': page_obj.number,
            'num_pages': paginator.num_pages,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous(),
            'total_count': paginator.count,
        }
    })

@csrf_exempt
@require_http_methods(["POST"])
def api_upload_document(request):
    """
    Handle document uploads via multipart/form-data.
    """
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)
        
    if is_student(request.user):
        return JsonResponse({'error': 'Students cannot upload documents'}, status=403)
        
    student_id = request.POST.get('student_id')
    if not student_id:
        return JsonResponse({'error': 'Student ID is required'}, status=400)
        
    student = get_object_or_404(Student, id=student_id)
    
    # Use the existing DocumentForm for validation
    form = DocumentForm(request.POST, request.FILES)
    if form.is_valid():
        document = form.save(commit=False)
        document.student = student
        document.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Document uploaded successfully',
            'document': {
                'id': document.id,
                'student_name': student.full_name,
                'document_type_display': document.get_document_type_display(),
            }
        }, status=201)
    else:
        return JsonResponse({'error': 'Invalid form data', 'errors': form.errors}, status=400)

@csrf_exempt
@require_http_methods(["DELETE", "POST"])
def api_delete_document(request, doc_id):
    """
    Delete a document and its file.
    Accepts DELETE request or POST (for simpler fetch testing).
    """
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)

    if is_student(request.user):
        return JsonResponse({'error': 'Students cannot delete documents'}, status=403)
        
    document = get_object_or_404(Document, id=doc_id)
    
    try:
        if document.file:
            document.file.delete(save=False)
        document.delete()
        return JsonResponse({'success': True, 'message': 'Document deleted successfully'})
    except Exception as e:
        return JsonResponse({'error': f'Failed to delete: {str(e)}'}, status=500)
