import json
from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required, user_passes_test
from django.core.paginator import Paginator
from django.db.models import Q
from .models import Student, Lead
from accounts.utils import is_admin_or_manager, is_office_staff, is_staff, is_student
from ai_engine.services.explanations import get_priority_explanation

@login_required
@require_http_methods(["GET"])
def api_student_list(request):
    """
    JSON API for the Students list page.
    Matches the functionality of the existing student_list HTML view.
    """
    students = Student.objects.all()
    
    # If student, only show their own info
    if is_student(request.user):
        try:
            students = students.filter(id=request.user.student_profile.id)
        except:
            students = Student.objects.none()
    elif not is_office_staff(request.user):
        return JsonResponse({'error': 'Unauthorized access'}, status=403)

    # Search
    search_query = request.GET.get("q")
    if search_query:
        students = students.filter(
            Q(full_name__icontains=search_query)
            | Q(email__icontains=search_query)
            | Q(phone__icontains=search_query)
        )

    # Filter by status
    status_filter = request.GET.get("status")
    if status_filter and status_filter.lower() != 'all status':
        status_map = {
            'active': 'active',
            'completed': 'completed',
            'dropped': 'dropped'
        }
        filtered_val = status_map.get(status_filter.lower())
        if filtered_val:
            students = students.filter(status=filtered_val)

    # Filter by course
    course_filter = request.GET.get("course")
    if course_filter:
        students = students.filter(course_name__icontains=course_filter)

    # Pagination
    paginator = Paginator(students, 10)  # 10 students per page
    try:
        page_number = int(request.GET.get("page", 1))
    except ValueError:
        page_number = 1

    page_obj = paginator.get_page(page_number)

    # Serialize data
    student_data = []
    for s in page_obj:
        student_data.append({
            'id': s.id,
            'full_name': s.full_name,
            'email': s.email,
            'phone': s.phone,
            'course_name': s.course_name,
            'status': s.status,
            'total_fees': float(s.total_fees),
            'paid_fees': float(s.paid_fees),
            'remaining_fees': float(s.remaining_fees),
            'certificate_id': s.certificate_id,
        })

    # Unique course names for filters
    unique_courses = list(Student.objects.values_list('course_name', flat=True).distinct().order_by('course_name'))
    # Filter out empty strings/None
    unique_courses = [c for c in unique_courses if c]

    return JsonResponse({
        'students': student_data,
        'unique_courses': unique_courses,
        'pagination': {
            'current_page': page_obj.number,
            'num_pages': paginator.num_pages,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous(),
            'total_count': paginator.count
        }
    })

@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["GET"])
def api_lead_list(request):
    """
    JSON API for the Leads list page.
    Matches the functionality of the existing lead_list HTML view.
    """
    leads = Lead.objects.all()

    # Apply filters
    name_filter = request.GET.get('name')
    if name_filter:
        leads = leads.filter(full_name__icontains=name_filter)

    college_filter = request.GET.get('college')
    if college_filter:
        leads = leads.filter(college_name__icontains=college_filter)

    from_date = request.GET.get('from_date')
    if from_date:
        leads = leads.filter(enquiry_date__gte=from_date)

    to_date = request.GET.get('to_date')
    if to_date:
        leads = leads.filter(enquiry_date__lte=to_date)

    course_filter = request.GET.get('course')
    if course_filter:
        leads = leads.filter(interested_course__icontains=course_filter)

    status_filter = request.GET.get('status')
    if status_filter:
        leads = leads.filter(status=status_filter)

    follow_up_filter = request.GET.get('follow_up')
    if follow_up_filter:
        leads = leads.filter(follow_up_type=follow_up_filter)

    # Pagination
    paginator = Paginator(leads, 10)  # 10 leads per page
    try:
        page_number = int(request.GET.get('page', 1))
    except ValueError:
        page_number = 1

    page_obj = paginator.get_page(page_number)

    # Serialize data
    lead_data = []
    for l in page_obj:
        lead_data.append({
            'id': l.id,
            'full_name': l.full_name,
            'email': l.email,
            'phone': l.phone,
            'college_name': l.college_name,
            'interested_course': l.interested_course,
            'status': l.status,
            'follow_up_type': l.follow_up_type,
            'next_follow_up_date': l.next_follow_up_date.isoformat() if l.next_follow_up_date else None,
            'created_at': l.created_at.isoformat(),
            'priority': l.priority,
            'lead_score': l.lead_score,
            'is_overdue': l.is_follow_up_overdue(),
            'is_today': l.is_follow_up_today(),
        })

    # Unique courses for filters
    unique_courses = list(Lead.objects.values_list('interested_course', flat=True).distinct().order_by('interested_course'))
    unique_courses = [c for c in unique_courses if c]

    return JsonResponse({
        'leads': lead_data,
        'unique_courses': unique_courses,
        'pagination': {
            'current_page': page_obj.number,
            'num_pages': paginator.num_pages,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous(),
            'total_count': paginator.count
        }
    })

@login_required
@require_http_methods(["GET"])
def api_student_detail(request, student_id):
    """
    JSON API for student details.
    """
    # Security: Students can only view their own details. Admin, Manager, and Staff can view all.
    if is_student(request.user):
        try:
            student_profile = request.user.student_profile
            if student_profile.id != int(student_id):
                return JsonResponse({'error': 'Unauthorized access'}, status=403)
        except AttributeError:
            return JsonResponse({'error': 'Unauthorized access'}, status=403)
    elif not is_office_staff(request.user):
        return JsonResponse({'error': 'Unauthorized access'}, status=403)
            
    student = get_object_or_404(Student, id=student_id)
    data = {
        'id': student.id,
        'full_name': student.full_name,
        'email': student.email,
        'phone': student.phone,
        'course_name': student.course_name,
        'status': student.status,
        'total_fees': float(student.total_fees),
        'paid_fees': float(student.paid_fees),
        'remaining_fees': float(student.remaining_fees),
        'admission_date': student.admission_date.isoformat(),
        'completion_date': student.completion_date.isoformat() if student.completion_date else None,
        'lms_username': student.lms_username,
        'certificate_id': student.certificate_id,
    }
    return JsonResponse(data)

@login_required
@user_passes_test(is_office_staff)
@require_http_methods(["POST"])
def api_student_create(request):
    """
    JSON API to create a student.
    """
    try:
        data = json.loads(request.body)
        student = Student.objects.create(
            full_name=data.get('full_name'),
            email=data.get('email'),
            phone=data.get('phone'),
            course_name=data.get('course_name'),
            total_fees=data.get('total_fees', 0),
            paid_fees=data.get('paid_fees', 0),
            admission_date=data.get('admission_date'),
            status=data.get('status', 'active'),
            lms_username=data.get('lms_username'),
            certificate_id=data.get('certificate_id')
        )
        return JsonResponse({'status': 'success', 'student_id': student.id})
    except Exception as e:
        error_msg = str(e)
        if "UNIQUE constraint failed" in error_msg:
            if "student_student.email" in error_msg:
                error_msg = "A student with this email address already exists."
            elif "student_student.phone" in error_msg:
                error_msg = "A student with this phone number already exists."
        return JsonResponse({'status': 'error', 'message': error_msg}, status=400)

@login_required
@user_passes_test(is_office_staff)
@require_http_methods(["POST"])
def api_student_update(request, student_id):
    """
    JSON API to update a student.
    """
    student = get_object_or_404(Student, id=student_id)
    try:
        data = json.loads(request.body)
        student.full_name = data.get('full_name', student.full_name)
        student.email = data.get('email', student.email)
        student.phone = data.get('phone', student.phone)
        student.course_name = data.get('course_name', student.course_name)
        student.total_fees = data.get('total_fees', student.total_fees)
        student.paid_fees = data.get('paid_fees', student.paid_fees)
        student.admission_date = data.get('admission_date', student.admission_date)
        student.status = data.get('status', student.status)
        student.lms_username = data.get('lms_username', student.lms_username)
        student.certificate_id = data.get('certificate_id', student.certificate_id)
        student.save()
        return JsonResponse({'status': 'success'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@login_required
@user_passes_test(is_office_staff)
@require_http_methods(["POST"])
def api_student_delete(request, student_id):
    """
    JSON API to delete a student.
    """
    student = get_object_or_404(Student, id=student_id)
    student.delete()
    return JsonResponse({'status': 'success'})

@login_required
@user_passes_test(is_office_staff)
@require_http_methods(["GET"])
def api_lead_detail(request, pk):
    """
    JSON API for lead details.
    """
    lead = get_object_or_404(Lead, pk=pk)
    ai_explanation = get_priority_explanation(lead)
    
    data = {
        'id': lead.id,
        'full_name': lead.full_name,
        'email': lead.email,
        'phone': lead.phone,
        'college_name': lead.college_name,
        'interested_course': lead.interested_course,
        'status': lead.status,
        'follow_up_type': lead.follow_up_type,
        'next_follow_up_date': lead.next_follow_up_date.isoformat() if lead.next_follow_up_date else None,
        'notes': lead.notes,
        'priority': lead.priority,
        'lead_score': lead.lead_score,
        'ai_explanation': ai_explanation,
        'created_at': lead.created_at.isoformat()
    }
    return JsonResponse(data)

@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["POST"])
def api_lead_create(request):
    """
    JSON API to create a lead.
    """
    try:
        data = json.loads(request.body)
        lead = Lead.objects.create(
            full_name=data.get('full_name'),
            email=data.get('email'),
            phone=data.get('phone'),
            college_name=data.get('college_name'),
            interested_course=data.get('interested_course'),
            status=data.get('status', 'new'),
            follow_up_type=data.get('follow_up_type', 'pending'),
            next_follow_up_date=data.get('next_follow_up_date') or None,
            notes=data.get('notes', '')
        )
        return JsonResponse({'status': 'success', 'lead_id': lead.id})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["POST"])
def api_lead_update(request, pk):
    """
    JSON API to update a lead.
    """
    lead = get_object_or_404(Lead, pk=pk)
    try:
        data = json.loads(request.body)
        lead.full_name = data.get('full_name', lead.full_name)
        lead.email = data.get('email', lead.email)
        lead.phone = data.get('phone', lead.phone)
        lead.college_name = data.get('college_name', lead.college_name)
        lead.interested_course = data.get('interested_course', lead.interested_course)
        lead.status = data.get('status', lead.status)
        lead.follow_up_type = data.get('follow_up_type', lead.follow_up_type)
        lead.next_follow_up_date = data.get('next_follow_up_date') or lead.next_follow_up_date
        lead.notes = data.get('notes', lead.notes)
        lead.save()
        return JsonResponse({'status': 'success'})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["POST"])
def api_lead_delete(request, pk):
    """
    JSON API to delete a lead.
    """
    lead = get_object_or_404(Lead, pk=pk)
    lead.delete()
    return JsonResponse({'status': 'success'})

@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["POST"])
def api_lead_convert(request, pk):
    """
    JSON API to convert a lead to a student.
    """
    lead = get_object_or_404(Lead, pk=pk)
    try:
        data = json.loads(request.body)
        # Create student
        student = Student.objects.create(
            full_name=lead.full_name,
            email=lead.email,
            phone=lead.phone,
            course_name=lead.interested_course,
            total_fees=data.get('total_fees', 0),
            paid_fees=data.get('paid_fees', 0),
            admission_date=data.get('admission_date'),
            status='active'
        )
        # Remove lead
        lead.delete()
        return JsonResponse({'status': 'success', 'student_id': student.id})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
@login_required
@user_passes_test(is_admin_or_manager)
@require_http_methods(["POST"])
def api_lead_import(request):
    """
    JSON API for bulk lead import from CSV/Excel.
    """
    if 'file' not in request.FILES:
        return JsonResponse({'status': 'error', 'message': 'No file uploaded'}, status=400)
        
    uploaded_file = request.FILES['file']
    file_name = uploaded_file.name.lower()
    
    try:
        rows = []
        if file_name.endswith('.csv'):
            import csv
            import io
            file_content = uploaded_file.read().decode('utf-8')
            csv_reader = csv.DictReader(io.StringIO(file_content))
            rows = list(csv_reader)
        elif file_name.endswith(('.xlsx', '.xls')):
            try:
                import openpyxl
            except ImportError:
                return JsonResponse({'status': 'error', 'message': 'Excel support (openpyxl) not installed on server'}, status=500)
            
            workbook = openpyxl.load_workbook(uploaded_file)
            sheet = workbook.active
            headers = [cell.value for cell in sheet[1]]
            for row in sheet.iter_rows(min_row=2, values_only=True):
                row_dict = {headers[i]: row[i] for i in range(len(headers)) if i < len(row)}
                rows.append(row_dict)
        else:
            return JsonResponse({'status': 'error', 'message': 'Unsupported file format. Use CSV or Excel.'}, status=400)

        if not rows:
            return JsonResponse({'status': 'error', 'message': 'The uploaded file is empty'}, status=400)

        # Validate required columns
        required_columns = ['full_name', 'email', 'phone', 'college_name', 'interested_course']
        file_columns = [col.lower().strip() if col else '' for col in rows[0].keys()]
        missing_columns = [col for col in required_columns if col not in file_columns]
        
        if missing_columns:
            return JsonResponse({
                'status': 'error', 
                'message': f"Missing required columns: {', '.join(missing_columns)}"
            }, status=400)

        success_count = 0
        error_count = 0
        errors = []
        
        valid_statuses = dict(Lead.STATUS_CHOICES).keys()
        valid_follow_up_types = dict(Lead.FOLLOW_UP_CHOICES).keys()

        for idx, row in enumerate(rows, start=2):
            try:
                row_data = {k.lower().strip() if k else '': v for k, v in row.items()}
                if not any(row_data.values()): continue

                full_name = str(row_data.get('full_name', '')).strip()
                email = str(row_data.get('email', '')).strip().lower()
                phone = str(row_data.get('phone', '')).strip()
                college_name = str(row_data.get('college_name', '')).strip()
                interested_course = str(row_data.get('interested_course', '')).strip()

                if not full_name or len(full_name) < 3:
                    errors.append(f"Row {idx}: Invalid full name")
                    error_count += 1
                    continue
                
                if not email:
                    errors.append(f"Row {idx}: Email is required")
                    error_count += 1
                    continue
                
                if Lead.objects.filter(email=email).exists():
                    errors.append(f"Row {idx}: Email already exists: {email}")
                    error_count += 1
                    continue

                if not phone or not phone.isdigit() or len(phone) != 10:
                    errors.append(f"Row {idx}: Phone must be 10 digits")
                    error_count += 1
                    continue

                if not college_name or not interested_course:
                    errors.append(f"Row {idx}: college_name and interested_course required")
                    error_count += 1
                    continue

                # Optional fields
                status = str(row_data.get('status', 'new')).strip().lower()
                follow_up_type = str(row_data.get('follow_up_type', 'pending')).strip().lower()
                notes = str(row_data.get('notes', '')).strip()
                
                if status and status not in valid_statuses: status = 'new'
                if follow_up_type and follow_up_type not in valid_follow_up_types: follow_up_type = 'pending'

                # Date parsing
                next_follow_up_date = None
                date_val = row_data.get('next_follow_up_date')
                if date_val:
                    from datetime import datetime
                    try:
                        if isinstance(date_val, str):
                            for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y'):
                                try:
                                    next_follow_up_date = datetime.strptime(date_val.strip(), fmt).date()
                                    break
                                except ValueError: continue
                        elif hasattr(date_val, 'date'):
                            next_follow_up_date = date_val.date()
                    except: pass

                Lead.objects.create(
                    full_name=full_name, email=email, phone=phone,
                    college_name=college_name, interested_course=interested_course,
                    status=status, follow_up_type=follow_up_type,
                    next_follow_up_date=next_follow_up_date, notes=notes
                )
                success_count += 1
            except Exception as e:
                errors.append(f"Row {idx}: {str(e)}")
                error_count += 1

        return JsonResponse({
            'status': 'success' if success_count > 0 else 'error',
            'success_count': success_count,
            'error_count': error_count,
            'message': "\n".join(errors) if errors else "Import successful"
        })

    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=500)
