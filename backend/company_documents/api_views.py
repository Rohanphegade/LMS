import os
import json
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required, user_passes_test
from django.views.decorators.csrf import csrf_exempt
from django.shortcuts import get_object_or_404
from django.db.models import Q
from accounts.utils import is_admin_or_manager
from .models import CompanyDocument


@login_required
@require_http_methods(["GET"])
def api_company_document_list(request):
    """JSON API to list all company documents."""
    documents = CompanyDocument.objects.all()
    
    # Search functionality
    query = request.GET.get('q', '').strip()
    if query:
        documents = documents.filter(
            Q(title__icontains=query) | Q(description__icontains=query)
        )
    
    data = []
    for doc in documents:
        # ✅ FIX: safe file_url handling (no syntax error, no wrong URL)
        try:
            if doc.file:
                file_url = request.build_absolute_uri(doc.file.url)
            else:
                file_url = ''
        except Exception:
            file_url = ''

        data.append({
            'id': doc.id,
            'title': doc.title,
            'description': doc.description or '',
            'file_url': file_url,
            'file_name': os.path.basename(doc.file.name) if doc.file else '',
            'uploaded_at': doc.uploaded_at.isoformat(),
            'file_extension': doc.get_file_extension(),
            'is_previewable': doc.is_previewable(),
        })
        
    return JsonResponse({'documents': data})


@csrf_exempt
@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["POST"])
def api_upload_company_document(request):
    """JSON API to upload a new company document."""
    title = request.POST.get('title')
    description = request.POST.get('description', '')
    uploaded_file = request.FILES.get('file')
    
    if not title or not uploaded_file:
        return JsonResponse({'error': 'Title and file are required.'}, status=400)
    
    try:
        document = CompanyDocument.objects.create(
            title=title,
            description=description,
            file=uploaded_file
        )
        return JsonResponse({
            'success': True,
            'document': {
                'id': document.id,
                'title': document.title,
                # ✅ FIX: removed wrong domain prefix
                'file_url': request.build_absolute_uri(document.file.url) if document.file else ''
            }
        })
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["DELETE", "POST"])
def api_delete_company_document(request, doc_id):
    """JSON API to delete a company document."""
    document = get_object_or_404(CompanyDocument, id=doc_id)
    try:
        if document.file:
            document.file.delete(save=False)
        document.delete()
        return JsonResponse({'success': True})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)