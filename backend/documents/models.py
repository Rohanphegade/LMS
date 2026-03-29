from django.db import models
from student.models import Student
import os
import mimetypes


class Document(models.Model):

    DOCUMENT_TYPE_CHOICES = [
        ('offer_letter', 'Offer Letter'),
        ('internship_certificate', 'Internship Certificate'),
        ('experience_letter', 'Experience Letter'),
        ('other_certificate', 'Other Certificate'),
        ('other', 'Other'),  # New option for custom document types
    ]

    student = models.ForeignKey(
        Student,
        on_delete=models.CASCADE,
        related_name='documents'
    )

    document_type = models.CharField(
        max_length=50,
        choices=DOCUMENT_TYPE_CHOICES
    )

    # Custom document name - required only when document_type = 'other'
    other_document_name = models.CharField(
        max_length=100,
        blank=True,
        null=True,
        verbose_name="Other Document Name",
        help_text="Specify the document type (e.g., Aadhaar Card, Address Proof, Notes)"
    )

    file = models.FileField(
        upload_to='documents/student_files/'
    )

    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']
        verbose_name = "Document"
        verbose_name_plural = "Documents"

    def __str__(self):
        """
        Display document type with custom name if type is 'other'
        Example: "John Doe - Other (Aadhaar Card)"
        """
        if self.document_type == 'other' and self.other_document_name:
            return f"{self.student.full_name} - Other ({self.other_document_name})"
        return f"{self.student.full_name} - {self.get_document_type_display()}"

    def get_file_extension(self):
        """
        Extract file extension from uploaded file
        Returns: lowercase extension without dot (e.g., 'pdf', 'jpg', 'png')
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
        }
        return mime_map.get(ext, mimetypes.guess_type(self.file.name)[0] or 'application/octet-stream')

    def get_file_category(self):
        """
        Categorize file into major types
        Returns: 'pdf', 'image', 'office', or 'other'
        """
        ext = self.get_file_extension()
        if ext == 'pdf':
            return 'pdf'
        elif ext in ['png', 'jpg', 'jpeg']:
            return 'image'
        elif ext in ['docx', 'xlsx']:
            return 'office'
        return 'other'

    def is_previewable(self):
        """
        Check if file can be previewed directly in browser
        Returns: True for PDFs and images, False for office docs and others
        """
        return self.get_file_category() in ['pdf', 'image']