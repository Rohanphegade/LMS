# AI Engine - Django Application

## Overview

The `ai_engine` app is a dedicated Django application for all AI and intelligent features in the Student Management Portal. It follows clean architecture principles with complete separation from core business logic.

## Current Features

### 1. AI-based Lead Priority Prediction

Automatically calculates lead scores (0-100) and assigns priorities (High/Medium/Low) based on multiple factors:

- **Lead Age**: Newer leads receive higher scores
- **Course Interest**: Premium courses (Full Stack, Data Science, AI/ML) score higher
- **Lead Status**: Active engagement statuses are prioritized
- **Follow-up Activity**: Scheduled/recent follow-ups increase priority
- **Notes Quality**: Detailed notes indicate serious leads

**Priority Levels:**
- 🔴 **High** (70-100): Immediate attention required
- 🟡 **Medium** (40-69): Regular follow-up needed
- 🟢 **Low** (0-39): Back-burner leads

## Architecture

```
ai_engine/
├── apps.py                    # App config with signal registration
├── signals.py                 # Auto-trigger scoring on Lead save
├── services/
│   └── lead_scoring.py        # Core AI scoring logic
└── utils/
    └── helpers.py             # Utility functions
```

## How It Works

### Automatic Scoring

When a Lead is created or updated, Django signals automatically trigger the scoring algorithm:

1. **Signal Detection**: `post_save` signal catches Lead changes
2. **Score Calculation**: `calculate_lead_score()` analyzes 5 factors
3. **Priority Assignment**: Score converts to High/Medium/Low priority
4. **Database Update**: Scores saved using `update()` to prevent loops

### Scoring Algorithm

```python
Total Score = Lead Age (25) 
            + Course Interest (20) 
            + Lead Status (25) 
            + Follow-up Activity (20) 
            + Notes Quality (10)
            = 100 points maximum
```

## Extending with New AI Features

The `ai_engine` structure makes it easy to add new AI capabilities:

### Add Student Churn Prediction

1. Create `services/student_churn.py`
2. Add churn signals in `signals.py`
3. Add churn fields to Student model

### Add Course Recommendations

1. Create `services/course_recommender.py`
2. Create API endpoints for recommendations
3. Integrate with frontend

### Add ML Models

1. Create `models/` directory for trained model files
2. Replace rule-based logic with sklearn/TensorFlow
3. Create training pipeline scripts

## Common Issues & Solutions

### Issue: Signals Not Firing

**Solution**: Ensure signals are imported in `apps.py` ready() method.

### Issue: 500 Error on Migration

**Solution**: Fields have safe defaults. Migrations should work seamlessly.

### Issue: Infinite Loop

**Solution**: We use `update()` instead of `save()` in signals to prevent recursion.

### Issue: Old Leads Not Scored

**Solution**: Run management command to backfill scores:
```bash
python manage.py recalculate_lead_scores
```

## Configuration

### Course Scoring

Edit `services/lead_scoring.py` to customize course values:

```python
premium_courses = {
    'your course': 20,  # Max points
    'another course': 15,
}
```

### Priority Thresholds

Adjust in `calculate_priority()` function:

```python
if score >= 70:  # Change threshold
    return 'high'
```

## Best Practices

1. **Isolation**: Keep AI logic separate from business models
2. **Signals**: Use signals for automatic operations
3. **Logging**: All scoring operations are logged
4. **Error Handling**: Graceful degradation on errors
5. **Update Not Save**: Always use `update()` in signals

## Future Roadmap

- [ ] Machine Learning integration (sklearn/TensorFlow)
- [ ] Student performance prediction
- [ ] Enrollment forecasting
- [ ] Personalized course recommendations
- [ ] Automated email scheduling based on priority
- [ ] Lead scoring analytics dashboard

## Dependencies

- Django >= 3.0
- No additional packages required (rule-based system)

For ML features in the future:
- scikit-learn
- pandas
- numpy

## Support

For issues or questions about AI features, check:
1. Django logs for signal execution
2. Lead model has `lead_score` and `priority` fields
3. `ai_engine` is in `INSTALLED_APPS`
4. Migrations are applied
