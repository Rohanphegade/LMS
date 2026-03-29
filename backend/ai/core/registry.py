"""
AI Service Registry

Central registry for all AI services to enable dynamic service discovery
"""


class AIServiceRegistry:
    """Registry for AI services"""
    
    _services = {}
    
    @classmethod
    def register(cls, service_name, service_class):
        """
        Register an AI service
        
        Args:
            service_name: Unique identifier for the service
            service_class: Service class to register
        """
        cls._services[service_name] = service_class
    
    @classmethod
    def get(cls, service_name):
        """
        Get a registered service instance
        
        Args:
            service_name: Name of the service to retrieve
        
        Returns:
            Service instance
        
        Raises:
            KeyError: If service not found
        """
        if service_name not in cls._services:
            raise KeyError(f"AI service '{service_name}' not found in registry")
        
        service_class = cls._services[service_name]
        return service_class()
    
    @classmethod
    def list_services(cls):
        """
        List all registered services
        
        Returns:
            List of service names
        """
        return list(cls._services.keys())
    
    @classmethod
    def is_registered(cls, service_name):
        """
        Check if a service is registered
        
        Args:
            service_name: Name of the service
        
        Returns:
            bool: True if registered, False otherwise
        """
        return service_name in cls._services
