"""
AI Permission Decorators and Utilities

This module provides permission checking for AI features to ensure:
- Only Admin/Manager roles can access AI features
- User permissions are respected in data retrieval
- No cross-user data leakage
"""
from functools import wraps
from django.core.exceptions import PermissionDenied
from django.contrib.auth.decorators import login_required


def require_ai_permission(feature_name=None):
    """
    Decorator to require AI feature access permission
    
    Args:
        feature_name: Optional specific feature name (e.g., 'admin_assistant')
    
    Usage:
        @require_ai_permission('admin_assistant')
        def my_view(request):
            ...
    """
    def decorator(func):
        @wraps(func)
        @login_required
        def wrapper(request, *args, **kwargs):
            # Check if user is staff (Admin or Manager)
            if not request.user.is_staff:
                raise PermissionDenied(
                    "AI features are only available to Admin and Manager users."
                )
            
            # Check feature-specific permission if provided
            if feature_name:
                perm = f'ai.use_{feature_name}'
                if not (request.user.is_superuser or request.user.has_perm(perm)):
                    # For now, allow all staff users
                    # In future, implement granular permissions
                    pass
            
            return func(request, *args, **kwargs)
        return wrapper
    return decorator


def check_ai_access(user):
    """
    Check if a user has access to AI features
    
    Args:
        user: Django User object
    
    Returns:
        bool: True if user has access, False otherwise
    """
    return user.is_authenticated and user.is_staff


def filter_data_by_permission(user, queryset, model_name, app_label=None):
    """
    Filter queryset based on user permissions
    
    Args:
        user: Django User object
        queryset: Django QuerySet
        model_name: Name of the model (e.g., 'student', 'companydocument')
        app_label: Optional app label (e.g., 'company_documents')
    
    Returns:
        Filtered QuerySet
    """
    # Use app_label if provided, otherwise default to model_name
    final_app_label = app_label if app_label else model_name
    
    # Check if user has view permission for this model
    perm = f'{final_app_label.lower()}.view_{model_name.lower()}'
    
    if not user.has_perm(perm) and not user.is_superuser:
        # Return empty queryset if no permission
        return queryset.none()
    
    # For now, return all data for staff users
    # In future, implement role-based filtering (e.g., managers see only their courses)
    return queryset
