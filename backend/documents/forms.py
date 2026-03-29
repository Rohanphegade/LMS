from django import forms
from .models import Document
from django.core.exceptions import ValidationError
import os


class DocumentForm(forms.ModelForm):

    class Meta:
        model = Document
        fields = ['document_type', 'other_document_name', 'file']
        
        # Add widgets for better UX
        widgets = {
            'document_type': forms.Select(attrs={
                'class': 'form-select',
                'id': 'id_document_type'
            }),
            'other_document_name': forms.TextInput(attrs={
                'class': 'form-control',
                'id': 'id_other_document_name',
                'placeholder': 'e.g., Aadhaar Card, Address Proof, Offer Letter'
            }),
        }

    def clean_file(self):
        """Validate uploaded file type and size"""
        file = self.cleaned_data.get('file')

        # File must exist
        if not file:
            raise ValidationError("No file uploaded.")

        # Allowed file extensions
        allowed_extensions = (
            '.pdf',
            '.doc', '.docx',
            '.xls', '.xlsx',
            '.jpg', '.jpeg', '.png'
        )

        file_name = file.name.lower()

        if not file_name.endswith(allowed_extensions):
            raise ValidationError(
                "Allowed file types: PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG."
            )
        
        #  File size limit: 10 MB
        max_size = 10 * 1024 * 1024  # 10 MB
        if file.size > max_size:
            raise ValidationError("File size must not exceed 10 MB.")

        return file

    def clean(self):
        """
        Custom validation to ensure other_document_name is provided
        when document_type is 'other'
        """
        cleaned_data = super().clean()
        document_type = cleaned_data.get('document_type')
        other_document_name = cleaned_data.get('other_document_name')

        # If document type is 'other', other_document_name is required
        if document_type == 'other':
            if not other_document_name or not other_document_name.strip():
                raise ValidationError({
                    'other_document_name': 'Please specify the document name when selecting "Other".'
                })
            
            # Validate minimum length
            if len(other_document_name.strip()) < 3:
                raise ValidationError({
                    'other_document_name': 'Document name must be at least 3 characters long.'
                })
            
            # Clean up the name
            cleaned_data['other_document_name'] = other_document_name.strip()
        else:
            # If not 'other', clear the other_document_name field
            cleaned_data['other_document_name'] = None

        return cleaned_data

    