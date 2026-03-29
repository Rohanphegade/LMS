"""
AI Engine Configuration
========================

All scoring weights, thresholds, and rules are defined here.
Modify these values to tune AI behavior without changing code logic.

IMPORTANT: After changing these values, run:
    python manage.py recalculate_lead_scores --force
"""

# ============================================================================
# PRIORITY THRESHOLDS
# ============================================================================

PRIORITY_THRESHOLDS = {
    'high': 60,      # Score >= 60 → High Priority
    'medium': 30,    # Score >= 30 → Medium Priority
    # Score < 30 → Low Priority (implicit)
}


# ============================================================================
# SCORING WEIGHTS (Total should be ~100)
# ============================================================================

SCORING_WEIGHTS = {
    'lead_age': 30,           # Max points for lead freshness
    'course_value': 20,       # Max points for course interest
    'status': 20,             # Max points for lead status
    'followup_urgency': 20,   # Max points for follow-up timing
    'notes_quality': 10,      # Max points for notes/intent
}


# ============================================================================
# LEAD AGE SCORING (0-30 points)
# ============================================================================

LEAD_AGE_BRACKETS = [
    # (max_days, points)
    (1, 30),      # 0-1 days: 30 points (TODAY/YESTERDAY)
    (3, 25),      # 2-3 days: 25 points (Very fresh)
    (7, 20),      # 4-7 days: 20 points (This week)
    (14, 15),     # 8-14 days: 15 points (Last 2 weeks)
    (30, 10),     # 15-30 days: 10 points (This month)
    (60, 5),      # 31-60 days: 5 points (Getting old)
    # > 60 days: 2 points (Very old)
]

LEAD_AGE_DEFAULT_SCORE = 2      # For leads > 60 days
LEAD_AGE_MISSING_SCORE = 0      # For leads with no enquiry_date


# ============================================================================
# COURSE VALUE SCORING (0-20 points)
# ============================================================================

COURSE_CATEGORIES = {
    'premium': {
        'points': 20,
        'keywords': [
            'full stack', 'fullstack', 'full-stack',
            'data science', 'data analytics',
            'ai', 'ml', 'machine learning', 'artificial intelligence',
        ]
    },
    'high_demand': {
        'points': 18,
        'keywords': [
            'python', 'devops', 'cloud', 'aws', 'azure',
            'cyber security', 'blockchain'
        ]
    },
    'standard': {
        'points': 15,
        'keywords': [
            'java', 'javascript', 'react', 'angular', 'node',
            'web development', 'mobile app'
        ]
    },
    'basic': {
        'points': 10,
        'keywords': [
            'html', 'css', 'wordpress', 'php'
        ]
    }
}

COURSE_DEFAULT_SCORE = 12       # For unlisted courses
COURSE_MISSING_SCORE = 5        # For leads with no course


# ============================================================================
# LEAD STATUS SCORING (0-20 points)
# ============================================================================

STATUS_SCORES = {
    'need_follow_up': 20,    # Needs immediate attention
    'contacted': 15,         # Engaged, nurturing required
    'new': 12,               # Fresh, needs first contact
    'converted': 0,          # Already won
}

STATUS_DEFAULT_SCORE = 10    # For unknown statuses


# ============================================================================
# FOLLOW-UP URGENCY SCORING (0-20 points)
# ============================================================================

FOLLOWUP_URGENCY_RULES = [
    # (condition_name, min_days, max_days, points)
    ('overdue_critical', -999, -7, 20),    # Overdue > 7 days: 20 points
    ('overdue', -7, -1, 18),               # Overdue 1-7 days: 18 points
    ('today', 0, 0, 20),                   # Today: 20 points
    ('upcoming_urgent', 1, 2, 18),         # Next 1-2 days: 18 points
    ('upcoming_soon', 3, 7, 15),           # Next 3-7 days: 15 points
    ('upcoming_later', 8, 999, 10),        # > 7 days: 10 points
]

FOLLOWUP_MISSING_SCORE = 5   # No follow-up scheduled


# ============================================================================
# NOTES QUALITY SCORING (0-10 points)
# ============================================================================

NOTES_KEYWORDS = {
    'high_intent': {
        'points': 10,
        'keywords': [
            'budget approved', 'ready to join', 'immediate', 'urgent',
            'start asap', 'decision made', 'confirmed', 'definitely interested',
            'loan approved', 'funds ready', 'payment ready'
        ]
    },
    'medium_intent': {
        'points': 7,
        'keywords': [
            'interested', 'considering', 'comparing', 'evaluating',
            'want to know', 'need information', 'tell me more'
        ]
    },
    'low_intent': {
        'points': 3,
        'keywords': [
            'expensive', 'costly', 'maybe later', 'not sure',
            'thinking', 'will decide', 'need time'
        ]
    }
}

NOTES_LENGTH_BONUS = {
    # (min_chars, bonus_points)
    (100, 2),    # Detailed notes > 100 chars: +2 bonus
    (50, 1),     # Some detail 50-100 chars: +1 bonus
}

NOTES_MISSING_SCORE = 0      # No notes


# ============================================================================
# NEGATIVE SIGNALS (Score Reducers)
# ============================================================================

NEGATIVE_SIGNALS = {
    'not_interested': {
        'max_score_cap': 25,         # Cap total score at 25
        'force_priority': 'low',     # Always force to LOW priority
    },
    'not_reachable': {
        'penalty': -15,              # Reduce score by 15 points
    },
    'converted': {
        'force_score': 0,            # Set score to exactly 0
        'force_priority': 'low',     # Always LOW priority
    }
}


# ============================================================================
# OVERRIDE RULES
# ============================================================================

HARD_OVERRIDE_RULES = {
    # These conditions ALWAYS override calculated priority
    'not_interested_never_high': True,   # Not interested can never be HIGH
    'converted_always_low': True,        # Converted always LOW
}


# ============================================================================
# VALIDATION RANGES
# ============================================================================

SCORE_MIN = 0
SCORE_MAX = 100

# Ensure score is always in valid range
ENFORCE_SCORE_BOUNDS = True
