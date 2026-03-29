import os
from django.conf import settings
from django.http import HttpResponse, JsonResponse
from django.template.loader import get_template
from django.views.decorators.csrf import csrf_exempt
from fpdf import FPDF
from io import BytesIO
import json
from datetime import datetime
from student.models import Student
from .models import IssuedCertificate
from accounts.utils import is_admin_or_manager
from django.contrib.auth.decorators import login_required, user_passes_test

@csrf_exempt
@login_required
@user_passes_test(is_admin_or_manager)
def api_generate_certificate(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'POST method required'}, status=405)

    try:
        data = json.loads(request.body)
        student_name = data.get('student_name')
        course_name = data.get('course_name', 'Student Management Training')
        duration = data.get('duration', '3 Months')
        certificate_id = data.get('certificate_id')
        start_date_str = data.get('start_date')
        end_date_str = data.get('end_date')

        if not all([student_name, course_name, duration, certificate_id, start_date_str, end_date_str]):
            return JsonResponse({'error': 'All fields are required, including the Certificate ID.'}, status=400)

        # 2. Get Student Data (Try ID, then try Name)
        student = None
        student_id = data.get('student_id')
        form_name = data.get('student_name')

        if student_id:
            try:
                student = Student.objects.get(id=student_id)
            except Student.DoesNotExist:
                try:
                    student = Student.objects.get(user_id=student_id)
                except Student.DoesNotExist:
                    pass

        # If still no student, try searching by the FULL NAME (matching the frontend form)
        if not student and form_name:
            try:
                # Use iexact for case-insensitive matching
                student = Student.objects.get(full_name__iexact=form_name)
            except (Student.DoesNotExist, Student.MultipleObjectsReturned):
                # If name search fails or is ambiguous, we'll manually use the form_name
                student_name = form_name
        
        if student:
            student_name = student.full_name
        elif form_name:
            student_name = form_name
        else:
            return JsonResponse({'error': 'Please provide either a Student ID or a Student Name.'}, status=400)

        # 3. Create/Get Certificate Record
        # Use filter().first() to avoid the "MultipleObjectsReturned" error if duplicates exist
        certificate = IssuedCertificate.objects.filter(
            student_name=student_name,
            course_name=course_name
        ).last()

        if not certificate:
            certificate = IssuedCertificate.objects.create(
                student_name=student_name,
                course_name=course_name,
                certificate_id=certificate_id,
                duration=duration if duration else '03 MONTHS',
                start_date=datetime.strptime(start_date_str, '%Y-%m-%d').date(),
                end_date=datetime.strptime(end_date_str, '%Y-%m-%d').date()
            )
        cert_id = certificate.certificate_id
        # Format: DD/MM/YYYY to DD/MM/YYYY
        start_fmt = datetime.strptime(start_date_str, '%Y-%m-%d').strftime('%d/%m/%Y')
        end_fmt   = datetime.strptime(end_date_str,   '%Y-%m-%d').strftime('%d/%m/%Y')
        date_range = f"{start_fmt} to {end_fmt}"

        # 4. Premium Design Implementation (Matches Target Image 2)
        pdf = FPDF(orientation='L', unit='mm', format='A4')
        pdf.add_page()
        pdf.set_auto_page_break(False)  # Never overflow onto a second/third page
        
        # A4 Landscape: 297mm x 210mm
        
        # --- DRAW BACKGROUND GRADIENT (top: bright blue → bottom: deep navy) ---
        # Simulate gradient by drawing 210 thin 1mm horizontal strips
        top_r, top_g, top_b = 0, 136, 204     # #0088CC — bright blue (top)
        bot_r, bot_g, bot_b = 0, 20, 102      # #001466 — deep navy  (bottom)
        steps = 210
        for i in range(steps):
            t = i / steps
            r = int(top_r + (bot_r - top_r) * t)
            g = int(top_g + (bot_g - top_g) * t)
            b = int(top_b + (bot_b - top_b) * t)
            pdf.set_fill_color(r, g, b)
            pdf.rect(0, i, 297, 1.5, 'F')

        
        # --- DRAW ROUNDED WHITE BORDER ---
        pdf.set_draw_color(255, 255, 255) # White
        pdf.set_line_width(0.8)
        # In fpdf2 2.8.x+, use rect(round_corners=True)
        pdf.rect(5, 5, 287, 200, round_corners=True, corner_radius=5, style='D')

        # --- HEADER: SimpleSphere logo image (top-left) ---
        logo_path = os.path.join(settings.BASE_DIR, 'static', 'images', 'certificates', 'horizontal (2).png')
        if os.path.exists(logo_path):
            # Place logo at top-left; h=22mm, w=0 lets fpdf auto-scale width to keep aspect ratio
            pdf.image(logo_path, x=10, y=8, w=0, h=22)
        
        # ISO Badge (Top Right) — smaller
        pdf.set_font("Helvetica", "B", 8)
        pdf.set_fill_color(255, 255, 255)
        pdf.set_text_color(0, 51, 102)
        pdf.rect(234, 16, 50, 8, round_corners=True, corner_radius=2, style='DF')
        pdf.set_xy(234, 16)
        pdf.cell(50, 8, "ISO 9001:2015 Certified", 0, 0, 'C')
        # --- MAIN TITLE ---
        pdf.set_text_color(255, 255, 255)
        pdf.set_font("Helvetica", "B", 32)
        pdf.set_xy(0, 38)
        pdf.cell(297, 18, "CERTIFICATE OF COMPLETION", 0, 1, 'C')

        # --- COURSE SUBTITLE (below title, like reference image) ---
        # e.g. "03 MONTHS - PYTHON INDUSTRIAL TRAINING AND INTERNSHIP"
        subtitle = f"{data.get('duration', '').upper()} - {course_name.upper()}"
        pdf.set_font("Helvetica", "B", 18)
        pdf.set_xy(20, 58)
        pdf.multi_cell(257, 7, subtitle, 0, 'C')


        # --- BODY SECTION ---
        # "This is to certify that"
        pdf.set_font("Helvetica", "", 14)
        pdf.set_text_color(255, 255, 255)
        pdf.set_xy(0, 80)
        pdf.cell(297, 10, "This is to certify that", 0, 1, 'C')

        # Recipient name — large, bold
        pdf.set_font("Helvetica", "B", 30)
        pdf.set_xy(0, 92)
        pdf.cell(297, 14, student_name, 0, 1, 'C')

        # Completion line
        pdf.set_font("Helvetica", "", 13)
        pdf.set_xy(0, 110)
        pdf.cell(297, 10, f"has successfully completed the {course_name}", 0, 1, 'C')

        # --- DETAILS SECTION (anchored at y=138) ---
        pdf.set_font("Helvetica", "", 13)

        # Left column — Duration & Provider
        pdf.set_xy(20, 132)
        pdf.cell(120, 9, f"Duration : {data.get('duration', '03 MONTHS')}", 0, 1, 'L')
        pdf.set_x(20)
        pdf.cell(120, 9, "Provider : Simplesphere Technologies", 0, 0, 'L')

        # Right column — Date & Certificate ID (aligned with left column)
        pdf.set_xy(205, 132)
        pdf.cell(205, 9, f"Date : {date_range}", 0, 1, 'L')
        pdf.set_x(205)
        pdf.cell(205, 9, f"Certificate ID : {cert_id}", 0, 0, 'L')

        # --- VALIDATE URL (centred, above signature line) ---
        pdf.set_font("Helvetica", "", 11)
        pdf.set_xy(0, 168)
        pdf.cell(297, 8, "Validate at : learn.simplesphere.in/certificates", 0, 1, 'C')

        # --- SIGNATURE BLOCK (bottom-right) ---
        pdf.set_draw_color(255, 255, 255)
        pdf.set_line_width(0.5)
        # Horizontal line above the name
        pdf.line(215, 178, 275, 178)

        pdf.set_xy(215, 180)
        pdf.set_font("Helvetica", "B", 13)
        pdf.set_text_color(255, 255, 255)
        pdf.cell(60, 6, "Pavan Shimpi", 0, 1, 'C')
        pdf.set_x(215)
        pdf.set_font("Helvetica", "", 11)
        pdf.cell(60, 5, "CEO & Director", 0, 1, 'C')

        # --- BOTTOM WHITE BADGE (right side only, matching reference image) ---
        # White strip from x=157 to x=292 (right ~45% of the certificate)
        bar_x = 157
        bar_y = 200
        bar_w = 135   # ends at x=292 (inside the border at x=5+287=292)
        bar_h = 7
        pdf.set_fill_color(255, 255, 255)
        pdf.rect(bar_x, bar_y, bar_w, bar_h, 'F')
        pdf.set_text_color(0, 30, 100)
        pdf.set_font("Helvetica", "B", 8)
        # "Certificate ID : [value]  |  Issued : [value]" centred inside the white strip
        pdf.set_xy(bar_x, bar_y)
        pdf.cell(bar_w, bar_h, f"  Certificate ID : {cert_id}    |    Issued : {end_fmt}  ", 0, 0, 'C')

        # 5. Final Output Generation
        from django.http import FileResponse
        try:
            pdf_bytes = pdf.output()
            # Wrap bytes in BytesIO for FileResponse
            buffer = BytesIO(pdf_bytes)
            print(f"DEBUG: Premium PDF generated successfully. Size: {len(pdf_bytes)} bytes")

            response = FileResponse(buffer, content_type='application/pdf')
            response['Content-Disposition'] = f'attachment; filename="Certificate_{cert_id}.pdf"'
            
            return response
        except Exception as output_err:
            print(f"ERROR during pdf.output(): {str(output_err)}")
            raise output_err

    except Exception as e:
        import traceback
        full_trace = traceback.format_exc()
        print(f"CRITICAL ERROR:\n{full_trace}") 
        return JsonResponse({'error': str(e), 'trace': full_trace}, status=500)
