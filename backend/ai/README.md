# AI Module - Student Management Portal

## 🎯 Quick Start

This AI module provides Retrieval-Augmented Generation (RAG) capabilities using LlamaIndex with support for OpenAI and Google Gemini APIs.

### Installation

1. **Install dependencies**:
```bash
pip install -r requirements.txt
```

2. **Configure environment variables**:
Copy `.env.ai.example` to your `.env` file and add your API keys:
```bash
AI_LLM_PROVIDER=openai  # or 'google'
OPENAI_API_KEY=your-key-here
# or
GOOGLE_API_KEY=your-key-here
```

3. **Add to Django settings**:
The `ai` app is already added to `INSTALLED_APPS` in `core/settings.py`.

### Testing

Test AI services from the command line:

```bash
# List available services
python manage.py test_ai_service --list

# Test admin assistant
python manage.py test_ai_service admin_assistant "Which students have pending fees?"

# Test attendance insights
python manage.py test_ai_service attendance_insight at_risk
```

## 📁 Architecture

```
ai/
├── core/              # Configuration & permissions
├── data_sources/      # Extract data from Django models
├── prompts/           # LLM prompt templates
├── services/          # High-level AI orchestration
└── management/        # CLI commands
```

## 🚀 Available AI Features

### 1. Admin Assistant
Natural language queries about students, leads, attendance, fees, and documents.

**Example**:
```python
from ai.services import AdminAssistantService

service = AdminAssistantService()
response = service.process(request.user, {
    'query': 'Which students have pending fees?'
})
```

### 2. Attendance Insights
Identify at-risk students and analyze attendance patterns.

**Example**:
```python
from ai.services import AttendanceInsightService

service = AttendanceInsightService()
response = service.process(request.user, {
    'query_type': 'at_risk',
    'threshold': 75.0,
    'days': 30
})
```

### 3. Document QA
Answer questions about document status and missing documents.

**Example**:
```python
from ai.services import DocumentQAService

service = DocumentQAService()
response = service.process(request.user, {
    'query': 'Which students have missing documents?'
})
```

### 4. Lead Intelligence
Prioritize leads (Hot/Warm/Cold) and provide follow-up recommendations.

**Example**:
```python
from ai.services import LeadIntelligenceService

service = LeadIntelligenceService()
response = service.process(request.user, {
    'query_type': 'prioritize'
})
```

### 5. Accounts Advisor
Fee/payment insights and course-wise financial analysis.

**Example**:
```python
from ai.services import AccountsAdvisorService

service = AccountsAdvisorService()
response = service.process(request.user, {
    'query_type': 'pending_fees'
})
```

## 🔒 Security

- AI features are **staff-only** (Admin/Manager)
- All data retrieval respects Django permissions
- No cross-user data leakage

## 📚 Complete Documentation

### 📖 Architecture Documentation

1. **[AI_ARCHITECTURE_SUMMARY.md](AI_ARCHITECTURE_SUMMARY.md)** - Executive summary and quick reference
2. **[ARCHITECTURE.md](ARCHITECTURE.md)** - Complete architecture explanation with layer-by-layer breakdown
3. **[FEATURES_GUIDE.md](FEATURES_GUIDE.md)** - Detailed implementation guide for all 5 AI features
4. **[DATA_FLOW_AND_SCALING.md](DATA_FLOW_AND_SCALING.md)** - Data flow diagrams and scaling strategies
5. **[PRINCIPLES_AND_BEST_PRACTICES.md](PRINCIPLES_AND_BEST_PRACTICES.md)** - Best practices and design patterns

### 🎯 Where to Start?

- **New to the project?** → Start with `AI_ARCHITECTURE_SUMMARY.md`
- **Implementing a feature?** → See `FEATURES_GUIDE.md`
- **Understanding data flow?** → See `DATA_FLOW_AND_SCALING.md`
- **Need best practices?** → See `PRINCIPLES_AND_BEST_PRACTICES.md`
- **Deep dive into architecture?** → See `ARCHITECTURE.md`

## 🛠️ Adding New AI Features

1. Create data source in `data_sources/`
2. Create prompt template in `prompts/`
3. Create service in `services/`
4. Register service in `services/__init__.py`

## 📝 Notes

- This is a **read-only** AI layer - it does not modify business data
- Existing Django apps remain untouched
- Easy to extend with new AI features
