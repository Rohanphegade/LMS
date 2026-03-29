"""
Lead Scoring Service - Config-Driven AI
========================================

Production-ready lead scoring using configurable rules from ai_engine.config

All business logic is driven by configuration, making it easy to tune
without modifying code.
"""

from django.utils import timezone
from ai_engine import config
import logging

logger = logging.getLogger(__name__)


# ============================================================================
# MAIN SCORING FUNCTION
# ============================================================================

def calculate_lead_score(lead):
    """
    Calculate lead score (0-100) using config-driven rules.
    
    Args:
        lead: Lead model instance
        
    Returns:
        int: Score from 0 to 100
    """
    # Check for hard overrides first
    if _should_force_score(lead):
        return _get_forced_score(lead)
    
    score = 0
    today = timezone.now().date()
    
    # Factor 1: Lead Age
    score += _calculate_age_score(lead, today)
    
    # Factor 2: Course Value
    score += _calculate_course_score(lead)
    
    # Factor 3: Lead Status
    score += _calculate_status_score(lead)
    
    # Factor 4: Follow-up Urgency
    score += _calculate_followup_score(lead, today)
    
    # Factor 5: Notes Quality
    score += _calculate_notes_score(lead)
    
    # Apply negative signals
    score = _apply_negative_signals(lead, score)
    
    # Enforce bounds
    if config.ENFORCE_SCORE_BOUNDS:
        score = max(config.SCORE_MIN, min(config.SCORE_MAX, score))
    
    return int(score)


# ============================================================================
# PRIORITY CALCULATION
# ============================================================================

def calculate_priority(score, lead=None):
    """
    Convert score to priority level using config thresholds.
    
    Args:
        score (int): Lead score (0-100)
        lead (Lead): Optional lead instance for override checks
        
    Returns:
        str: Priority level ('high', 'medium', or 'low')
    """
    # Check hard overrides
    if lead and _should_force_priority(lead):
        return _get_forced_priority(lead)
    
    # Apply thresholds from config
    if score >= config.PRIORITY_THRESHOLDS['high']:
        return 'high'
    elif score >= config.PRIORITY_THRESHOLDS['medium']:
        return 'medium'
    else:
        return 'low'


# ============================================================================
# MAIN ENTRY POINT
# ============================================================================

def update_lead_priority(lead):
    """
    Calculate and return lead score and priority.
    
    This is the main entry point used by signals and management commands.
    
    Args:
        lead: Lead model instance
        
    Returns:
        tuple: (score: int, priority: str)
    """
    try:
        score = calculate_lead_score(lead)
        priority = calculate_priority(score, lead)
        return score, priority
    except Exception as e:
        logger.error(f"Error calculating score for lead {lead.pk}: {str(e)}", exc_info=True)
        # Return safe defaults
        return 0, 'medium'


# ============================================================================
# SCORING FACTOR FUNCTIONS
# ============================================================================

def _calculate_age_score(lead, today):
    """Calculate points based on lead age (0-30 points)"""
    if not lead.enquiry_date:
        return config.LEAD_AGE_MISSING_SCORE
    
    days_old = (today - lead.enquiry_date).days
    
    # Find matching bracket
    for max_days, points in config.LEAD_AGE_BRACKETS:
        if days_old <= max_days:
            return points
    
    # If no bracket matched, use default (very old)
    return config.LEAD_AGE_DEFAULT_SCORE


def _calculate_course_score(lead):
    """Calculate points based on course value (0-20 points)"""
    if not lead.interested_course:
        return config.COURSE_MISSING_SCORE
    
    course_lower = lead.interested_course.lower()
    
    # Check each category
    for category_name, category_data in config.COURSE_CATEGORIES.items():
        for keyword in category_data['keywords']:
            if keyword in course_lower:
                return category_data['points']
    
    # No match found, return default
    return config.COURSE_DEFAULT_SCORE


def _calculate_status_score(lead):
    """Calculate points based on lead status (0-20 points)"""
    # Don't award status points if follow-up type is negative
    if hasattr(lead, 'follow_up_type') and lead.follow_up_type:
        follow_up_lower = lead.follow_up_type.lower()
        if 'not_interested' in follow_up_lower or 'not_reachable' in follow_up_lower:
            return 0
    
    return config.STATUS_SCORES.get(lead.status, config.STATUS_DEFAULT_SCORE)


def _calculate_followup_score(lead, today):
    """Calculate points based on follow-up urgency (0-20 points)"""
    if not lead.next_follow_up_date:
        return config.FOLLOWUP_MISSING_SCORE
    
    days_until = (lead.next_follow_up_date - today).days
    
    # Find matching urgency rule
    for condition_name, min_days, max_days, points in config.FOLLOWUP_URGENCY_RULES:
        if min_days <= days_until <= max_days:
            return points
    
    # Fallback (shouldn't happen with proper config)
    return config.FOLLOWUP_MISSING_SCORE


def _calculate_notes_score(lead):
    """Calculate points based on notes quality (0-10 points)"""
    if not lead.notes or not lead.notes.strip():
        return config.NOTES_MISSING_SCORE
    
    notes_lower = lead.notes.lower()
    base_score = 0
    
    # Check for intent keywords (highest priority wins)
    for intent_level in ['high_intent', 'medium_intent', 'low_intent']:
        intent_data = config.NOTES_KEYWORDS.get(intent_level)
        if intent_data:
            for keyword in intent_data['keywords']:
                if keyword in notes_lower:
                    base_score = intent_data['points']
                    break
            if base_score > 0:
                break
    
    # If no keywords found, score based on length
    if base_score == 0:
        notes_length = len(lead.notes.strip())
        for min_chars, bonus in config.NOTES_LENGTH_BONUS:
            if notes_length >= min_chars:
                base_score = bonus
                break
    
    # Add length bonus (if keywords were found)
    else:
        notes_length = len(lead.notes.strip())
        for min_chars, bonus in config.NOTES_LENGTH_BONUS:
            if notes_length >= min_chars:
                base_score += bonus
                break
    
    return base_score


# ============================================================================
# NEGATIVE SIGNALS
# ============================================================================

def _apply_negative_signals(lead, score):
    """Apply score penalties or caps based on negative signals"""
    if not hasattr(lead, 'follow_up_type'):
        return score
    
    follow_up_lower = lead.follow_up_type.lower() if lead.follow_up_type else ''
    
    # Check "not interested"
    if 'not_interested' in follow_up_lower or 'not interested' in follow_up_lower:
        signal = config.NEGATIVE_SIGNALS.get('not_interested', {})
        max_cap = signal.get('max_score_cap', score)
        return min(score, max_cap)
    
    # Check "not reachable"
    if 'not_reachable' in follow_up_lower or 'unreachable' in follow_up_lower:
        signal = config.NEGATIVE_SIGNALS.get('not_reachable', {})
        penalty = signal.get('penalty', 0)
        return score + penalty  # Penalty is negative
    
    return score


# ============================================================================
# HARD OVERRIDES
# ============================================================================

def _should_force_score(lead):
    """Check if score should be forced to a specific value"""
    if lead.status == 'converted':
        return True
    return False


def _get_forced_score(lead):
    """Get the forced score value"""
    if lead.status == 'converted':
        return config.NEGATIVE_SIGNALS['converted']['force_score']
    return 0


def _should_force_priority(lead):
    """Check if priority should be forced regardless of score"""
    # Rule 1: Converted always LOW
    if config.HARD_OVERRIDE_RULES.get('converted_always_low'):
        if lead.status == 'converted':
            return True
    
    # Rule 2: Not interested never HIGH (forced to LOW)
    if config.HARD_OVERRIDE_RULES.get('not_interested_never_high'):
        if hasattr(lead, 'follow_up_type') and lead.follow_up_type:
            follow_up_lower = lead.follow_up_type.lower()
            if 'not_interested' in follow_up_lower or 'not interested' in follow_up_lower:
                return True
    
    return False


def _get_forced_priority(lead):
    """Get the forced priority value"""
    # Converted → LOW
    if lead.status == 'converted':
        return config.NEGATIVE_SIGNALS['converted']['force_priority']
    
    # Not interested → LOW
    if hasattr(lead, 'follow_up_type') and lead.follow_up_type:
        follow_up_lower = lead.follow_up_type.lower()
        if 'not_interested' in follow_up_lower or 'not interested' in follow_up_lower:
            return config.NEGATIVE_SIGNALS['not_interested']['force_priority']
    
    return 'low'


# ============================================================================
# UTILITY FUNCTIONS
# ============================================================================

def get_score_breakdown(lead):
    """
    Get detailed breakdown of score calculation.
    Useful for debugging and transparency.
    
    Returns:
        dict: Breakdown of scores by factor
    """
    today = timezone.now().date()
    
    breakdown = {
        'lead_age': _calculate_age_score(lead, today),
        'course_value': _calculate_course_score(lead),
        'status': _calculate_status_score(lead),
        'followup_urgency': _calculate_followup_score(lead, today),
        'notes_quality': _calculate_notes_score(lead),
    }
    
    subtotal = sum(breakdown.values())
    breakdown['subtotal'] = subtotal
    
    # Apply negative signals
    final_score = _apply_negative_signals(lead, subtotal)
    breakdown['negative_adjustments'] = final_score - subtotal
    breakdown['final_score'] = final_score
    
    # Check overrides
    if _should_force_score(lead):
        breakdown['override'] = 'forced_score'
        breakdown['final_score'] = _get_forced_score(lead)
    
    return breakdown
