from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required, user_passes_test
from django.http import FileResponse, Http404
from django.db.models import Q
from django.contrib import messages
from accounts.utils import is_admin_or_manager
from .models import CompanyDocument
from .forms import CompanyDocumentForm, CompanyDocumentSearchForm
import os


@login_required
def company_document_list(request):
    """
    List all company documents with search functionality
    All authenticated users can access this view
    """
    documents = CompanyDocument.objects.all()
    search_form = CompanyDocumentSearchForm(request.GET)
    
    # Apply search filter if query provided
    if search_form.is_valid():
        query = search_form.cleaned_data.get('query')
        if query:
            documents = documents.filter(
                Q(title__icontains=query) | Q(description__icontains=query)
            )
    
    return render(request, 'company_docs/document_list.html', {
        'documents': documents,
        'search_form': search_form,
        'is_admin': is_admin_or_manager(request.user)
    })


@login_required
@user_passes_test(is_admin_or_manager)
def upload_company_document(request):
    """
    Upload new company document
    Only Admin and Manager can access this view
    """
    if request.method == 'POST':
        form = CompanyDocumentForm(request.POST, request.FILES)
        if form.is_valid():
            document = form.save()
            messages.success(request, f'Document "{document.title}" uploaded successfully!')
            return redirect('company_document_list')
    else:
        form = CompanyDocumentForm()
    
    return render(request, 'company_docs/upload_document.html', {
        'form': form
    })


@login_required
def view_company_document(request, doc_id):
    """
    View or download company document
    All authenticated users can access this view
    """
    document = get_object_or_404(CompanyDocument, id=doc_id)
    
    if not document.file:
        raise Http404("File not found")
    
    file_path = document.file.path
    
    if not os.path.exists(file_path):
        raise Http404("File not found")
    
    # Get content type based on file extension
    content_type = document.get_content_type()
    
    # Open file and create response
    response = FileResponse(open(file_path, 'rb'), content_type=content_type)
    
    # Set Content-Disposition header based on file type
    filename = os.path.basename(file_path)
    if document.is_previewable():
        # PDFs and images: display inline in browser
        response['Content-Disposition'] = f'inline; filename="{filename}"'
    else:
        # Office docs and others: trigger download
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
    
    return response


@login_required
@user_passes_test(is_admin_or_manager)
def delete_company_document(request, doc_id):
    """
    Delete company document
    Only Admin and Manager can access this view
    """
    document = get_object_or_404(CompanyDocument, id=doc_id)
    
    if request.method == 'POST':
        title = document.title
        # Delete file from storage
        document.file.delete(save=False)
        # Delete database record
        document.delete()
        messages.success(request, f'Document "{title}" deleted successfully!')
        return redirect('company_document_list')
    
    return render(request, 'company_docs/delete_confirm.html', {
        'document': document
    })
