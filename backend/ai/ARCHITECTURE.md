# AI Module Architecture - Student Management Portal

## 🎯 Executive Summary

This document describes the **production-grade AI architecture** for the Student Management Portal. The AI module is designed as a **completely separate service layer** that provides Retrieval-Augmented Generation (RAG) capabilities without modifying existing Django apps.

### Key Architectural Principles

1. **Zero Coupling**: AI logic is completely isolated from business logic
2. **Read-Only**: AI never mutates core business data directly
3. **Permission-Aware**: All data access respects Django's permission system
4. **Scalable**: Easy to add new AI features without touching existing code
5. **Production-Ready**: Designed for long-term maintainability

---

## 📐 Architecture Overview

### High-Level Design

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER REQUEST                             │
│                    (Admin/Manager via UI/API)                    │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      AI SERVICE LAYER                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Services (High-Level Orchestration)                      │  │
│  │  - AdminAssistantService                                  │  │
│  │  - AttendanceInsightService                               │  │
│  │  - DocumentQAService                                      │  │
│  │  - LeadIntelligenceService                                │  │
│  │  - AccountsAdvisorService                                 │  │
│  └────────────┬─────────────────────────────────────────────┘  │
│               │                                                  │
│               ▼                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Prompts (LLM Instructions)                               │  │
│  │  - Build context-aware prompts                            │  │
│  │  - Inject retrieved data                                  │  │
│  │  - Define AI behavior                                     │  │
│  └────────────┬─────────────────────────────────────────────┘  │
│               │                                                  │
│               ▼                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Data Sources (Read-Only Django Model Access)            │  │
│  │  - StudentDataSource                                      │  │
│  │  - LeadDataSource                                         │  │
│  │  - AttendanceDataSource                                   │  │
│  │  - AccountsDataSource                                     │  │
│  │  - DocumentsDataSource                                    │  │
│  └────────────┬─────────────────────────────────────────────┘  │
│               │                                                  │
└───────────────┼──────────────────────────────────────────────────┘
                │
                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXISTING DJANGO APPS                          │
│  (students, leads, attendance, accounts, documents)              │
│  ⚠️ NEVER MODIFIED BY AI                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Layer-by-Layer Breakdown

### Layer 1: Core Infrastructure

**Location**: `ai/core/`

**Purpose**: Configuration, permissions, and registry

**Components**:

#### 1.1 `settings.py`
- **Responsibility**: AI configuration management
- **Key Settings**:
  - LLM provider selection (OpenAI, Google Gemini, Groq)
  - API keys and endpoints
  - Model selection (GPT-4, Gemini Pro, etc.)
  - Temperature, max tokens, timeout settings
  - Index storage paths

```python
# Example configuration
AI_LLM_PROVIDER = 'openai'  # or 'google', 'groq'
AI_MODEL_NAME = 'gpt-4'
AI_TEMPERATURE = 0.7
AI_MAX_TOKENS = 1000
AI_INDEX_STORAGE_PATH = 'ai_indexes/'
```

#### 1.2 `permissions.py`
- **Responsibility**: Permission checking and data filtering
- **Key Functions**:
  - `check_ai_access(user)`: Verify user can access AI features
  - `filter_by_permissions(user, queryset)`: Filter data by user role
  - Role-based access control (Admin vs Manager)

**Security Rules**:
- Only staff users (is_staff=True) can access AI
- Admins see all data
- Managers see only their assigned data
- No cross-user data leakage

#### 1.3 `registry.py`
- **Responsibility**: Service registration and discovery
- **Key Functions**:
  - `register_service(name, service_class)`: Register new AI service
  - `get_service(name)`: Retrieve service by name
  - Service metadata and documentation

**Benefits**:
- Easy to add new AI features
- Centralized service management
- Auto-discovery for CLI tools

---

### Layer 2: Data Sources

**Location**: `ai/data_sources/`

**Purpose**: Extract data from Django models in a read-only, permission-aware manner

**Design Pattern**: Each data source is a **read-only adapter** for a Django app

#### 2.1 Base Data Source (`base.py`)

```python
class BaseDataSource(ABC):
    """
    Abstract base class for all data sources
    
    Contract:
    - Extract data from Django models
    - Respect user permissions
    - Return structured, serializable data
    - Be read-only (no mutations)
    """
    
    @abstractmethod
    def get_data(self, user: User, filters: Optional[Dict] = None) -> List[Dict]:
        """Extract and serialize data"""
        pass
```

#### 2.2 Implemented Data Sources

| Data Source | Django App | Key Methods | Data Returned |
|-------------|-----------|-------------|---------------|
| `StudentDataSource` | students | `get_data()`, `get_student_by_id()` | Student records with course, fees, enrollment date |
| `LeadDataSource` | leads | `get_data()`, `get_hot_leads()` | Lead records with status, source, follow-up dates |
| `AttendanceDataSource` | attendance | `get_data()`, `get_low_attendance_students()` | Attendance records with percentages |
| `AccountsDataSource` | accounts | `get_data()`, `get_pending_fees()` | Fee records with payment status |
| `DocumentsDataSource` | documents | `get_data()`, `get_missing_documents()` | Document metadata and status |

#### 2.3 Data Source Responsibilities

**What Data Sources DO**:
- ✅ Read Django models via ORM
- ✅ Apply permission filters
- ✅ Serialize data to JSON-compatible dicts
- ✅ Provide specialized query methods (e.g., `get_low_attendance_students()`)
- ✅ Handle date/datetime serialization

**What Data Sources DON'T DO**:
- ❌ Modify database records
- ❌ Contain business logic
- ❌ Call LLMs
- ❌ Format responses for users

---

### Layer 3: Prompts

**Location**: `ai/prompts/`

**Purpose**: Build context-aware prompts for LLMs

**Design Pattern**: Each prompt template defines **how the AI should behave** for a specific feature

#### 3.1 Base Prompt (`base.py`)

```python
class BasePrompt:
    """
    Base prompt template with common utilities
    
    Key Features:
    - System role definition
    - Data context formatting
    - Prompt assembly
    """
    
    SYSTEM_ROLE_BASE = """
    You are an AI assistant for a Student Management Portal.
    
    Core Principles:
    - Answer based ONLY on retrieved data
    - Never hallucinate or make up information
    - Use conservative language
    - If data is insufficient, state what's missing
    """
```

#### 3.2 Implemented Prompts

| Prompt | Purpose | Key Instructions |
|--------|---------|------------------|
| `admin_assistant_prompt.py` | General Q&A | Answer natural language queries about students, leads, fees, attendance |
| `attendance_insight_prompt.py` | Attendance analysis | Identify at-risk students, trends, monthly summaries |
| `document_qa_prompt.py` | Document status | Answer questions about missing/uploaded documents |
| `lead_intelligence_prompt.py` | Lead prioritization | Classify leads as Hot/Warm/Cold, suggest follow-ups |
| `accounts_advisor_prompt.py` | Fee insights | Identify pending fees, predict defaulters, course-wise summaries |

#### 3.3 Prompt Structure

Each prompt follows this structure:

```python
def build_[feature]_prompt(query: str, retrieved_data: dict, **kwargs) -> str:
    """
    Build prompt for [feature]
    
    Args:
        query: User's question
        retrieved_data: Data from data sources
        **kwargs: Feature-specific parameters
    
    Returns:
        Complete prompt string
    """
    system_role = """[Feature-specific AI behavior]"""
    
    return BasePrompt.build_prompt(
        system_role=system_role,
        user_query=query,
        retrieved_data=retrieved_data
    )
```

**Example: Attendance Insight Prompt**

```python
def build_attendance_insight_prompt(query_type, retrieved_data, threshold):
    if query_type == 'at_risk':
        system_role = f"""
        You are an attendance analyst.
        
        Task: Identify students with attendance below {threshold}%
        
        Instructions:
        - List students with low attendance
        - Explain why they're at risk
        - Suggest interventions
        """
    
    return BasePrompt.build_prompt(system_role, "Analyze attendance", retrieved_data)
```

---

### Layer 4: Services

**Location**: `ai/services/`

**Purpose**: High-level orchestration of AI features

**Design Pattern**: Each service is a **complete AI feature** that coordinates data retrieval, prompt building, and LLM calls

#### 4.1 Base Service (`base.py`)

```python
class BaseAIService(ABC):
    """
    Abstract base class for all AI services
    
    Workflow:
    1. Validate user permissions
    2. Retrieve data via data sources
    3. Build prompt
    4. Call LLM
    5. Format response
    """
    
    @abstractmethod
    def process(self, user: User, input_data: Dict) -> Dict:
        """Process AI request and return response"""
        pass
    
    def _call_llm(self, prompt: str) -> str:
        """Call configured LLM provider"""
        # Uses ai.core.settings to determine provider
        pass
    
    def _format_response(self, query, answer, sources, metadata) -> Dict:
        """Standardize response format"""
        return {
            'query': query,
            'answer': answer,
            'sources': sources,
            'metadata': metadata,
            'timestamp': datetime.now().isoformat()
        }
```

#### 4.2 Implemented Services

##### 4.2.1 Admin Assistant Service

**Purpose**: Natural language Q&A about students, leads, fees, attendance, documents

**Input**:
```python
{
    'query': 'Which students have pending fees?'
}
```

**Process**:
1. Parse query to determine intent (students, leads, fees, etc.)
2. Retrieve relevant data from multiple sources
3. Build comprehensive prompt
4. Call LLM
5. Return structured answer

**Output**:
```python
{
    'query': 'Which students have pending fees?',
    'answer': 'Based on the data, 3 students have pending fees:\n1. John Doe - Rs 5000 pending\n2. Jane Smith - Rs 3000 pending\n3. Bob Johnson - Rs 2000 pending',
    'sources': ['students', 'accounts'],
    'metadata': {
        'pending_count': 3,
        'total_pending': 10000
    }
}
```

##### 4.2.2 Attendance Insight Service

**Purpose**: Identify at-risk students and analyze attendance patterns

**Input**:
```python
{
    'query_type': 'at_risk',  # or 'trends', 'summary'
    'threshold': 75.0,
    'days': 30
}
```

**Process**:
1. Retrieve attendance data for last N days
2. Calculate attendance percentages
3. Filter students below threshold
4. Build insight prompt
5. Call LLM for analysis
6. Return actionable insights

**Output**:
```python
{
    'query': 'Attendance at_risk analysis',
    'answer': '5 students are at risk (below 75% attendance):\n...',
    'sources': ['attendance', 'students'],
    'metadata': {
        'query_type': 'at_risk',
        'threshold': 75.0,
        'at_risk_count': 5
    }
}
```

##### 4.2.3 Document QA Service

**Purpose**: Answer questions about document status and missing documents

**Input**:
```python
{
    'query': 'Which students have missing Aadhaar cards?'
}
```

**Process**:
1. Retrieve document metadata
2. Identify missing documents by type
3. Build document-specific prompt
4. Call LLM
5. Return document status

**Output**:
```python
{
    'query': 'Which students have missing Aadhaar cards?',
    'answer': '2 students have missing Aadhaar cards:\n1. John Doe\n2. Jane Smith',
    'sources': ['documents', 'students'],
    'metadata': {
        'missing_count': 2,
        'document_type': 'Aadhaar'
    }
}
```

##### 4.2.4 Lead Intelligence Service

**Purpose**: Prioritize leads and provide follow-up recommendations

**Input**:
```python
{
    'query_type': 'prioritize'  # or 'follow_up', 'summary'
}
```

**Process**:
1. Retrieve lead data
2. Apply rule-based scoring (recency, status, source)
3. Classify as Hot/Warm/Cold
4. Build lead intelligence prompt
5. Call LLM for explanations and recommendations
6. Return prioritized leads

**Output**:
```python
{
    'query': 'Lead prioritization',
    'answer': 'Hot Leads (3):\n1. Alice - Contacted yesterday, high interest\n...',
    'sources': ['leads'],
    'metadata': {
        'hot_count': 3,
        'warm_count': 5,
        'cold_count': 2
    }
}
```

**Important**: This service does NOT auto-update lead status. It only suggests priorities.

##### 4.2.5 Accounts Advisor Service

**Purpose**: Financial insights and fee analysis

**Input**:
```python
{
    'query_type': 'pending_fees'  # or 'defaulters', 'course_summary'
}
```

**Process**:
1. Retrieve fee/payment data
2. Calculate pending amounts, overdue fees
3. Apply conservative rule-based risk scoring
4. Build accounts prompt
5. Call LLM for insights
6. Return financial analysis

**Output**:
```python
{
    'query': 'Pending fees analysis',
    'answer': 'Total pending: Rs 50,000 across 10 students...',
    'sources': ['accounts', 'students'],
    'metadata': {
        'total_pending': 50000,
        'student_count': 10
    }
}
```

**Important**: Uses conservative language. No false certainty about defaulters.

---

## 🔄 Data Flow Diagram

### Complete Request Flow

```
1. USER REQUEST
   │
   ├─→ Django View/API receives request
   │   └─→ Checks user authentication
   │
2. SERVICE LAYER
   │
   ├─→ Service.process(user, input_data)
   │   ├─→ Validates permissions (ai.core.permissions)
   │   ├─→ Retrieves data (ai.data_sources)
   │   │   └─→ Queries Django models (read-only)
   │   ├─→ Builds prompt (ai.prompts)
   │   ├─→ Calls LLM (OpenAI/Gemini/Groq)
   │   └─→ Formats response
   │
3. RESPONSE
   │
   └─→ Returns structured JSON to user
```

### Example: "Which students have pending fees?"

```
1. User asks question via UI
   ↓
2. Django view calls AdminAssistantService
   ↓
3. Service retrieves data:
   - StudentDataSource.get_data(user)
   - AccountsDataSource.get_pending_fees(user)
   ↓
4. Service builds prompt:
   - admin_assistant_prompt.build_prompt(query, data)
   ↓
5. Service calls LLM:
   - OpenAI API with prompt
   ↓
6. LLM returns answer:
   - "3 students have pending fees: John Doe (Rs 5000), ..."
   ↓
7. Service formats response:
   - {query, answer, sources, metadata}
   ↓
8. Django view returns JSON to UI
   ↓
9. UI displays answer to user
```

---

## 🔒 Security & Permissions

### Permission Model

**Rule 1: Staff-Only Access**
- Only users with `is_staff=True` can access AI features
- Enforced in `ai.core.permissions.check_ai_access()`

**Rule 2: Role-Based Data Filtering**
- **Admins**: See all data across all students/leads/etc.
- **Managers**: See only data they're assigned to
- Enforced in each data source's `get_data()` method

**Rule 3: No Cross-User Leakage**
- Data sources filter by user permissions
- LLM responses are based only on filtered data
- No way for User A to see User B's data

### Implementation

```python
# In every data source
def get_data(self, user: User, filters=None):
    queryset = Model.objects.all()
    
    # Apply permission filtering
    if not user.is_superuser:
        queryset = queryset.filter(assigned_to=user)
    
    # Apply additional filters
    queryset = self._apply_filters(queryset, filters)
    
    return [self._serialize(obj) for obj in queryset]
```

---

## 📈 Scalability & Extensibility

### Adding a New AI Feature

**Step 1: Create Data Source**

```python
# ai/data_sources/new_feature_source.py
from .base import BaseDataSource

class NewFeatureDataSource(BaseDataSource):
    def get_data(self, user, filters=None):
        # Extract data from Django models
        pass
```

**Step 2: Create Prompt**

```python
# ai/prompts/new_feature_prompt.py
from .base import BasePrompt

def build_new_feature_prompt(query, retrieved_data):
    system_role = """[Define AI behavior]"""
    return BasePrompt.build_prompt(system_role, query, retrieved_data)
```

**Step 3: Create Service**

```python
# ai/services/new_feature_service.py
from .base import BaseAIService

class NewFeatureService(BaseAIService):
    def process(self, user, input_data):
        # 1. Retrieve data
        # 2. Build prompt
        # 3. Call LLM
        # 4. Format response
        pass
```

**Step 4: Register Service**

```python
# ai/services/__init__.py
from .new_feature_service import NewFeatureService

__all__ = [
    'AdminAssistantService',
    'AttendanceInsightService',
    'DocumentQAService',
    'LeadIntelligenceService',
    'AccountsAdvisorService',
    'NewFeatureService',  # Add here
]
```

**Step 5: Test**

```bash
python manage.py test_ai_service new_feature "test query"
```

### Future Enhancements

**Phase 1 (Current)**: Simple RAG with structured data
- ✅ Data sources read from Django ORM
- ✅ Prompts inject JSON data
- ✅ LLM reasons on data

**Phase 2**: Advanced RAG with vector indexes
- 📋 Use LlamaIndex VectorStoreIndex
- 📋 Embed document text (OCR, notes)
- 📋 Semantic search over unstructured data

**Phase 3**: Agentic AI
- 📋 Multi-step reasoning
- 📋 Tool use (e.g., "send email to students with low attendance")
- 📋 Autonomous workflows

**Phase 4**: Predictive AI
- 📋 Predict student dropouts
- 📋 Forecast fee defaults
- 📋 Recommend interventions

---

## 🧪 Testing Strategy

### Unit Tests

```python
# ai/tests/test_data_sources.py
def test_student_data_source():
    source = StudentDataSource()
    data = source.get_data(admin_user)
    assert len(data) > 0
    assert 'name' in data[0]
```

### Integration Tests

```python
# ai/tests/test_services.py
def test_admin_assistant_service():
    service = AdminAssistantService()
    response = service.process(admin_user, {
        'query': 'Which students have pending fees?'
    })
    assert 'answer' in response
    assert 'sources' in response
```

### CLI Testing

```bash
# Test individual services
python manage.py test_ai_service admin_assistant "test query"
python manage.py test_ai_service attendance_insight at_risk
```

---

## 🚀 Deployment Considerations

### Environment Variables

```bash
# Required
AI_LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...

# Optional
AI_MODEL_NAME=gpt-4
AI_TEMPERATURE=0.7
AI_MAX_TOKENS=1000
AI_TIMEOUT=30
```

### Performance

**Current Design**:
- Synchronous LLM calls (blocking)
- Suitable for low-medium traffic

**Future Optimization**:
- Add Celery for async processing
- Cache LLM responses (Redis)
- Rate limiting per user

### Monitoring

**Key Metrics**:
- LLM API latency
- Token usage (cost)
- Error rates
- User satisfaction

**Logging**:
```python
# In BaseAIService
logger.info(f"AI request: {query}")
logger.info(f"LLM response time: {duration}s")
logger.info(f"Tokens used: {token_count}")
```

---

## 📝 Best Practices

### DO ✅

1. **Keep AI logic separate**: Never mix AI code into existing apps
2. **Use data sources**: Always access Django models via data sources
3. **Respect permissions**: Filter data by user role
4. **Be conservative**: Use cautious language in prompts
5. **Log everything**: Track LLM calls, errors, performance
6. **Test thoroughly**: Unit tests, integration tests, CLI tests

### DON'T ❌

1. **Don't mutate data**: AI is read-only
2. **Don't hardcode SQL**: Use Django ORM
3. **Don't bypass permissions**: Always check user access
4. **Don't hallucinate**: Only answer based on retrieved data
5. **Don't auto-execute**: AI suggests, humans decide
6. **Don't couple tightly**: Keep AI modular and replaceable

---

## 🎓 Conclusion

This AI architecture provides a **production-grade, scalable foundation** for adding AI features to the Student Management Portal. Key benefits:

1. **Zero Coupling**: Existing apps remain untouched
2. **Easy to Extend**: Add new features by creating data source + prompt + service
3. **Secure**: Permission-aware, no data leakage
4. **Maintainable**: Clear separation of concerns
5. **Future-Proof**: Ready for advanced RAG, agentic AI, predictive models

The architecture is designed for **long-term success**, not just quick wins. Every layer has a clear responsibility, making the system easy to understand, test, and evolve.

---

## 📚 Additional Resources

- `README.md`: Quick start guide
- `API_SETUP_GUIDE.md`: LLM provider configuration
- `SERVICES_REFERENCE.md`: Service API documentation
- `GROQ_INTEGRATION.md`: Groq-specific setup

---

**Last Updated**: 2026-01-22  
**Version**: 1.0  
**Author**: AI Architecture Team
