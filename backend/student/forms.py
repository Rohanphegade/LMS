from django import forms
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from .models import Student, Lead


class StudentForm(forms.ModelForm):
    class Meta:
        model = Student
        fields = [
            'full_name',
            'email',
            'phone',
            'lms_username',
            'course_name',
            'admission_date',
            'completion_date',
            'total_fees',
            'paid_fees',
            'certificate_id',
            'status',
        ]

    def clean_full_name(self):
        name = self.cleaned_data.get('full_name')
        if name and len(name.strip()) < 3:
            raise ValidationError("Full name must be at least 3 characters long.")
        return name.strip()

    def clean_email(self):
        email = self.cleaned_data.get('email')

        if email:
            email = email.lower().strip()
            try:
                validate_email(email)
            except ValidationError:
                raise ValidationError("Enter a valid email address.")
            import re
            from django.core.validators import validate_email as django_validate_email
            from django.core.exceptions import ValidationError as DjangoValidationError
            
            # Normalize email
            email = email.lower().strip()
            
            # 1. Regex validation for proper email structure
            # Allowed characters: a-z, 0-9, . _ % + - before @
            # Domain must have valid structure: domain.tld with minimum 2 char TLD
            email_regex = r'^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            
            if not re.match(email_regex, email):
                raise ValidationError(
                    "Invalid email format. Use only letters, numbers, and . _ % + - symbols. "
                    "Email must be in format: username@domain.tld"
                )
            
            # 2. Django's built-in email validation
            try:
                django_validate_email(email)
            except DjangoValidationError:
                raise ValidationError("Please enter a valid email address.")
            
            # 3. Extract and validate domain
            if '@' in email:
                domain = email.split('@')[-1]
                
                # Check TLD length (must be at least 2 characters)
                if '.' in domain:
                    tld = domain.split('.')[-1]
                    if len(tld) < 2:
                        raise ValidationError(
                            f"Invalid domain. Top-level domain must be at least 2 characters."
                        )
                
                # 4. Blacklist of fake/suspicious/typo domains
                fake_domains = [
                    # Gmail typos and shortcuts
                    'g.com', 'gm.com', 'gma.com', 'gmai.com', 'gmail.co', 
                    'gmail.cm', 'gmail.con', 'gmail.inn', 'gmial.com', 
                    'gmaail.com', 'gmil.com', 'gmal.com', 'gimail.com',
                    # Yahoo typos
                    'yahoo.co', 'yahoo.cm', 'yahooo.com', 'yaho.com', 
                    'yhoo.com', 'yahu.com', 'yahooo.co.in',
                    # Outlook/Hotmail typos
                    'outlok.com', 'outlook.co', 'outlook.cm', 'outloo.com',
                    'hotmial.com', 'hotmai.com', 'hotmal.com', 'hotmil.com',
                    # Test/fake/placeholder domains
                    'test.com', 'example.com', 'temp.com', 'fake.com', 
                    'spam.com', 'mail.com', 'email.com', 'demo.com',
                    # Common shortcuts people try
                    'com.com', 'in.in', 'co.co', 'net.net'
                ]
                
                if domain in fake_domains:
                    raise ValidationError(
                        f"Invalid email domain '{domain}'. Please use a valid email provider "
                        f"like gmail.com, yahoo.com, outlook.com, or your organization's domain."
                    )
            
            # 5. Check for duplicate emails (exclude current instance on edit)
            from .models import Student
            existing = Student.objects.filter(email=email)
            if self.instance.pk:
                existing = existing.exclude(pk=self.instance.pk)
            if existing.exists():
                raise ValidationError("This email address is already registered.")

        return email

    def clean_phone(self):
        phone = self.cleaned_data.get('phone')

        if not phone.isdigit():
            raise ValidationError("Phone number must contain only digits.")
        if len(phone) != 10:
            raise ValidationError("Phone number must be exactly 10 digits.")

        return phone

    def clean(self):
        cleaned_data = super().clean()

        total_fees = cleaned_data.get('total_fees')
        paid_fees = cleaned_data.get('paid_fees')
        admission_date = cleaned_data.get('admission_date')
        completion_date = cleaned_data.get('completion_date')

        # ✅ Total fees can be ZERO
        if total_fees is not None and total_fees < 0:
            raise ValidationError("Total fees cannot be negative.")
        # Allow zero fees, block only negative values
        if total_fees is not None and total_fees < 0:
            raise ValidationError("Total fees cannot be negative.")

        if paid_fees is not None and paid_fees < 0:
            raise ValidationError("Paid fees cannot be negative.")

        if total_fees is not None and paid_fees is not None:
            if paid_fees > total_fees:
                raise ValidationError("Paid fees cannot be greater than total fees.")

        if admission_date and completion_date:
            if completion_date < admission_date:
                raise ValidationError(
                    "Completion date cannot be earlier than admission date."
                )

            return cleaned_data


class LeadForm(forms.ModelForm):
    class Meta:
        model = Lead
        fields = [
            'full_name',
            'email',
            'phone',
            'college_name',
            'interested_course',
            'status',
            'follow_up_type',
            'next_follow_up_date',
            'notes',
        ]
    
        widgets = {
            'next_follow_up_date': forms.DateInput(
                attrs={
                    'type': 'date',
                    'class': 'form-control',
                }
            ),
            'notes': forms.Textarea(
                attrs={
                    'rows': 4,
                    'class': 'form-control',
                    'placeholder': 'Add follow-up notes or remarks...'
                }
            ),
        }

    def clean_full_name(self):
        name = self.cleaned_data.get('full_name')
        if name and len(name.strip()) < 3:
            raise ValidationError("Full name must be at least 3 characters long.")
        return name.strip()

    def clean_email(self):
        email = self.cleaned_data.get('email')

        if email:
            email = email.lower().strip()
            try:
                validate_email(email)
            except ValidationError:
                raise ValidationError("Enter a valid email address.")
            import re
            from django.core.validators import validate_email as django_validate_email
            from django.core.exceptions import ValidationError as DjangoValidationError
            
            # Normalize email
            email = email.lower().strip()
            
            # 1. Regex validation for proper email structure
            # Allowed characters: a-z, 0-9, . _ % + - before @
            # Domain must have valid structure: domain.tld with minimum 2 char TLD
            email_regex = r'^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
            
            if not re.match(email_regex, email):
                raise ValidationError(
                    "Invalid email format. Use only letters, numbers, and . _ % + - symbols. "
                    "Email must be in format: username@domain.tld"
                )
            
            # 2. Django's built-in email validation
            try:
                django_validate_email(email)
            except DjangoValidationError:
                raise ValidationError("Please enter a valid email address.")
            
            # 3. Extract and validate domain
            if '@' in email:
                domain = email.split('@')[-1]
                
                # Check TLD length (must be at least 2 characters)
                if '.' in domain:
                    tld = domain.split('.')[-1]
                    if len(tld) < 2:
                        raise ValidationError(
                            f"Invalid domain. Top-level domain must be at least 2 characters."
                        )
                
                # 4. Blacklist of fake/suspicious/typo domains
                fake_domains = [
                    # Gmail typos and shortcuts
                    'g.com', 'gm.com', 'gma.com', 'gmai.com', 'gmail.co', 
                    'gmail.cm', 'gmail.con', 'gmail.inn', 'gmial.com', 
                    'gmaail.com', 'gmil.com', 'gmal.com', 'gimail.com',
                    # Yahoo typos
                    'yahoo.co', 'yahoo.cm', 'yahooo.com', 'yaho.com', 
                    'yhoo.com', 'yahu.com', 'yahooo.co.in',
                    # Outlook/Hotmail typos
                    'outlok.com', 'outlook.co', 'outlook.cm', 'outloo.com',
                    'hotmial.com', 'hotmai.com', 'hotmal.com', 'hotmil.com',
                    # Test/fake/placeholder domains
                    'test.com', 'example.com', 'temp.com', 'fake.com', 
                    'spam.com', 'mail.com', 'email.com', 'demo.com',
                    # Common shortcuts people try
                    'com.com', 'in.in', 'co.co', 'net.net'
                ]
                
                if domain in fake_domains:
                    raise ValidationError(
                        f"Invalid email domain '{domain}'. Please use a valid email provider "
                        f"like gmail.com, yahoo.com, outlook.com, or your organization's domain."
                    )
            
            # 5. Check for duplicate emails (exclude current instance on edit)
            from .models import Lead
            existing = Lead.objects.filter(email=email)
            if self.instance.pk:
                existing = existing.exclude(pk=self.instance.pk)
            if existing.exists():
                raise ValidationError("This email address is already registered.")

        return email

    def clean_phone(self):
        phone = self.cleaned_data.get('phone')

        if not phone.isdigit():
            raise ValidationError("Phone number must contain only digits.")
        if len(phone) != 10:
            raise ValidationError("Phone number must be exactly 10 digits.")

        return phone


class LeadImportForm(forms.Form):
    """
    Form for bulk importing leads from CSV or Excel files.
    
    Accepts: .csv, .xlsx, .xls
    """
    file = forms.FileField(
        label='Upload File',
        help_text='Accepted formats: CSV (.csv) or Excel (.xlsx, .xls). Max size: 5MB',
        widget=forms.FileInput(attrs={
            'class': 'form-control',
            'accept': '.csv,.xlsx,.xls'
        })
    )
    
    def clean_file(self):
        """
        Validate uploaded file:
        1. Check file extension
        2. Check file size (max 5MB)
        3. Ensure file is not empty
        """
        file = self.cleaned_data.get('file')
        
        if not file:
            raise ValidationError("Please select a file to upload.")
        
        # Check file extension
        valid_extensions = ['.csv', '.xlsx', '.xls']
        file_name = file.name.lower()
        
        if not any(file_name.endswith(ext) for ext in valid_extensions):
            raise ValidationError(
                f"Invalid file format. Please upload a CSV or Excel file. "
                f"Accepted formats: {', '.join(valid_extensions)}"
            )
        
        # Check file size (5MB = 5 * 1024 * 1024 bytes)
        max_size = 5 * 1024 * 1024
        if file.size > max_size:
            raise ValidationError(
                f"File size exceeds 5MB limit. Your file is {file.size / (1024*1024):.2f}MB."
            )
        
        # Check if file is empty
        if file.size == 0:
            raise ValidationError("The uploaded file is empty.")
        
        return file
