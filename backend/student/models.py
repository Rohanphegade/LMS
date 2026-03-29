from django.db import models
from django.contrib.auth.models import User

class Student(models.Model):

    STATUS_CHOICES = [
        ('active', 'Active'),
        ('completed', 'Completed'),
        ('dropped', 'Dropped'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile', null=True, blank=True)
    full_name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    has_changed_password = models.BooleanField(default=False)
    phone = models.CharField(max_length=15)
    course_name = models.CharField(max_length=100)

    admission_date = models.DateField()
    completion_date = models.DateField(null=True, blank=True)

    total_fees = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name="Total Fees"
    )

    paid_fees = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        verbose_name="Paid Fees"
    )

    remaining_fees = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        editable=False,
        verbose_name="Remaining Fees"
    )

    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default='active'
    )
    lms_username = models.CharField(
    max_length=100,
    blank=True,
    null=True,
    verbose_name="LMS Username"
    )

    certificate_id = models.CharField(
    max_length=100,
    blank=True,
    null=True,
    verbose_name="Certificate ID"
    )

    updated_at = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        self.remaining_fees = self.total_fees - self.paid_fees
        super().save(*args, **kwargs)

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Student"
        verbose_name_plural = "Students"

    def __str__(self):
        return f"{self.full_name} ({self.course_name})"


class Lead(models.Model):

    STATUS_CHOICES = [
        ('new', 'New'),
        ('contacted', 'Contacted'),
        ('need_follow_up', 'Need Follow Up'),
        ('converted', 'Converted'),
    ]

    FOLLOW_UP_CHOICES = [
        ('pending', 'Need Follow-up'),
        ('done', 'Follow-up Done'),
        ('not_interested', 'Not Interested'),
        ('converted', 'Converted'),
    ]

    full_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=10)

    college_name = models.CharField(
        max_length=150,
        verbose_name="College Name"
    )

    interested_course = models.CharField(
        max_length=100,
        verbose_name="Interested Course"
    )

    notes = models.TextField(
        blank=True,
        null=True,
        verbose_name="Notes / Remarks"
    )

    enquiry_date = models.DateField(auto_now_add=True)

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='new'
    )

    follow_up_type = models.CharField(
        max_length=20,
        choices=FOLLOW_UP_CHOICES,
        default='pending',
        verbose_name="Follow-up Type"
    )

    next_follow_up_date = models.DateField(
        blank=True,
        null=True,
        verbose_name="Next Follow-up Date"
    )

    # AI Priority Fields
    PRIORITY_CHOICES = [
        ('high', 'High Priority'),
        ('medium', 'Medium Priority'),
        ('low', 'Low Priority'),
    ]

    lead_score = models.IntegerField(
        default=0,
        verbose_name="Lead Score (AI)",
        help_text="Auto-calculated score from 0-100 based on AI analysis"
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default='medium',
        verbose_name="Priority Level",
        help_text="AI-assigned priority: High (70-100), Medium (40-69), Low (0-39)"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = "Lead"
        verbose_name_plural = "Leads"

    def is_follow_up_overdue(self):
        """Check if the follow-up date is in the past"""
        if self.next_follow_up_date:
            from django.utils import timezone
            today = timezone.now().date()
            return self.next_follow_up_date < today
        return False

    def is_follow_up_today(self):
        """Check if the follow-up is scheduled for today"""
        if self.next_follow_up_date:
            from django.utils import timezone
            today = timezone.now().date()
            return self.next_follow_up_date == today
        return False

    def __str__(self):
        return f"{self.full_name} - {self.interested_course}"
