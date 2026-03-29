"""
AI Module Configuration
"""
from django.apps import AppConfig


class AiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'ai'
    verbose_name = 'AI Features'
    
    def ready(self):
        """Initialize AI services on app startup"""
        # Import registry to ensure services are registered
        from . import core  # noqa
