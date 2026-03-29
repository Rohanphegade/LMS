# AI Services - Quick Reference

## All 5 Services Implemented ✅

### 1. Admin Assistant (`admin_assistant`)
**Purpose**: Natural language queries across all data sources

**Test Command**:
```bash
python manage.py test_ai_service admin_assistant "Which students have pending fees?"
```

**Usage**:
```python
from ai.services import AdminAssistantService
service = AdminAssistantService()
response = service.process(request.user, {'query': 'your question here'})
```

---

### 2. Attendance Insights (`attendance_insight`)
**Purpose**: At-risk student identification and attendance analysis

**Test Command**:
```bash
python manage.py test_ai_service attendance_insight at_risk
```

**Usage**:
```python
from ai.services import AttendanceInsightService
service = AttendanceInsightService()
response = service.process(request.user, {
    'query_type': 'at_risk',  # or 'trends', 'summary'
    'threshold': 75.0,
    'days': 30
})
```

---

### 3. Document QA (`document_qa`)
**Purpose**: Document status and missing document detection

**Test Command**:
```bash
python manage.py test_ai_service document_qa "Which students have missing documents?"
```

**Usage**:
```python
from ai.services import DocumentQAService
service = DocumentQAService()
response = service.process(request.user, {
    'query': 'your document question',
    'student_id': 123  # optional
})
```

---

### 4. Lead Intelligence (`lead_intelligence`)
**Purpose**: Lead prioritization (Hot/Warm/Cold) and follow-up recommendations

**Test Command**:
```bash
python manage.py test_ai_service lead_intelligence prioritize
```

**Usage**:
```python
from ai.services import LeadIntelligenceService
service = LeadIntelligenceService()
response = service.process(request.user, {
    'query_type': 'prioritize'  # or 'followup', 'summary'
})
```

**Lead Categories**:
- **Hot**: Overdue follow-ups or follow-up today
- **Warm**: Follow-up within next 7 days
- **Cold**: No follow-up or far future

---

### 5. Accounts Advisor (`accounts_advisor`)
**Purpose**: Fee insights and course-wise financial analysis

**Test Command**:
```bash
python manage.py test_ai_service accounts_advisor pending_fees
```

**Usage**:
```python
from ai.services import AccountsAdvisorService
service = AccountsAdvisorService()
response = service.process(request.user, {
    'query_type': 'pending_fees'  # or 'course_analysis', 'summary'
})
```

---

## Configuration

Add to `.env`:
```bash
AI_LLM_PROVIDER=groq  # or 'openai' or 'google'

# Groq (Fast, Open-Source Models)
GROQ_API_KEY=gsk-your-key-here
GROQ_MODEL=llama-3.3-70b-versatile

# OpenAI (alternative)
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4

# Google Gemini (alternative)
GOOGLE_API_KEY=your-google-key-here
GOOGLE_MODEL=gemini-pro
```

---

## Response Format

All services return:
```json
{
  "query": "user query",
  "answer": "LLM response with insights",
  "sources": ["data_sources_used"],
  "timestamp": "2026-01-21T23:35:00",
  "provider": "openai",
  "metadata": { /* service-specific data */ }
}
```

---

## Files Created

**Services** (`ai/services/`):
- ✅ `base.py` - Base service with LLM integration
- ✅ `admin_assistant_service.py` - Natural language queries
- ✅ `attendance_insight_service.py` - Attendance analysis
- ✅ `document_qa_service.py` - Document queries
- ✅ `lead_intelligence_service.py` - Lead prioritization
- ✅ `accounts_advisor_service.py` - Fee insights

**Total**: 5 production-ready AI services
