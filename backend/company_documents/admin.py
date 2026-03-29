from django.contrib import admin
from .models import CompanyDocument


@admin.register(CompanyDocument)
class CompanyDocumentAdmin(admin.ModelAdmin):
    list_display = ['title', 'uploaded_at', 'get_file_extension']
    list_filter = ['uploaded_at']
    search_fields = ['title', 'description']
    readonly_fields = ['uploaded_at']
    
    def get_file_extension(self, obj):
        return obj.get_file_extension().upper()
    get_file_extension.short_description = 'File Type'
