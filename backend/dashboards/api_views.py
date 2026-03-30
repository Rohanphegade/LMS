"""
Lightweight JSON API views for the React frontend.
These sit alongside the existing Django HTML template views.
"""
import json
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.contrib.auth import authenticate, login, logout
from django.views.decorators.csrf import csrf_exempt
from django.db.models import Sum, Count, Q
from django.db.models.functions import TruncMonth
from django.core.paginator import Paginator
from student.models import Student, Lead
from documents.models import Document
from django.contrib.auth.decorators import login_required
import requests
import datetime
from django.conf import settings
from django.contrib.auth.models import User, Group
from accounts.utils import is_student, is_admin_or_manager, is_staff


@csrf_exempt
@require_http_methods(["POST"])
def api_login(request):
    """Authenticate user via JSON POST, return session cookie on success."""
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    username_input = data.get('username', '').strip()
    password = data.get('password', '')

    if not username_input or not password:
        return JsonResponse({'error': 'Username and password are required.'}, status=400)

    # 1. Try direct authentication (username)
    user = authenticate(username=username_input, password=password)

    # 2. If it failed, try as email
    if not user and '@' in username_input:
        try:
            from django.contrib.auth.models import User
            user_by_email = User.objects.get(email__iexact=username_input)
            user = authenticate(username=user_by_email.username, password=password)
        except (User.DoesNotExist, User.MultipleObjectsReturned):
            pass

    if user:
        if not user.is_active:
            print(f"LOGIN FAILED: User '{username_input}' is inactive.")
            return JsonResponse({'error': 'Your account is disabled.'}, status=403)
            
        # Determine must_change_password
        must_change_password = False
        try:
            if hasattr(user, 'student_profile'):
                must_change_password = not user.student_profile.has_changed_password
        except Exception:
            pass

        login(request, user)
        print(f"LOGIN SUCCESS: User '{user.username}' (authenticated via '{username_input}')")
        return JsonResponse({
            'success': True,
            'user': {
                'username': user.username,
                'full_name': user.get_full_name() or user.username,
                'is_superuser': user.is_superuser,
                'role': 'Super Admin' if user.is_superuser else (
                    'Manager' if user.groups.filter(name='Manager').exists() else (
                        'Student' if user.groups.filter(name='Student').exists() else 'Staff'
                    )
                ),
                'is_student': user.groups.filter(name='Student').exists(),
                'must_change_password': must_change_password
            }
        })
    else:
        # Final check: Does the user even exist?
        from django.contrib.auth.models import User
        user_by_uname = User.objects.filter(username=username_input).first()
        user_by_email = User.objects.filter(email__iexact=username_input).first()
        
        target_user = user_by_uname or user_by_email
        
        if target_user:
            print(f"LOGIN FAILED: User found but password was INCORRECT for '{username_input}'. Use 'student@123' for students.")
        else:
            print(f"LOGIN FAILED: No user found for '{username_input}'. Check if the email matches a student record.")
        
        return JsonResponse({'error': 'Invalid username or password.'}, status=401)


@csrf_exempt
@require_http_methods(["POST"])
def api_google_login(request):
    """Verify Google token, find or create user, and log them in."""
    try:
        data = json.loads(request.body)
        access_token = data.get('access_token')
        
        if not access_token:
            return JsonResponse({'error': 'Access token is required.'}, status=400)

        # 1. Verify with Google's userinfo endpoint
        google_res = requests.get(
            'https://www.googleapis.com/oauth2/v3/userinfo',
            params={'access_token': access_token}
        )
        
        if not google_res.ok:
            return JsonResponse({'error': 'Invalid or expired Google token.'}, status=401)
        
        user_info = google_res.json()
        email = user_info.get('email', '').strip().lower()
        full_name = user_info.get('name', '').strip()

        if not email:
            return JsonResponse({'error': 'Email not provided by Google.'}, status=400)

        # 2. Find or create the user
        user = User.objects.filter(email__iexact=email).first()
        is_new_user = False
        
        if not user:
            # Create a new user
            username = email
            user = User.objects.create_user(username=username, email=email)
            if ' ' in full_name:
                user.first_name, user.last_name = full_name.split(' ', 1)
            else:
                user.first_name = full_name
            user.save()
            
            # Add to Student group by default
            student_group, _ = Group.objects.get_or_create(name='Student')
            user.groups.add(student_group)
            is_new_user = True

        # 3. Handle Student Profile
        from student.models import Student
        student_profile = Student.objects.filter(user=user).first()
        if not student_profile and user.groups.filter(name='Student').exists():
            # Create a student record if missing
            student_profile = Student.objects.create(
                user=user,
                full_name=full_name or user.username,
                email=email,
                admission_date=datetime.date.today(),
                total_fees=0,
                status='active',
                has_changed_password=True  # Google users don't need to change password
            )
        elif student_profile:
            # Ensure Google users don't see the change password prompt
            student_profile.has_changed_password = True
            student_profile.save()

        # 4. Log the user in
        login(request, user)
        
        return JsonResponse({
            'success': True,
            'is_new': is_new_user,
            'user': {
                'username': user.username,
                'full_name': user.get_full_name() or user.username,
                'is_superuser': user.is_superuser,
                'role': 'Super Admin' if user.is_superuser else (
                    'Manager' if user.groups.filter(name='Manager').exists() else (
                        'Student' if user.groups.filter(name='Student').exists() else 'Staff'
                    )
                ),
                'is_student': user.groups.filter(name='Student').exists(),
                'must_change_password': False
            }
        })

    except Exception as e:
        print(f"GOOGLE LOGIN ERROR: {str(e)}")
        return JsonResponse({'error': f"Internal server error: {str(e)}"}, status=500)


@login_required
@require_http_methods(["POST", "GET"])
def api_logout(request):
    """Log the current user out, destroy session."""
    logout(request)
    return JsonResponse({'success': True})


@require_http_methods(["GET"])
def api_me(request):
    """Return the currently logged-in user information."""
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)
    
    user = request.user
    role = 'Staff'
    if user.is_superuser:
        role = 'Super Admin'
    elif user.groups.filter(name='Manager').exists():
        role = 'Manager'
    elif user.groups.filter(name='Student').exists():
        role = 'Student'
    elif user.groups.filter(name='Staff').exists():
        role = 'Staff'

    # Robust check for student status and password change requirement
    is_student_user = user.groups.filter(name='Student').exists()
    must_change_password = False
    
    try:
        if hasattr(user, 'student_profile'):
            must_change_password = not user.student_profile.has_changed_password
    except Exception:
        pass

    return JsonResponse({
        'username': user.username,
        'full_name': user.get_full_name() or user.username,
        'is_superuser': user.is_superuser,
        'role': role,
        'is_student': is_student_user,
        'must_change_password': must_change_password
    })


@csrf_exempt
@require_http_methods(["POST"])
def api_change_password(request):
    """Change the currently logged-in user's password."""
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)
    
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    
    old_password = data.get('old_password')
    new_password = data.get('new_password')
    
    if not old_password or not new_password:
        return JsonResponse({'error': 'Both old and new passwords are required.'}, status=400)
    
    user = request.user
    if not user.check_password(old_password):
        return JsonResponse({'error': 'Incorrect current password.'}, status=400)
    
    from django.core.exceptions import ValidationError
    from django.contrib.auth.password_validation import validate_password
    
    try:
        validate_password(new_password, user)
    except ValidationError as e:
        return JsonResponse({'error': e.messages[0]}, status=400)
    
    user.set_password(new_password)
    user.save()
    
    # If student, update has_changed_password flag
    if hasattr(user, 'student_profile'):
        student_profile = user.student_profile
        student_profile.has_changed_password = True
        student_profile.save()

    # Update the session to prevent logout after password change
    from django.contrib.auth import update_session_auth_hash
    update_session_auth_hash(request, user)
    
    return JsonResponse({'success': True, 'message': 'Password changed successfully.'})


@require_http_methods(["GET"])
def api_dashboard_stats(request):
    """Return dashboard statistics to match Django home.html context."""
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)

    user = request.user
    is_student_user = is_student(user)
    is_admin = is_admin_or_manager(user)

    if is_student_user:
        try:
            student = user.student_profile
            # Personal stats for the student
            return JsonResponse({
                'is_student': True,
                'total_students': 1,
                'total_leads': 0,
                'total_documents': student.documents.count(),
                'total_fees': float(student.total_fees),
                'paid_fees': float(student.paid_fees),
                'pending_fees': float(student.remaining_fees),
                'admission_labels': [student.admission_date.strftime('%b %Y')] if student.admission_date else [],
                'admission_data': [1],
                'status_labels': ['Active' if student.status == 'active' else 'Completed'],
                'status_data': [1],
                'top_courses': [{'course_name': student.course_name, 'count': 1}],
                'recent_students': [{
                    'full_name': student.full_name,
                    'course_name': student.course_name,
                    'status': student.status,
                    'admission_date': student.admission_date.strftime('%b %d') if student.admission_date else '—'
                }],
            })
        except Exception as e:
            return JsonResponse({'error': f'Student profile not found: {str(e)}'}, status=404)

    # 1. Basic Counts
    # If not admin/manager, they should only see their assigned data (if any)
    # For now, staff sees all students/leads/docs too, but counts are separate
    total_students = Student.objects.count()
    total_leads = Lead.objects.count()
    total_documents = Document.objects.count()
    
    # If student, shouldn't reach here normally due to block above, but for safety:
    if is_student_user:
        try:
            student = user.student_profile
            total_students = 1
            total_leads = 0
            total_documents = student.documents.count()
        except: pass

    # 2. Fees Data
    fees_data = Student.objects.aggregate(
        total=Sum('total_fees'),
        paid=Sum('paid_fees'),
        pending=Sum('remaining_fees')
    )
    total_fees = float(fees_data['total'] or 0)
    paid_fees = float(fees_data['paid'] or 0)
    pending_fees = float(fees_data['pending'] or 0)

    # 3. Monthly Admissions (Bar Chart)
    monthly_admissions = Student.objects.annotate(
        month=TruncMonth('admission_date')
    ).values('month').annotate(count=Count('id')).order_by('month')

    admission_labels = []
    admission_data = []
    for entry in monthly_admissions:
        if entry['month']:
            admission_labels.append(entry['month'].strftime('%b %Y'))
            admission_data.append(entry['count'])

    # 4. Student Status Distribution
    status_counts = Student.objects.filter(
        status__in=['active', 'completed']
    ).values('status').annotate(count=Count('id'))

    counts_dict = {item['status']: item['count'] for item in status_counts}
    status_labels = ['Active', 'Completed']
    status_data = [counts_dict.get('active', 0), counts_dict.get('completed', 0)]

    # 5. Top courses by student count
    top_courses = list(
        Student.objects.values('course_name')
        .annotate(count=Count('id'))
        .order_by('-count')[:5]
    )

    # 6. Recent Students
    recent_students = list(
        Student.objects.order_by('-admission_date')[:5]
        .values('full_name', 'course_name', 'status', 'admission_date')
    )
    for s in recent_students:
        if s['admission_date']:
            s['admission_date'] = s['admission_date'].strftime('%b %d')

    return JsonResponse({
        'is_student': False,
        'total_students': total_students,
        'total_leads': total_leads,
        'total_documents': total_documents,
        'total_fees': total_fees,
        'paid_fees': paid_fees,
        'pending_fees': pending_fees,
        'admission_labels': admission_labels,
        'admission_data': admission_data,
        'status_labels': status_labels,
        'status_data': status_data,
        'top_courses': top_courses,
        'recent_students': recent_students,
    })
@require_http_methods(["GET"])
def api_account_list(request):
    """
    JSON API for the Accounts/Fees list page.
    Matches the functionality of the existing account_list HTML view.
    """
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Not authenticated'}, status=401)

    if is_student(request.user):
        students = Student.objects.filter(user=request.user)
    else:
        students = Student.objects.all()

    # Filters
    name_query = request.GET.get('name', '').strip()
    course_filter = request.GET.get('course', '').strip()
    status_filter = request.GET.get('status', '').strip() # e.g. 'pending'

    if name_query:
        students = students.filter(Q(full_name__icontains=name_query) | Q(email__icontains=name_query))
    
    if course_filter:
        students = students.filter(course_name=course_filter)
        
    if status_filter == 'pending':
        students = students.filter(remaining_fees__gt=0)
    elif status_filter == 'paid':
        students = students.filter(remaining_fees=0)

    # Stats for the aggregate info
    stats = students.aggregate(
        total=Sum('total_fees'),
        paid=Sum('paid_fees'),
        pending=Sum('remaining_fees')
    )

    # Courses for the dropdown
    all_courses = list(Student.objects.values_list('course_name', flat=True).distinct().order_by('course_name'))

    # Pagination
    paginator = Paginator(students, 10)
    try:
        page_number = int(request.GET.get('page', 1))
    except ValueError:
        page_number = 1
    page_obj = paginator.get_page(page_number)

    # Serialization
    data = []
    for s in page_obj:
        data.append({
            'id': s.id,
            'full_name': s.full_name,
            'email': s.email,
            'course_name': s.course_name,
            'total_fees': float(s.total_fees),
            'paid_fees': float(s.paid_fees),
            'remaining_fees': float(s.remaining_fees),
            'status': 'paid' if s.remaining_fees == 0 else 'pending'
        })

    return JsonResponse({
        'accounts': data,
        'stats': {
            'total': float(stats['total'] or 0),
            'paid': float(stats['paid'] or 0),
            'pending': float(stats['pending'] or 0)
        },
        'courses': all_courses,
        'pagination': {
            'current_page': page_obj.number,
            'num_pages': paginator.num_pages,
            'has_next': page_obj.has_next(),
            'has_previous': page_obj.has_previous(),
            'total_count': paginator.count
        }
    })

@csrf_exempt
@require_http_methods(["GET", "POST", "DELETE"])
def api_manage_users(request, user_id=None):
    """
    List, create or delete Users (Managers/Staff). 
    Restricted to Super Admins only.
    """
    from django.contrib.auth.models import User, Group
    
    if not request.user.is_authenticated or not request.user.is_superuser:
        return JsonResponse({'error': 'Super Admin access required.'}, status=403)

    if request.method == "GET":
        # Get all users who are NOT students (we only want office personnel)
        users = User.objects.exclude(groups__name='Student').order_by('-date_joined')
        data = []
        for u in users:
            role = 'Staff'
            if u.is_superuser:
                role = 'Super Admin'
            elif u.groups.filter(name='Manager').exists():
                role = 'Manager'
            
            data.append({
                'id': u.id,
                'username': u.username,
                'email': u.email,
                'full_name': u.get_full_name() or u.username,
                'role': role,
                'date_joined': u.date_joined.strftime('%b %d, %Y')
            })
        return JsonResponse({'users': data})

    elif request.method == "POST":
        try:
            body = json.loads(request.body)
            username = body.get('username', '').strip()
            password = body.get('password', '').strip()
            email = body.get('email', '').strip()
            full_name = body.get('full_name', '').strip()
            role_name = body.get('role', 'Manager').strip() # Default to Manager

            if not username or not password:
                return JsonResponse({'error': 'Username and password are required.'}, status=400)

            if User.objects.filter(username=username).exists():
                return JsonResponse({'error': f"User '{username}' already exists."}, status=400)

            # Create User
            new_user = User.objects.create_user(username=username, password=password, email=email)
            if ' ' in full_name:
                first, last = full_name.split(' ', 1)
                new_user.first_name = first
                new_user.last_name = last
            else:
                new_user.first_name = full_name
            new_user.save()

            # Assign Group
            group_obj, _ = Group.objects.get_or_create(name=role_name)
            new_user.groups.add(group_obj)

            # If student, handle profile (optional, but good for consistency)
            if role_name == 'Student':
                from student.models import Student
                import datetime
                Student.objects.get_or_create(
                    user=new_user,
                    defaults={
                        'full_name': full_name or username,
                        'email': email or f"{username}@example.com",
                        'admission_date': datetime.date.today(),
                        'total_fees': 0,
                        'phone': '0000000000'
                    }
                )

            return JsonResponse({'success': True, 'message': f'User {username} created as {role_name}.'})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

    elif request.method == "DELETE":
        if not user_id:
            return JsonResponse({'error': 'User ID required for deletion.'}, status=400)
        
        try:
            target_user = User.objects.get(id=user_id)
            if target_user.is_superuser:
                return JsonResponse({'error': 'Cannot delete a Super Admin.'}, status=403)
            
            username = target_user.username
            target_user.delete()
            return JsonResponse({'success': True, 'message': f'User {username} deleted successfully.'})
        except User.DoesNotExist:
            return JsonResponse({'error': 'User not found.'}, status=404)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def api_register(request):
    """Student self-registration via JSON POST."""
    from django.contrib.auth.models import User, Group
    from student.models import Student
    import datetime
    
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    full_name = data.get('full_name', '').strip()
    email = data.get('email', '').strip().lower()
    phone = data.get('phone', '').strip()
    course_name = data.get('course_name', '').strip()
    password = data.get('password', '')

    if not all([full_name, email, phone, course_name, password]):
        return JsonResponse({'error': 'All fields are required.'}, status=400)

    if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
        return JsonResponse({'error': 'A user with this email already exists.'}, status=400)

    try:
        # Create User
        user = User.objects.create_user(username=email, email=email, password=password)
        if ' ' in full_name:
            first, last = full_name.split(' ', 1)
            user.first_name = first
            user.last_name = last
        else:
            user.first_name = full_name
        user.save()

        # Add to Student group
        student_group, _ = Group.objects.get_or_create(name='Student')
        user.groups.add(student_group)

        # Create Student Profile
        student = Student.objects.create(
            user=user,
            full_name=full_name,
            email=email,
            phone=phone,
            course_name=course_name,
            admission_date=datetime.date.today(),
            total_fees=0,
            status='active',
            has_changed_password=True
        )
        
        # Automatically log the user in after registration
        login(request, user)

        return JsonResponse({
            'success': True,
            'message': 'Registration successful!',
            'user': {
                'username': user.username,
                'full_name': full_name,
                'role': 'Student',
                'is_student': True,
                'must_change_password': False
            }
        })
    except Exception as e:
        if 'user' in locals():
            user.delete()
        return JsonResponse({'error': f'Registration failed: {str(e)}'}, status=500)
