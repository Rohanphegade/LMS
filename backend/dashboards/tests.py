from django.test import TestCase
from django.urls import reverse
from django.contrib.auth.models import User, Group
from student.models import Student

class DashboardTests(TestCase):

    def setUp(self):
        # Create Manager group if missing
        manager_group, _ = Group.objects.get_or_create(name="Manager")

        # Create user
        self.user = User.objects.create_user(
            username="testuser",
            password="testpass123",
            is_staff=True
        )

        # Assign Manager role
        self.user.groups.add(manager_group)
        self.user.save()

        # Login
        self.client.login(username="testuser", password="testpass123")

        # Required data for dashboards
        Student.objects.create(
            full_name="Test Student",
            email="test@test.com",
            phone="1234567890",
            course_name="Test Course",
            total_fees=1000,
            paid_fees=500,
            admission_date="2023-01-01"
        )

    def test_dashboard_home_status_code(self):
        response = self.client.get(reverse('dashboard'), follow=True)
        self.assertEqual(response.status_code, 200)

    def test_dashboard_documents_status_code(self):
        response = self.client.get(reverse('dashboard_documents'), follow=True)
        self.assertEqual(response.status_code, 200)

    def test_dashboard_accounts_status_code(self):
        response = self.client.get(reverse('dashboard_accounts'), follow=True)
        self.assertEqual(response.status_code, 200)
