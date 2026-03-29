from django.db import models
from django.utils import timezone
import string
import random

def generate_cert_id():
    """Generates a unique certificate ID in format: MONYYTSEQ (e.g. MAR24T001)"""
    now = timezone.now()
    month = now.strftime('%b').upper()
    year = now.strftime('%y')
    
    # Simple incremental sequence logic or random alphanumeric
    # For now, let's use random to avoid complex sequence tracking in this function
    # but we'll try to keep it unique via the model
    chars = string.ascii_uppercase + string.digits
    suffix = ''.join(random.choices(chars, k=3))
    return f"{month}{year}T{suffix}"

class IssuedCertificate(models.Model):
    student_name = models.CharField(max_length=255)
    course_name = models.CharField(max_length=255)
    duration = models.CharField(max_length=100) # e.g. "03 MONTHS"
    start_date = models.DateField()
    end_date = models.DateField()
    certificate_id = models.CharField(max_length=20, unique=True)
    issued_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student_name} - {self.certificate_id}"

    class Meta:
        ordering = ['-issued_at']
