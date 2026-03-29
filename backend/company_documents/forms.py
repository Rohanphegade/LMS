from django import forms
from .models import CompanyDocument


class CompanyDocumentForm(forms.ModelForm):
    """Form for uploading company documents"""
    
    class Meta:
        model = CompanyDocument
        fields = ['title', 'description', 'file']
        widgets = {
            'title': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': 'Enter document title (e.g., Monthly Timetable, Attendance Sheet)'
            }),
            'description': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 4,
                'placeholder': 'Add notes or description (optional)'
            }),
            'file': forms.FileInput(attrs={
                'class': 'form-control'
            })
        }
        labels = {
            'title': 'Document Title',
            'description': 'Notes / Description',
            'file': 'Upload File'
        }
    
    def clean_file(self):
        """
        Validate uploaded file type and size for company documents
        - Allowed file types: PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG
        - Maximum file size: 20 MB
        """
        file = self.cleaned_data.get('file')
        
        # File must exist
        if not file:
            raise forms.ValidationError("No file uploaded.")
        
        # Allowed file extensions for company documents
        allowed_extensions = (
            '.pdf',
            '.doc', '.docx',
            '.xls', '.xlsx',
            '.jpg', '.jpeg', '.png'
        )
        
        file_name = file.name.lower()
        
        # Validate file extension
        if not file_name.endswith(allowed_extensions):
            raise forms.ValidationError(
                "Allowed file types: PDF, DOC, DOCX, XLS, XLSX, JPG, JPEG, PNG."
            )
        
        # File size limit: 20 MB
        max_size = 20 * 1024 * 1024  # 20 MB in bytes
        if file.size > max_size:
            raise forms.ValidationError(
                "File size must not exceed 20 MB."
            )
        
        return file


class CompanyDocumentSearchForm(forms.Form):
    """Form for searching company documents"""
    
    query = forms.CharField(
        required=False,
        widget=forms.TextInput(attrs={
            'class': 'form-control',
            'placeholder': 'Search by title or description...'
        })
    )
