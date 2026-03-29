"""
Django Signals for AI Engine

This module contains signal handlers that automatically trigger AI operations
when certain events occur (e.g., Lead creation or update).

IMPORTANT: Signals are registered in apps.py ready() method to avoid circular imports.
"""

from django.db.models.signals import post_save
from django.dispatch import receiver
from student.models import Lead
from ai_engine.services.lead_scoring import update_lead_priority
import logging

logger = logging.getLogger(__name__)


@receiver(post_save, sender=Lead)
def calculate_lead_score_on_save(sender, instance, created, **kwargs):
    """
    Automatically calculate lead score and priority when a Lead is saved.
    
    This signal triggers on both create and update operations.
    
    Args:
        sender: The model class (Lead)
        instance: The actual Lead instance being saved
        created: Boolean indicating if this is a new record
        **kwargs: Additional keyword arguments
        
    CRITICAL: Uses update() instead of save() to prevent infinite loop
    """
    # Skip if this is being called during migration or if fields don't exist yet
    if not hasattr(instance, 'lead_score') or not hasattr(instance, 'priority'):
        logger.warning("Lead model doesn't have AI fields yet. Skipping AI calculation.")
        return
    
    # Skip if being called from admin or if _skip_signals flag is set
    if hasattr(instance, '_skip_signals') and instance._skip_signals:
        return
    
    try:
        # Only calculate if instance has a primary key (has been saved)
        if not instance.pk:
            logger.debug("Lead has no PK yet, skipping score calculation")
            return
            
        # Calculate score and priority
        score, priority = update_lead_priority(instance)
        
        # Use update() to avoid triggering the signal again (prevents infinite loop)
        # We specifically update only the AI fields
        Lead.objects.filter(pk=instance.pk).update(
            lead_score=score,
            priority=priority
        )
        
        # Log the action (helpful for debugging)
        action = "created" if created else "updated"
        logger.info(f"Lead {instance.pk} ({instance.full_name}) {action} - Score: {score}, Priority: {priority}")
        
    except Exception as e:
        # Log error but don't crash the application
        logger.error(f"Error calculating lead score for Lead {instance.pk}: {str(e)}", exc_info=True)
        # Set safe defaults on error
        try:
            Lead.objects.filter(pk=instance.pk).update(
                lead_score=0,
                priority='medium'
            )
        except Exception as e2:
            logger.error(f"Failed to set default values: {str(e2)}")
