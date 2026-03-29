from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.contrib.auth.decorators import login_required, user_passes_test
from django.views.decorators.http import require_http_methods
from django.db.models import Count, Q, Avg
from django.utils import timezone
from datetime import datetime, date, timedelta
import json

from student.models import Student
from .models import Attendance
from accounts.utils import is_admin_or_manager, is_office_staff, is_staff_or_student, is_student

@login_required
@user_passes_test(is_staff_or_student)
def api_attendance_stats(request):
    """Get summarized attendance statistics for the dashboard"""
    today = date.today()
    
    # Base query for today's attendance
    attendance_today = Attendance.objects.filter(date=today)
    
    # If student, filter by their profile
    if is_student(request.user):
        try:
            student = request.user.student_profile
            attendance_today = attendance_today.filter(student=student)
            total_students_count = 1
        except AttributeError:
            return JsonResponse({'error': 'Student profile not found'}, status=404)
    else:
        total_students_count = Student.objects.count()

    today_present = attendance_today.filter(status='present').count()
    today_absent = attendance_today.filter(status='absent').count()
    
    # Calculate average attendance percentage
    # (Simple version: total present records / total records)
    total_records_query = Attendance.objects.all()
    if is_student(request.user):
        total_records_query = total_records_query.filter(student=request.user.student_profile)
        
    total_records = total_records_query.count()
    if total_records > 0:
        avg_percentage = (total_records_query.filter(status='present').count() / total_records) * 100
    else:
        avg_percentage = 0

    return JsonResponse({
        'stats': {
            'today_present': today_present,
            'today_absent': today_absent,
            'total_students': total_students_count,
            'avg_percentage': round(avg_percentage, 1),
            'attendance_marked_today': today_present + today_absent
        }
    })

@login_required
@user_passes_test(is_staff_or_student)
def api_attendance_student_list(request):
    """List students with their attendance summary"""
    query = request.GET.get('q', '')
    course = request.GET.get('course', '')
    
    students_qs = Student.objects.all().order_by('full_name')
    
    # If student, only show their own stats
    if is_student(request.user):
        try:
            students_qs = students_qs.filter(id=request.user.student_profile.id)
        except AttributeError:
            return JsonResponse({'error': 'Student profile not found'}, status=404)
    elif not is_admin_or_manager(request.user):
        # Staff can see all for now, but if restrictions needed, add here
        pass
    
    if query:
        students_qs = students_qs.filter(
            Q(full_name__icontains=query) | Q(email__icontains=query)
        )
    
    if course:
        students_qs = students_qs.filter(course_name=course)
        
    # Get attendance stats for each student
    data = []
    for s in students_qs:
        total = s.attendances.count()
        present = s.attendances.filter(status='present').count()
        percent = (present / total * 100) if total > 0 else 0
        
        data.append({
            'id': s.id,
            'full_name': s.full_name,
            'email': s.email,
            'course_name': s.course_name,
            'attendance_count': total,
            'present_count': present,
            'percentage': round(percent, 1),
        })
        
    courses = list(Student.objects.values_list('course_name', flat=True).distinct())

    return JsonResponse({
        'students': data,
        'courses': courses
    })

@login_required
@user_passes_test(is_staff_or_student)
def api_student_attendance_detail(request, student_id):
    """Get detailed attendance for a student (calendar view data)"""
    # Security: If student, they can only request their own details
    if is_student(request.user) and request.user.student_profile.id != int(student_id):
        return JsonResponse({'error': 'Unauthorized access'}, status=403)
        
    student = get_object_or_404(Student, id=student_id)
    
    year = int(request.GET.get('year', timezone.now().year))
    month = int(request.GET.get('month', timezone.now().month))
    
    records = Attendance.objects.filter(
        student=student,
        date__year=year,
        date__month=month
    ).values('id', 'date', 'status')
    
    return JsonResponse({
        'student': {
            'id': student.id,
            'full_name': student.full_name,
            'course': student.course_name
        },
        'records': list(records),
        'month': month,
        'year': year
    })

@login_required
@user_passes_test(is_office_staff)
def api_mark_attendance(request, student_id):
    """Mark attendance for a student via API"""
    if request.method != 'POST':
        return JsonResponse({'error': 'POST required'}, status=405)
    
    student = get_object_or_404(Student, id=student_id)
    data = json.loads(request.body)
    
    date_str = data.get('date')
    status = data.get('status') # 'present' or 'absent'
    
    if not date_str or not status:
        return JsonResponse({'error': 'Date and status required'}, status=400)
        
    try:
        att_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return JsonResponse({'error': 'Invalid date format'}, status=400)
        
    if att_date > date.today():
        return JsonResponse({'error': 'Cannot mark future attendance'}, status=400)
    
    if status == 'clear':
        Attendance.objects.filter(student=student, date=att_date).delete()
        return JsonResponse({
            'success': True,
            'message': 'Attendance record removed'
        })
        
    attendance, created = Attendance.objects.update_or_create(
        student=student,
        date=att_date,
        defaults={'status': status}
    )
    
    return JsonResponse({
        'success': True,
        'message': f'Attendance marked as {status}',
        'record': {
            'id': attendance.id,
            'date': attendance.date,
            'status': attendance.status
        }
    })

@login_required
@user_passes_test(is_office_staff)
@require_http_methods(["POST"])
def api_attendance_import(request):
    """
    JSON API for bulk attendance import from CSV/Excel.
    Expects columns: email, date (YYYY-MM-DD), status (present/absent)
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
                return JsonResponse({'status': 'error', 'message': 'Excel support (openpyxl) not installed'}, status=500)
            
            workbook = openpyxl.load_workbook(uploaded_file)
            sheet = workbook.active
            headers = [str(cell.value).lower().strip() if cell.value else '' for cell in sheet[1]]
            for row in sheet.iter_rows(min_row=2, values_only=True):
                row_dict = {headers[i]: row[i] for i in range(len(headers)) if i < len(row)}
                rows.append(row_dict)
        else:
            return JsonResponse({'status': 'error', 'message': 'Unsupported format. Use CSV or Excel.'}, status=400)

        if not rows:
            return JsonResponse({'status': 'error', 'message': 'File is empty'}, status=400)

        success_count = 0
        error_count = 0
        errors = []
        
        for idx, row in enumerate(rows, start=2):
            try:
                # Normalize keys
                data = {k.lower().strip() if isinstance(k, str) else k: v for k, v in row.items()}
                
                email = str(data.get('email', '')).strip().lower()
                date_val = data.get('date')
                status = str(data.get('status', '')).strip().lower()

                if not email or not date_val or not status:
                    errors.append(f"Row {idx}: Missing email, date, or status")
                    error_count += 1
                    continue

                if status not in ['present', 'absent']:
                    errors.append(f"Row {idx}: Invalid status '{status}'. Use 'present' or 'absent'.")
                    error_count += 1
                    continue

                # Parse date
                att_date = None
                try:
                    if isinstance(date_val, str):
                        for fmt in ('%Y-%m-%d', '%d/%m/%Y', '%m/%d/%Y'):
                            try:
                                att_date = datetime.strptime(date_val.strip(), fmt).date()
                                break
                            except ValueError: continue
                    elif hasattr(date_val, 'date'):
                        att_date = date_val.date()
                    elif isinstance(date_val, date):
                        att_date = date_val
                except: pass

                if not att_date:
                    errors.append(f"Row {idx}: Invalid date format '{date_val}'")
                    error_count += 1
                    continue
                
                if att_date > date.today():
                    errors.append(f"Row {idx}: Cannot mark future attendance ({att_date})")
                    error_count += 1
                    continue

                # Find student
                try:
                    student = Student.objects.get(email=email)
                except Student.DoesNotExist:
                    errors.append(f"Row {idx}: No student found with email {email}")
                    error_count += 1
                    continue

                # Mark attendance
                Attendance.objects.update_or_create(
                    student=student,
                    date=att_date,
                    defaults={'status': status}
                )
                success_count += 1

            except Exception as e:
                errors.append(f"Row {idx}: {str(e)}")
                error_count += 1

        return JsonResponse({
            'status': 'success' if success_count > 0 else 'error',
            'success_count': success_count,
            'error_count': error_count,
            'message': "\n".join(errors[:10]) + ("\n..." if len(errors) > 10 else "") if errors else "Import successful"
        })

    except Exception as e:
        return JsonResponse({'status': 'error', 'message': str(e)}, status=500)
