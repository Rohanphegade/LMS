from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib import messages
from django.views.generic import ListView
from django.utils.decorators import method_decorator
from datetime import datetime, date
import calendar

import csv
from django.http import HttpResponse
from openpyxl import Workbook
from collections import defaultdict
from datetime import date

from student.models import Student
from accounts.utils import is_admin_or_manager
from .models import Attendance


# Student List View with Filters
@method_decorator([login_required, user_passes_test(is_admin_or_manager)], name='dispatch')
class AttendanceStudentListView(ListView):
    """
    Display paginated list of students with filtering options.
    
    Filters:
    - name: partial, case-insensitive search on full_name
    - course: exact match on course_name
    
    Pagination: 25 students per page
    
    Design Decision: Using CBV for cleaner pagination and filtering logic
    """
    model = Student
    template_name = 'attendance/student_list.html'
    context_object_name = 'students'
    paginate_by = 25
    
    def get_queryset(self):
        """Apply filters to student queryset"""
        queryset = Student.objects.all().order_by('full_name')
        
        # Name filter (case-insensitive, partial match)
        name_query = self.request.GET.get('name', '').strip()
        if name_query:
            queryset = queryset.filter(full_name__icontains=name_query)
        
        # Course filter (exact match)
        course_filter = self.request.GET.get('course', '').strip()
        if course_filter:
            queryset = queryset.filter(course_name=course_filter)
        
        return queryset
    
    def get_context_data(self, **kwargs):
        """Add filter values and course list to context"""
        context = super().get_context_data(**kwargs)
        
        # Preserve filter values for form
        context['name_query'] = self.request.GET.get('name', '')
        context['course_filter'] = self.request.GET.get('course', '')
        
        # Get all distinct courses for dropdown
        context['all_courses'] = Student.objects.values_list(
            'course_name', flat=True
        ).distinct().order_by('course_name')
        
        return context


# Student Attendance Calendar View
@login_required
@user_passes_test(is_admin_or_manager)
def student_attendance_view(request, student_id):
    """
    Display monthly calendar with attendance status for a specific student.
    
    Query Parameters:
    - year: Year to display (default: current year)
    - month: Month to display (default: current month)
    
    Calendar Color Coding:
    - Green background: Present
    - Red background: Absent
    - Gray background: Not marked
    
    Design Decision: Using FBV for complex calendar generation logic
    """
    student = get_object_or_404(Student, id=student_id)
    
    # Get year and month from query params (default to current)
    today = date.today()
    year = int(request.GET.get('year', today.year))
    month = int(request.GET.get('month', today.month))
    
    # Generate calendar grid (list of weeks, each week is list of days)
    cal = calendar.monthcalendar(year, month)
    month_name = calendar.month_name[month]
    
    # Fetch all attendance records for this student in this month
    attendances = Attendance.objects.filter(
        student=student,
        date__year=year,
        date__month=month
    ).values('date', 'status')
    
    # Create lookup dictionary {date: status} for O(1) access in template
    attendance_dict = {att['date']: att['status'] for att in attendances}
    
    # Calculate previous month
    if month == 1:
        prev_month, prev_year = 12, year - 1
    else:
        prev_month, prev_year = month - 1, year
    
    # Calculate next month
    if month == 12:
        next_month, next_year = 1, year + 1
    else:
        next_month, next_year = month + 1, year
    
    context = {
        'student': student,
        'calendar': cal,
        'year': year,
        'month': month,
        'month_name': month_name,
        'attendance_dict': attendance_dict,
        'prev_month': prev_month,
        'prev_year': prev_year,
        'next_month': next_month,
        'next_year': next_year,
        'today': today,
    }
    
    return render(request, 'attendance/student_attendance.html', context)


# Mark Attendance
@login_required
@user_passes_test(is_admin_or_manager)
def mark_attendance(request, student_id):
    """
    Create or update attendance record for a student on a specific date.
    
    POST Parameters:
    - date: Date in YYYY-MM-DD format
    - status: 'present' or 'absent'
    
    Validation:
    - Prevents marking future dates
    - Validates status values
    - Validates date format
    
    Redirects back to calendar view with success message.
    
    Design Decision: Using update_or_create for idempotent operations
    """
    if request.method != 'POST':
        return redirect('attendance_student_detail', student_id=student_id)
    
    student = get_object_or_404(Student, id=student_id)
    
    # Get form data
    date_str = request.POST.get('date')
    status = request.POST.get('status')
    
    # Validate inputs
    if not date_str or not status:
        messages.error(request, 'Date and status are required.')
        return redirect('attendance_student_detail', student_id=student_id)
    
    if status not in ['present', 'absent']:
        messages.error(request, 'Invalid status value.')
        return redirect('attendance_student_detail', student_id=student_id)
    
    try:
        attendance_date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        messages.error(request, 'Invalid date format.')
        return redirect('attendance_student_detail', student_id=student_id)
    
    # Prevent marking future attendance
    if attendance_date > date.today():
        messages.error(request, 'Cannot mark attendance for future dates.')
        return redirect('attendance_student_detail', student_id=student_id)
    
    # Create or update attendance (idempotent operation)
    attendance, created = Attendance.objects.update_or_create(
        student=student,
        date=attendance_date,
        defaults={'status': status}
    )
    
    # User-friendly success message
    if created:
        messages.success(
            request,
            f'Attendance marked as {status.title()} for {attendance_date.strftime("%B %d, %Y")}'
        )
    else:
        messages.success(
            request,
            f'Attendance updated to {status.title()} for {attendance_date.strftime("%B %d, %Y")}'
        )
    
    # Redirect back to calendar (preserve month/year in URL)
    return redirect(
        f'/attendance/student/{student_id}/?year={attendance_date.year}&month={attendance_date.month}'
    )



def build_attendance_matrix(attendances):
    """
    Returns:
    - dates: sorted list of unique dates
    - student_map: { student: { date: 'P'/'A' } }
    """
    student_map = defaultdict(dict)
    dates = set()

    for att in attendances:
        student_map[att.student][att.date] = (
            'P' if att.status.lower() == 'present' else 'A'
        )
        dates.add(att.date)

    return sorted(dates), student_map




# export single student csv
@login_required
@user_passes_test(is_admin_or_manager)
def export_student_attendance_csv(request, student_id):
    student = get_object_or_404(Student, id=student_id)

    attendances = Attendance.objects.filter(
        student=student
    ).order_by('date')

    response = HttpResponse(content_type='text/csv')
    response['Content-Disposition'] = (
        f'attachment; filename="{student.full_name}_attendance.csv"'
    )

    writer = csv.writer(response)

    # Student info
    writer.writerow(['Student Name', student.full_name])
    writer.writerow(['Course', student.course_name])
    writer.writerow([])

    # Table header
    writer.writerow(['Date', 'Day', 'Status'])

    present = absent = 0

    for att in attendances:
        writer.writerow([
            att.date.strftime('%Y-%m-%d'),
            att.date.strftime('%A'),
            att.status.title()
        ])

        if att.status == 'present':
            present += 1
        else:
            absent += 1

    writer.writerow([])
    writer.writerow(['Total Present', present])
    writer.writerow(['Total Absent', absent])

    return response



@login_required
@user_passes_test(is_admin_or_manager)
def export_student_attendance_excel(request, student_id):
    student = get_object_or_404(Student, id=student_id)

    attendances = Attendance.objects.filter(
        student=student
    ).order_by('date')

    wb = Workbook()
    ws = wb.active
    ws.title = "Attendance"

    # Student info
    ws.append(['Student Name', student.full_name])
    ws.append(['Course', student.course_name])
    ws.append([])

    # Table header
    ws.append(['Date', 'Day', 'Status'])

    present = absent = 0

    for att in attendances:
        ws.append([
            att.date.strftime('%Y-%m-%d'),
            att.date.strftime('%A'),
            att.status.title()
        ])

        if att.status == 'present':
            present += 1
        else:
            absent += 1

    ws.append([])
    ws.append(['Total Present', present])
    ws.append(['Total Absent', absent])

    # Auto column width (professional look)
    for col in ws.columns:
        max_length = max(len(str(cell.value)) if cell.value else 0 for cell in col)
        ws.column_dimensions[col[0].column_letter].width = max_length + 2

    response = HttpResponse(
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    )
    response['Content-Disposition'] = (
        f'attachment; filename="{student.full_name}_attendance.xlsx"'
    )

    wb.save(response)
    return response




# export single student excel
@login_required
@user_passes_test(is_admin_or_manager)
def export_course_attendance_excel(request):
    course = request.GET.get('course')

    qs = Attendance.objects.select_related('student')
    if course:
        qs = qs.filter(student__course_name=course)

    qs = qs.order_by('date', 'student__full_name')

    dates, student_map = build_attendance_matrix(qs)

    wb = Workbook()
    ws = wb.active
    ws.title = "Attendance"

    # -------- NO DATA CASE --------
    if not dates:
        ws.append(["No attendance records found"])
        response = HttpResponse(
            content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        )
        filename = f"{course}_attendance.xlsx" if course else "all_students_attendance.xlsx"
        response["Content-Disposition"] = f'attachment; filename="{filename}"'
        wb.save(response)
        return response

    # -------- HEADER ROW 1 : MONTHS --------
    ws.append(["", ""])

    month_labels = [d.strftime("%b-%y") for d in dates]
    ws.append(["", ""] + month_labels)

    # -------- MERGE MONTH CELLS SAFELY --------
    col = 3
    start_col = col
    last_month = month_labels[0]

    for i, label in enumerate(month_labels):
        if label != last_month:
            ws.merge_cells(
                start_row=2,
                start_column=start_col,
                end_row=2,
                end_column=col - 1
            )
            start_col = col
            last_month = label
        col += 1

    ws.merge_cells(
        start_row=2,
        start_column=start_col,
        end_row=2,
        end_column=col - 1
    )

    # -------- HEADER ROW 3 : DATES --------
    ws.append(
        ["Student Name", "Course"]
        + [d.strftime("%Y-%m-%d") for d in dates]
        + ["Total Present", "Total Absent"]
    )

    # -------- DATA --------
    for student, record in student_map.items():
        present = absent = 0
        row = [student.full_name, student.course_name]

        for d in dates:
            val = record.get(d, "")
            row.append(val)
            if val == "P":
                present += 1
            elif val == "A":
                absent += 1

        row.extend([present, absent])
        ws.append(row)

    # -------- COLUMN WIDTH --------
    for col_cells in ws.columns:
        ws.column_dimensions[col_cells[0].column_letter].width = 15

    response = HttpResponse(
        content_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )
    filename = f"{course}_attendance.xlsx" if course else "all_students_attendance.xlsx"
    response["Content-Disposition"] = f'attachment; filename="{filename}"'
    wb.save(response)
    return response








# 
@login_required
@user_passes_test(is_admin_or_manager)
def export_course_attendance_csv(request):
    course = request.GET.get('course')

    qs = Attendance.objects.select_related('student')
    if course:
        qs = qs.filter(student__course_name=course)

    qs = qs.order_by('date', 'student__full_name')

    dates, student_map = build_attendance_matrix(qs)

    response = HttpResponse(content_type='text/csv')
    filename = f"{course}_attendance.csv" if course else "all_students_attendance.csv"
    response['Content-Disposition'] = f'attachment; filename="{filename}"'

    writer = csv.writer(response)

    # -------- NO DATA --------
    if not dates:
        writer.writerow(["No attendance records found"])
        return response

    # -------- ROW 1 : MONTHS --------
    writer.writerow(
        ["", ""] + [d.strftime("%b-%y") for d in dates]
    )

    # -------- ROW 2 : DATES --------
    writer.writerow(
        ["Student Name", "Course"] + [d.strftime("%Y-%m-%d") for d in dates]
    )

    # -------- DATA --------
    for student, record in student_map.items():
        row = [student.full_name, student.course_name]
        for d in dates:
            row.append(record.get(d, ""))
        writer.writerow(row)

    return response
