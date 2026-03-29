import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from django.contrib.auth.models import User, Group
from student.models import Student

def force_sync_passwords():
    student_group, _ = Group.objects.get_or_create(name='Student')
    students = Student.objects.all()
    count = 0

    print(f"Force syncing passwords for {students.count()} students...")

    for student in students:
        user = User.objects.filter(email=student.email).first()
        
        if not user:
            print(f"Creating user for {student.email}...")
            user = User.objects.create_user(
                username=student.email,
                email=student.email,
                password='student@123'
            )
        else:
            print(f"Updating password for existing user: {student.email}...")
            user.set_password('student@123')
            user.save()
        
        # Ensure user is in Student group
        if not user.groups.filter(name='Student').exists():
            user.groups.add(student_group)

        # Link student to user
        if student.user != user:
            student.user = user
            student.save()
            
        count += 1

    print(f"Successfully force-synced {count} Student accounts to 'student@123'.")

if __name__ == "__main__":
    force_sync_passwords()
