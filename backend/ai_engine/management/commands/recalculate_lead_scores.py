"""
Django Management Command: Recalculate Lead Scores

This command recalculates the AI score and priority for all existing leads
in the database. Useful for:
- Backfilling scores after initial deployment
- Refreshing scores after algorithm updates
- Batch processing after data imports

Usage:
    python manage.py recalculate_lead_scores
    
Options:
    --force: Recalculate even for leads that already have scores
"""

from django.core.management.base import BaseCommand
from django.db import transaction
from student.models import Lead
from ai_engine.services.lead_scoring import update_lead_priority


class Command(BaseCommand):
    help = 'Recalculate AI scores and priorities for all leads'

    def add_arguments(self, parser):
        parser.add_argument(
            '--force',
            action='store_true',
            help='Recalculate scores even if they already exist',
        )

    def handle(self, *args, **options):
        force = options['force']
        
        # Get all leads
        leads = Lead.objects.all()
        total_leads = leads.count()
        
        if total_leads == 0:
            self.stdout.write(self.style.WARNING('No leads found in database.'))
            return
        
        self.stdout.write(f'Found {total_leads} leads to process...')
        
        updated_count = 0
        skipped_count = 0
        error_count = 0
        
        # Process each lead with transaction for safety
        for lead in leads:
            try:
                # Skip if already has score and not forcing
                if not force and lead.lead_score > 0:
                    skipped_count += 1
                    continue
                
                # Calculate new score and priority
                score, priority = update_lead_priority(lead)
                
                # Update using queryset to avoid signal trigger
                Lead.objects.filter(pk=lead.pk).update(
                    lead_score=score,
                    priority=priority
                )
                
                updated_count += 1
                
                # Show progress every 10 leads
                if updated_count % 10 == 0:
                    self.stdout.write(f'Processed {updated_count} leads...')
                    
            except Exception as e:
                error_count += 1
                self.stdout.write(
                    self.style.ERROR(f'Error processing lead {lead.pk} ({lead.full_name}): {str(e)}')
                )
        
        # Summary
        self.stdout.write(self.style.SUCCESS('\n' + '='*50))
        self.stdout.write(self.style.SUCCESS('Recalculation Complete!'))
        self.stdout.write(self.style.SUCCESS('='*50))
        self.stdout.write(f'Total Leads: {total_leads}')
        self.stdout.write(self.style.SUCCESS(f'Updated: {updated_count}'))
        
        if skipped_count > 0:
            self.stdout.write(self.style.WARNING(f'Skipped: {skipped_count} (use --force to recalculate)'))
        
        if error_count > 0:
            self.stdout.write(self.style.ERROR(f'Errors: {error_count}'))
        
        # Show priority distribution
        self.stdout.write('\n' + '='*50)
        self.stdout.write('Priority Distribution:')
        self.stdout.write('='*50)
        
        high_count = Lead.objects.filter(priority='high').count()
        medium_count = Lead.objects.filter(priority='medium').count()
        low_count = Lead.objects.filter(priority='low').count()
        
        self.stdout.write(self.style.ERROR(f'🔴 High Priority: {high_count}'))
        self.stdout.write(self.style.WARNING(f'🟡 Medium Priority: {medium_count}'))
        self.stdout.write(self.style.SUCCESS(f'🟢 Low Priority: {low_count}'))
