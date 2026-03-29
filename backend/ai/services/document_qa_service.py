"""
Document QA Service

Provides document status queries and missing document identification
"""
from typing import Dict, Any
from django.contrib.auth.models import User
from ai.data_sources import DocumentsDataSource, StudentDataSource, CompanyDocumentsDataSource
from ai.prompts import build_document_qa_prompt
from .base import BaseAIService


class DocumentQAService(BaseAIService):
    """
    AI Document Question Answering
    
    Capabilities:
    - Document upload status
    - Missing documents identification
    - Document verification
    - Document completeness checks
    """
    
    def process(self, user: User, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process document-related query
        
        Args:
            user: Django User object
            input_data: {
                'query': 'natural language question about documents',
                'student_id': optional student ID for specific queries
            }
        
        Returns:
            AI response with document information
        """
        query = input_data.get('query', '')
        student_id = input_data.get('student_id')
        
        if not query:
            return {
                'error': 'No query provided',
                'query': '',
                'answer': '',
                'sources': []
            }
        
        # Get document data
        doc_source = DocumentsDataSource()
        company_doc_source = CompanyDocumentsDataSource()
        
        # Determine query type and retrieve relevant data
        retrieved_data = self._retrieve_document_data(user, doc_source, company_doc_source, query, student_id)
        
        # Build prompt
        prompt = build_document_qa_prompt(query, retrieved_data)
        
        # Call LLM
        answer = self._call_llm(prompt)
        
        # Format response
        return self._format_response(
            query=query,
            answer=answer,
            sources=['documents', 'students', 'company_documents'],
            metadata={
                'student_id': student_id,
                'query_type': self._identify_query_type(query)
            }
        )
    
    def _identify_query_type(self, query: str) -> str:
        """Identify the type of document query"""
        query_lower = query.lower()
        
        if 'missing' in query_lower:
            return 'missing_documents'
        elif 'uploaded' in query_lower or 'status' in query_lower:
            return 'upload_status'
        elif 'complete' in query_lower:
            return 'completeness_check'
        else:
            return 'general_query'
    
    def _retrieve_document_data(self, user: User, doc_source: DocumentsDataSource, 
                                company_doc_source: CompanyDocumentsDataSource,
                                query: str, student_id: int = None) -> Dict[str, Any]:
        """Retrieve relevant document data based on query"""
        query_lower = query.lower()
        retrieved_data = {}
        
        if student_id:
            # Query for specific student
            retrieved_data['student_documents'] = doc_source.get_student_documents(user, student_id)
            retrieved_data['missing_documents'] = doc_source.get_missing_documents_for_student(user, student_id)
        
        elif 'missing' in query_lower:
            # Query for all students with missing documents
            retrieved_data['students_with_missing'] = doc_source.get_students_with_missing_documents(user)
        
        elif 'all' in query_lower or 'list' in query_lower:
            # General document listing
            retrieved_data['all_documents'] = doc_source.get_data(user)[:50]  # Limit to 50
        
        else:
            # Default: get recent documents
            retrieved_data['recent_documents'] = doc_source.get_data(user)[:20]
        
        # Always include company documents if relevant or requested
        # For now, always include some recent company documents as context
        retrieved_data['company_documents'] = company_doc_source.get_data(user)[:20]
        
        return retrieved_data
