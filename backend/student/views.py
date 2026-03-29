from django.shortcuts import render, redirect, get_object_or_404
from .models import Student
from .forms import StudentForm, LeadForm, LeadImportForm
from .models import Lead
from django.core.paginator import Paginator
from django.db.models import Q
from django.contrib import messages
from ai_engine.services.explanations import get_priority_explanation

# from django.contrib.auth.decorators import permission_required
from django.contrib.auth.decorators import (
    login_required,
    user_passes_test,
    permission_required,
)
from accounts.utils import is_admin_or_manager


@login_required
@user_passes_test(is_admin_or_manager)
def student_list(request):
    students = Student.objects.all()

    # Search
    search_query = request.GET.get("q")
    if search_query:
        students = students.filter(
            Q(full_name__icontains=search_query)
            | Q(email__icontains=search_query)
            | Q(phone__icontains=search_query)
        )

    # Filter
    status_filter = request.GET.get("status")
    if status_filter:
        students = students.filter(status=status_filter)

    course_filter = request.GET.get("course")
    if course_filter:
        students = students.filter(course_name__icontains=course_filter)

    # Pagination
    paginator = Paginator(students, 10)  # 10 students per page
    page_number = request.GET.get("page")
    page_obj = paginator.get_page(page_number)

    return render(request, "student/student_list.html", {"page_obj": page_obj})


@login_required
@user_passes_test(is_admin_or_manager)
def student_create(request):
    if request.method == "POST":
        form = StudentForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect("student_list")
    else:
        form = StudentForm()

    return render(request, "student/student_form.html", {"form": form})


@login_required
@user_passes_test(is_admin_or_manager)
def student_update(request, pk):
    student = get_object_or_404(Student, pk=pk)

    if request.method == "POST":
        form = StudentForm(request.POST, instance=student)
        if form.is_valid():
            form.save()
            return redirect("student_list")
    else:
        form = StudentForm(instance=student)

    return render(request, "student/student_form.html", {"form": form})


@login_required
@user_passes_test(is_admin_or_manager)
def student_detail(request, student_id):
    student = get_object_or_404(Student, id=student_id)
    return render(request, "student/student_detail.html", {"student": student})


@login_required
@user_passes_test(is_admin_or_manager)
# @permission_required('student.delete_student', raise_exception=True)
def student_delete(request, student_id):
    student = get_object_or_404(Student, id=student_id)

    if request.method == "POST":
        student.delete()
        return redirect("student_list")

    return render(request, "student/student_confirm_delete.html", {"student": student})


@login_required
@user_passes_test(is_admin_or_manager)
def lead_list(request):
    leads = Lead.objects.all()

    # Get filter parameters from GET request
    name_filter = request.GET.get('name', '').strip()
    college_filter = request.GET.get('college', '').strip()
    from_date = request.GET.get('from_date', '').strip()
    to_date = request.GET.get('to_date', '').strip()
    course_filter = request.GET.get('course', '').strip()
    status_filter = request.GET.get('status', '').strip()
    follow_up_filter = request.GET.get('follow_up', '').strip()
    priority_filter = request.GET.get('priority', '').strip()  # New: Priority filter

    # Apply filters
    if name_filter:
        leads = leads.filter(full_name__icontains=name_filter)
    
    if college_filter:
        leads = leads.filter(college_name__icontains=college_filter)
    
    if from_date:
        leads = leads.filter(created_at__date__gte=from_date)
    
    if to_date:
        leads = leads.filter(created_at__date__lte=to_date)
    
    if course_filter:
        leads = leads.filter(interested_course__icontains=course_filter)
    
    if status_filter:
        leads = leads.filter(status=status_filter)
    
    if follow_up_filter:
        leads = leads.filter(follow_up_type=follow_up_filter)
    
    # New: Apply priority filter (from dashboard clickable cards)
    if priority_filter:
        leads = leads.filter(priority=priority_filter)

    # Order by created_at (newest first)
    leads = leads.order_by('-created_at')

    # Get distinct courses for dropdown
    distinct_courses = Lead.objects.values_list('interested_course', flat=True).distinct().order_by('interested_course')

    # Pagination
    paginator = Paginator(leads, 10)  # 10 leads per page
    page_number = request.GET.get('page')
    page_obj = paginator.get_page(page_number)

    context = {
        'page_obj': page_obj,
        'leads': page_obj,  # For backward compatibility
        'distinct_courses': distinct_courses,
        'status_choices': Lead.STATUS_CHOICES,
        'follow_up_choices': Lead.FOLLOW_UP_CHOICES,
        # Preserve filter values
        'name_filter': name_filter,
        'college_filter': college_filter,
        'from_date': from_date,
        'to_date': to_date,
        'course_filter': course_filter,
        'status_filter': status_filter,
        'follow_up_filter': follow_up_filter,
        'priority_filter': priority_filter,  # New: Pass priority filter to template
    }

    return render(request, "student/lead_list.html", context)


def _extract_compact_explanation(ai_explanation):
    """
    Extract 1-2 line compact explanation from full AI explanation.
    Used in dashboard cards for quick context without clutter.
    
    Args:
        ai_explanation: dict from get_priority_explanation()
    
    Returns:
        str: Compact, human-readable explanation (1-2 lines max)
    """
    reasons = ai_explanation.get('reasons', [])
    
    if not reasons:
        score = ai_explanation.get('score', 0)
        return f"AI Score: {score}/100"
    
    # Priority order: Urgency > Freshness > Course > Other
    # Pick the first impactful reason
    
    for reason in reasons:
        # Urgency signals (highest priority)
        if 'URGENT' in reason or 'overdue' in reason:
            return reason.replace('🚨', '').replace('🔔', '').strip()
        
        # Today signals
        if 'TODAY' in reason or 'today' in reason:
            return reason.replace('⚡', '').replace('🔔', '').strip()
        
        # Fresh enquiry
        if 'Enquired' in reason or 'yesterday' in reason:
            return reason.replace('⚡', '').replace('📅', '').strip()
        
        # Premium/High-demand course
        if 'Premium' in reason or 'High-demand' in reason:
            return reason.replace('💎', '').replace('🎯', '').strip()
        
        # Strong interest
        if 'strong interest' in reason:
            return reason.replace('💰', '').strip()
    
    # Fallback: Return first non-emoji reason or score
    for reason in reasons[:2]:
        cleaned = reason.replace('📝', '').replace('📋', '').replace('📞', '').replace('✅', '').replace('🆕', '').strip()
        if cleaned and len(cleaned) > 5:
            return cleaned
    
    score = ai_explanation.get('score', 0)
    return f"AI Score: {score}/100"


@login_required
@user_passes_test(is_admin_or_manager)
def leads_dashboard(request):
    """
    Action-driven Leads Dashboard for counselors.
    Answers: "Who should I contact RIGHT NOW?"
    """
    from django.utils import timezone
    from datetime import timedelta
    
    today = timezone.now().date()
    yesterday = timezone.now() - timedelta(days=1)
    today_start = timezone.now().replace(hour=0, minute=0, second=0, microsecond=0)
    
    # ========================================
    # 1. TOP LEADS TO CALL NOW (Most Important)
    # ========================================
    # Logic: High priority OR overdue follow-up OR created today
    # Order by highest lead_score (most likely to convert)
    # Limit to top 3 for focused action
    
    top_leads_queryset = Lead.objects.filter(
        Q(priority='high') |
        Q(next_follow_up_date__lt=today) |  # Overdue
        Q(created_at__gte=today_start)      # Created today
    ).order_by('-lead_score')[:3]  # Top 3 by AI score
    
    # Annotate each lead with reason WHY it's in top list
    # AND add compact AI explanation for context
    top_leads = []
    for lead in top_leads_queryset:
        reason = []
        
        # Check conditions in priority order
        if lead.next_follow_up_date and lead.next_follow_up_date < today:
            reason.append("Overdue follow-up")
        
        if lead.created_at >= today_start:
            reason.append("Fresh lead today")
        
        if lead.priority == 'high':
            reason.append("High priority")
        
        # Join reasons or default
        reason_text = " • ".join(reason) if reason else "High conversion potential"
        
        # Get compact AI explanation (reuses existing AI service)
        # This shows WHY the AI ranked this lead highly
        try:
            ai_explanation = get_priority_explanation(lead)
            # Extract top 1-2 most impactful reasons from AI analysis
            ai_compact = _extract_compact_explanation(ai_explanation)
        except Exception:
            # Fallback if AI service unavailable
            ai_compact = f"AI Score: {lead.lead_score}/100"
        
        top_leads.append({
            'lead': lead,
            'reason': reason_text,
            'ai_insight': ai_compact  # NEW: Compact AI explanation
        })
    
    # ========================================
    # 2. ACTION REQUIRED TODAY
    # ========================================
    # High priority leads with overdue OR today follow-up
    # Only show if there are such leads (conditional rendering)
    
    action_required = Lead.objects.filter(
        Q(priority='high') & 
        (
            Q(next_follow_up_date__lt=today) |  # Overdue
            Q(next_follow_up_date=today)        # Today
        )
    ).order_by('next_follow_up_date', '-lead_score')
    
    # ========================================
    # 3. FRESH LEADS (Last 24 Hours)
    # ========================================
    # Newly created leads for quick response
    # Only show if there are fresh leads (conditional rendering)
    
    fresh_leads = Lead.objects.filter(
        created_at__gte=yesterday
    ).order_by('-created_at')
    
    # ========================================
    # 4. AI SUMMARY CARDS
    # ========================================
    # Quick overview with clickable cards to filter leads
    
    total_leads = Lead.objects.count()
    high_priority_count = Lead.objects.filter(priority='high').count()
    medium_priority_count = Lead.objects.filter(priority='medium').count()
    low_priority_count = Lead.objects.filter(priority='low').count()
    
    # ========================================
    # 5. AI INSIGHT
    # ========================================
    
    ai_insight = "AI recommends contacting High Priority leads first as they convert faster. Focus on overdue follow-ups to maximize conversion rate."
    
    context = {
        # Top priority section
        'top_leads': top_leads,
        
        # Existing sections (with conditional display in template)
        'action_required': action_required,
        'fresh_leads': fresh_leads,
        
        # Summary cards
        'total_leads': total_leads,
        'high_priority_count': high_priority_count,
        'medium_priority_count': medium_priority_count,
        'low_priority_count': low_priority_count,
        
        # AI guidance
        'ai_insight': ai_insight,
    }
    
    return render(request, "student/leads_dashboard.html", context)


@login_required
@user_passes_test(is_admin_or_manager)
def lead_detail(request, pk):
    lead = get_object_or_404(Lead, pk=pk)
    
    # Get AI explanation
    ai_explanation = get_priority_explanation(lead)
    
    return render(request, "student/lead_detail.html", {
        "lead": lead,
        "ai_explanation": ai_explanation
    })



@login_required
@user_passes_test(is_admin_or_manager)
def lead_create(request):
    if request.method == "POST":
        form = LeadForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect("lead_list")
    else:
        form = LeadForm()

    return render(request, "student/lead_form.html", {"form": form})


@login_required
@user_passes_test(is_admin_or_manager)
def lead_update(request, pk):
    lead = get_object_or_404(Lead, pk=pk)

    if request.method == "POST":
        form = LeadForm(request.POST, instance=lead)
        if form.is_valid():
            form.save()
            return redirect("lead_list")
    else:
        form = LeadForm(instance=lead)

    return render(request, "student/lead_form.html", {
        "form": form,
        "lead": lead
    })


@login_required
@user_passes_test(is_admin_or_manager)
def lead_delete(request, pk):
    lead = get_object_or_404(Lead, pk=pk)
    lead.delete()
    return redirect("lead_list")


@login_required
@user_passes_test(is_admin_or_manager)
def lead_convert_to_student(request, pk):
    lead = get_object_or_404(Lead, pk=pk)

    # Pre-fill student form using lead data
    initial_data = {
        "full_name": lead.full_name,
        "email": lead.email,
        "phone": lead.phone,
        "course_name": lead.interested_course,
    }

    if request.method == "POST":
        form = StudentForm(request.POST)
        if form.is_valid():
            form.save()
            lead.delete()  # remove lead after conversion
            return redirect("student_list")
    else:
        form = StudentForm(initial=initial_data)

    return render(request, "student/lead_convert.html", {"form": form, "lead": lead})


@login_required
@user_passes_test(is_admin_or_manager)
def lead_bulk_import(request):
    """
    Bulk import leads from CSV or Excel file.
    
    Expected CSV/Excel columns:
    - full_name (required)
    - email (required)
    - phone (required)
    - college_name (required)
    - interested_course (required)
    - status (optional, defaults to 'new')
    - follow_up_type (optional, defaults to 'pending')
    - next_follow_up_date (optional, format: YYYY-MM-DD)
    - notes (optional)
    """
    
    if request.method == 'POST':
        form = LeadImportForm(request.POST, request.FILES)
        
        if form.is_valid():
            uploaded_file = request.FILES['file']
            file_name = uploaded_file.name.lower()
            
            # Determine file type and parse accordingly
            try:
                if file_name.endswith('.csv'):
                    import csv
                    import io
                    
                    # Decode the file content
                    file_content = uploaded_file.read().decode('utf-8')
                    csv_reader = csv.DictReader(io.StringIO(file_content))
                    rows = list(csv_reader)
                    
                elif file_name.endswith(('.xlsx', '.xls')):
                    try:
                        import openpyxl
                    except ImportError:
                        messages.error(
                            request,
                            "Excel support not available. Please install openpyxl: pip install openpyxl"
                        )
                        return render(request, 'student/lead_import.html', {'form': form})
                    
                    # Read Excel file
                    workbook = openpyxl.load_workbook(uploaded_file)
                    sheet = workbook.active
                    
                    # Get headers from first row
                    headers = [cell.value for cell in sheet[1]]
                    
                    # Convert rows to dictionaries
                    rows = []
                    for row in sheet.iter_rows(min_row=2, values_only=True):
                        row_dict = {headers[i]: row[i] for i in range(len(headers)) if i < len(row)}
                        rows.append(row_dict)
                
                else:
                    messages.error(request, "Unsupported file format.")
                    return render(request, 'student/lead_import.html', {'form': form})
                
                # Validate required columns
                required_columns = ['full_name', 'email', 'phone', 'college_name', 'interested_course']
                
                if rows:
                    # Check if all required columns exist (case-insensitive)
                    file_columns = [col.lower().strip() if col else '' for col in rows[0].keys()]
                    missing_columns = [col for col in required_columns if col not in file_columns]
                    
                    if missing_columns:
                        messages.error(
                            request,
                            f"Missing required columns: {', '.join(missing_columns)}. "
                            f"Required columns are: {', '.join(required_columns)}"
                        )
                        return render(request, 'student/lead_import.html', {'form': form})
                
                # Process rows
                success_count = 0
                error_count = 0
                errors = []
                
                # Valid status and follow_up_type choices
                valid_statuses = dict(Lead.STATUS_CHOICES).keys()
                valid_follow_up_types = dict(Lead.FOLLOW_UP_CHOICES).keys()
                
                for idx, row in enumerate(rows, start=2):  # Start from 2 (row 1 is header)
                    try:
                        # Normalize column names (case-insensitive)
                        row_data = {k.lower().strip() if k else '': v for k, v in row.items()}
                        
                        # Skip empty rows
                        if not any(row_data.values()):
                            continue
                        
                        # Extract and validate required fields
                        full_name = str(row_data.get('full_name', '')).strip()
                        email = str(row_data.get('email', '')).strip().lower()
                        phone = str(row_data.get('phone', '')).strip()
                        college_name = str(row_data.get('college_name', '')).strip()
                        interested_course = str(row_data.get('interested_course', '')).strip()
                        
                        # Validate required fields
                        if not full_name:
                            errors.append(f"Row {idx}: Full name is required")
                            error_count += 1
                            continue
                        
                        if len(full_name) < 3:
                            errors.append(f"Row {idx}: Full name must be at least 3 characters")
                            error_count += 1
                            continue
                        
                        if not email:
                            errors.append(f"Row {idx}: Email is required")
                            error_count += 1
                            continue
                        
                        # Basic email validation
                        from django.core.validators import validate_email
                        from django.core.exceptions import ValidationError as DjangoValidationError
                        try:
                            validate_email(email)
                        except DjangoValidationError:
                            errors.append(f"Row {idx}: Invalid email format: {email}")
                            error_count += 1
                            continue
                        
                        # Check for duplicate email in database
                        if Lead.objects.filter(email=email).exists():
                            errors.append(f"Row {idx}: Email already exists: {email}")
                            error_count += 1
                            continue
                        
                        if not phone:
                            errors.append(f"Row {idx}: Phone number is required")
                            error_count += 1
                            continue
                        
                        # Validate phone (10 digits only)
                        if not phone.isdigit() or len(phone) != 10:
                            errors.append(f"Row {idx}: Phone must be exactly 10 digits: {phone}")
                            error_count += 1
                            continue
                        
                        if not college_name:
                            errors.append(f"Row {idx}: College name is required")
                            error_count += 1
                            continue
                        
                        if not interested_course:
                            errors.append(f"Row {idx}: Interested course is required")
                            error_count += 1
                            continue
                        
                        # Optional fields with defaults
                        status = str(row_data.get('status', 'new')).strip().lower()
                        follow_up_type = str(row_data.get('follow_up_type', 'pending')).strip().lower()
                        notes = str(row_data.get('notes', '')).strip()
                        
                        # Validate status
                        if status and status not in valid_statuses:
                            errors.append(
                                f"Row {idx}: Invalid status '{status}'. "
                                f"Valid options: {', '.join(valid_statuses)}"
                            )
                            error_count += 1
                            continue
                        
                        # Validate follow_up_type
                        if follow_up_type and follow_up_type not in valid_follow_up_types:
                            errors.append(
                                f"Row {idx}: Invalid follow-up type '{follow_up_type}'. "
                                f"Valid options: {', '.join(valid_follow_up_types)}"
                            )
                            error_count += 1
                            continue
                        
                        # Handle next_follow_up_date
                        next_follow_up_date = None
                        date_value = row_data.get('next_follow_up_date')
                        
                        if date_value:
                            from datetime import datetime
                            try:
                                # Try parsing different date formats
                                if isinstance(date_value, str):
                                    date_value = date_value.strip()
                                    # Try YYYY-MM-DD format first
                                    try:
                                        next_follow_up_date = datetime.strptime(date_value, '%Y-%m-%d').date()
                                    except ValueError:
                                        # Try DD/MM/YYYY format
                                        try:
                                            next_follow_up_date = datetime.strptime(date_value, '%d/%m/%Y').date()
                                        except ValueError:
                                            # Try MM/DD/YYYY format
                                            next_follow_up_date = datetime.strptime(date_value, '%m/%d/%Y').date()
                                else:
                                    # Handle datetime objects from Excel
                                    next_follow_up_date = date_value.date() if hasattr(date_value, 'date') else date_value
                            except (ValueError, AttributeError):
                                errors.append(
                                    f"Row {idx}: Invalid date format for next_follow_up_date. "
                                    f"Use YYYY-MM-DD, DD/MM/YYYY, or MM/DD/YYYY"
                                )
                                error_count += 1
                                continue
                        
                        # Create Lead object
                        Lead.objects.create(
                            full_name=full_name,
                            email=email,
                            phone=phone,
                            college_name=college_name,
                            interested_course=interested_course,
                            status=status or 'new',
                            follow_up_type=follow_up_type or 'pending',
                            next_follow_up_date=next_follow_up_date,
                            notes=notes
                        )
                        
                        success_count += 1
                        
                    except Exception as e:
                        errors.append(f"Row {idx}: Unexpected error - {str(e)}")
                        error_count += 1
                
                # Display results
                if success_count > 0:
                    messages.success(
                        request,
                        f"✅ Successfully imported {success_count} lead(s)!"
                    )
                
                if error_count > 0:
                    error_message = f"⚠️ {error_count} row(s) failed to import:<br><br>"
                    error_message += "<br>".join(errors[:10])  # Show first 10 errors
                    
                    if len(errors) > 10:
                        error_message += f"<br><br>... and {len(errors) - 10} more errors."
                    
                    messages.error(request, error_message)
                
                if success_count == 0 and error_count == 0:
                    messages.warning(request, "No valid data found in the file.")
                
                # Redirect to lead list on success
                if success_count > 0:
                    return redirect('lead_list')
                
            except Exception as e:
                messages.error(
                    request,
                    f"Error processing file: {str(e)}"
                )
    
    else:
        form = LeadImportForm()
    
    return render(request, 'student/lead_import.html', {'form': form})



