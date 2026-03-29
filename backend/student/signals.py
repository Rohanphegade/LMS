from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth.models import User, Group
from .models import Student

@receiver(post_save, sender=Student)
def create_student_user(sender, instance, created, **kwargs):
    if created and not instance.user:
        # Check if user already exists with this email
        user = User.objects.filter(email=instance.email).first()
        if not user:
            # Create a new user with email as username
            user = User.objects.create_user(
                username=instance.email,
                email=instance.email,
                password='student@123'
            )
            # Add to Student group
            student_group, _ = Group.objects.get_or_create(name='Student')
            user.groups.add(student_group)
        
        # Link student to user without triggering signals again
        Student.objects.filter(pk=instance.pk).update(user=user)
