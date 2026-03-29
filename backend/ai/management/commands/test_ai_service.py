"""
Django management command to test AI services from CLI
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from ai.core.registry import AIServiceRegistry
import json

User = get_user_model()


class Command(BaseCommand):
    help = 'Test AI services from command line'
    
    def add_arguments(self, parser):
        parser.add_argument(
            'service_name',
            type=str,
            help='Name of the AI service (e.g., admin_assistant, attendance_insight)'
        )
        parser.add_argument(
            'query',
            type=str,
            nargs='?',
            default='',
            help='Query or input for the service'
        )
        parser.add_argument(
            '--user',
            type=str,
            default='admin',
            help='Username to run the query as (default: admin)'
        )
        parser.add_argument(
            '--list',
            action='store_true',
            help='List all available AI services'
        )
    
    def handle(self, *args, **options):
        # List services if requested
        if options['list']:
            services = AIServiceRegistry.list_services()
            self.stdout.write(self.style.SUCCESS('Available AI Services:'))
            for service in services:
                self.stdout.write(f"  - {service}")
            return
        
        service_name = options['service_name']
        query = options['query']
        username = options['user']
        
        # Get user
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            self.stdout.write(self.style.ERROR(f"User '{username}' not found"))
            return
        
        # Check if user is staff
        if not user.is_staff:
            self.stdout.write(self.style.ERROR(f"User '{username}' is not staff"))
            return
        
        # Get service
        try:
            service = AIServiceRegistry.get(service_name)
        except KeyError:
            self.stdout.write(self.style.ERROR(f"Service '{service_name}' not found"))
            self.stdout.write("Available services:")
            for s in AIServiceRegistry.list_services():
                self.stdout.write(f"  - {s}")
            return
        
        # Prepare input data
        if service_name == 'admin_assistant':
            input_data = {'query': query}
        elif service_name == 'attendance_insight':
            input_data = {
                'query_type': query or 'at_risk',
                'threshold': 75.0,
                'days': 30
            }
        elif service_name == 'document_qa':
            input_data = {
                'query': query or 'Which students have missing documents?'
            }
        elif service_name == 'lead_intelligence':
            input_data = {
                'query_type': query or 'prioritize'
            }
        elif service_name == 'accounts_advisor':
            input_data = {
                'query_type': query or 'pending_fees'
            }
        else:
            input_data = {'query': query}
        
        # Call service
        self.stdout.write(self.style.SUCCESS(f"\nCalling {service_name} service..."))
        self.stdout.write(f"User: {username}")
        self.stdout.write(f"Input: {json.dumps(input_data, indent=2)}\n")
        
        try:
            response = service.process(user, input_data)
            
            self.stdout.write(self.style.SUCCESS("Response:"))
            self.stdout.write(json.dumps(response, indent=2, default=str))
        
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"Error: {str(e)}"))
            import traceback
            traceback.print_exc()
