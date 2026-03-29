from django.db import models
import os
import mimetypes


class CompanyDocument(models.Model):
    """
    Company/Internal documents - NOT linked to students
    Examples: Timetables, attendance sheets, internal notices, Excel sheets
    """
    
    title = models.CharField(
        max_length=200,
        verbose_name="Document Title"
    )
    
    description = models.TextField(
        blank=True,
        null=True,
        verbose_name="Notes / Description"
    )
    
    file = models.FileField(
        upload_to='company_documents/'
    )
    
    uploaded_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Uploaded Date"
    )
    
    class Meta:
        ordering = ['-uploaded_at']
        verbose_name = "Company Document"
        verbose_name_plural = "Company Documents"
    
    def __str__(self):
        return self.title
    
    def get_file_extension(self):
        """
        Extract file extension from uploaded file
        Returns: lowercase extension without dot (e.g., 'pdf', 'xlsx')
        """
        if self.file:
            return os.path.splitext(self.file.name)[1][1:].lower()
        return ''
    
    def get_content_type(self):
        """
        Return appropriate MIME type for the file based on extension
        Returns: MIME type string (e.g., 'application/pdf', 'image/jpeg')
        """
        ext = self.get_file_extension()
        mime_map = {
            'pdf': 'application/pdf',
            'png': 'image/png',
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'xls': 'application/vnd.ms-excel',
            'doc': 'application/msword',
        }
        return mime_map.get(ext, mimetypes.guess_type(self.file.name)[0] or 'application/octet-stream')
    
    def is_previewable(self):
        """
        Check if file can be previewed directly in browser
        Returns: True for PDFs and images, False for office docs and others
        """
        ext = self.get_file_extension()
        return ext in ['pdf', 'png', 'jpg', 'jpeg']
