"""AI Data Sources Module"""
from .base import BaseDataSource
from .students_source import StudentDataSource
from .leads_source import LeadDataSource
from .attendance_source import AttendanceDataSource
from .accounts_source import AccountsDataSource
from .documents_source import DocumentsDataSource
from .company_documents_source import CompanyDocumentsDataSource

__all__ = [
    'BaseDataSource',
    'StudentDataSource',
    'LeadDataSource',
    'AttendanceDataSource',
    'AccountsDataSource',
    'DocumentsDataSource',
    'CompanyDocumentsDataSource',
]
