from django.db import models
from django.contrib.auth.models import User

# OCR Models for Document Understanding


class DocumentOCRContent(models.Model):
    """
    Stores extracted OCR content from student documents
    
    Design Principles:
    - One-to-one with Document model (documents app)
    - Stores normalized text for RAG
    - Includes metadata for filtering/search
    - Permission-aware via student relationship
    """
    document = models.OneToOneField(
        'documents.Document',
        on_delete=models.CASCADE,
        related_name='ocr_content',
        help_text="Reference to the source document"
    )
    
    # Extracted content
    full_text = models.TextField(
        help_text="Complete extracted text from document"
    )
    
    normalized_text = models.TextField(
        help_text="Cleaned text for RAG indexing"
    )
    
    # Structured data
    structured_data = models.JSONField(
        default=dict,
        blank=True,
        help_text="Tables, headings, sections in JSON format"
    )
    
    # Metadata for tagging (denormalized for performance)
    student_id = models.IntegerField(
        db_index=True,
        help_text="Denormalized student ID for fast filtering"
    )
    
    document_type = models.CharField(
        max_length=50,
        db_index=True,
        help_text="Denormalized document type from Document model"
    )
    
    # OCR metadata
    extraction_metadata = models.JSONField(
        default=dict,
        blank=True,
        help_text="Docling output metadata (confidence, language, page count, etc.)"
    )
    
    # Timestamps
    extracted_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When OCR extraction was performed"
    )
    
    updated_at = models.DateTimeField(
        auto_now=True,
        help_text="When OCR content was last updated"
    )
    
    class Meta:
        db_table = 'ai_document_ocr_content'
        indexes = [
            models.Index(fields=['student_id', 'document_type']),
            models.Index(fields=['extracted_at']),
            models.Index(fields=['document_id']),
        ]
        verbose_name = "Document OCR Content"
        verbose_name_plural = "Document OCR Contents"
        ordering = ['-extracted_at']
    
    def __str__(self):
        return f"OCR Content for Document #{self.document_id}"
    
    def get_text_length(self):
        """Return length of extracted text"""
        return len(self.full_text) if self.full_text else 0
    
    def get_confidence(self):
        """Return OCR confidence score if available"""
        return self.extraction_metadata.get('confidence', 0.0)


class ExtractedField(models.Model):
    """
    Stores key-value pairs extracted from documents
    
    Examples:
    - Student Name: "John Doe"
    - ID Number: "STU12345"
    - Issue Date: "2024-01-15"
    - Course Name: "Computer Science"
    
    This enables structured queries like:
    "Find all documents where student_name = 'John Doe'"
    """
    ocr_content = models.ForeignKey(
        DocumentOCRContent,
        on_delete=models.CASCADE,
        related_name='extracted_fields',
        help_text="Reference to parent OCR content"
    )
    
    field_name = models.CharField(
        max_length=100,
        db_index=True,
        help_text="Field identifier (e.g., 'student_name', 'id_number', 'issue_date')"
    )
    
    field_value = models.TextField(
        help_text="Extracted value"
    )
    
    confidence = models.FloatField(
        default=0.0,
        help_text="Extraction confidence score (0.0 - 1.0)"
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When field was extracted"
    )
    
    class Meta:
        db_table = 'ai_extracted_fields'
        indexes = [
            models.Index(fields=['field_name', 'field_value']),
            models.Index(fields=['field_name']),
        ]
        unique_together = [['ocr_content', 'field_name']]
        verbose_name = "Extracted Field"
        verbose_name_plural = "Extracted Fields"
        ordering = ['-confidence']
    
    def __str__(self):
        return f"{self.field_name}: {self.field_value} (confidence: {self.confidence:.2f})"


class OCRAuditLog(models.Model):
    """
    Audit log for OCR access and operations
    
    Tracks all OCR-related activities for compliance and security.
    """
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        help_text="User who performed the action"
    )
    
    action = models.CharField(
        max_length=50,
        db_index=True,
        help_text="Action performed (e.g., 'extract', 'query', 'cross_verify')"
    )
    
    document_id = models.IntegerField(
        null=True,
        blank=True,
        db_index=True,
        help_text="Document ID if applicable"
    )
    
    details = models.JSONField(
        default=dict,
        blank=True,
        help_text="Additional action details"
    )
    
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        help_text="IP address of the user"
    )
    
    timestamp = models.DateTimeField(
        auto_now_add=True,
        db_index=True,
        help_text="When action was performed"
    )
    
    class Meta:
        db_table = 'ai_ocr_audit_log'
        indexes = [
            models.Index(fields=['user', 'timestamp']),
            models.Index(fields=['action', 'timestamp']),
            models.Index(fields=['document_id']),
        ]
        verbose_name = "OCR Audit Log"
        verbose_name_plural = "OCR Audit Logs"
        ordering = ['-timestamp']
    
    def __str__(self):
        return f"{self.user.username} - {self.action} at {self.timestamp}"

