"""
AI Explanation Service
=======================

Generates human-readable explanations for lead scores and priorities.

This module does NOT calculate scores - it only explains them.
All explanation logic is separate from scoring logic.
"""

from django.utils import timezone
from ai_engine import config
from ai_engine.services.lead_scoring import get_score_breakdown


def get_priority_explanation(lead):
    """
    Generate human-readable explanation for lead priority.
    
    Args:
        lead: Lead model instance
        
    Returns:
        dict: {
            'lead_id': int,
            'lead_name': str,
            'score': int,
            'priority': str,
            'reasons': list of str,
            'summary': str,
            'action_required': str
        }
    """
    # Get score breakdown
    breakdown = get_score_breakdown(lead)
    score = breakdown['final_score']
    priority = lead.priority
    
    # Build reasons list
    reasons = []
    
    # Check for hard overrides first
    if _is_converted(lead):
        return _explain_converted(lead, score)
    
    if _is_not_interested(lead):
        return _explain_not_interested(lead, score, breakdown)
    
    # Build normal explanation
    reasons.extend(_explain_lead_age(lead, breakdown))
    reasons.extend(_explain_course_value(lead, breakdown))
    reasons.extend(_explain_status(lead, breakdown))
    reasons.extend(_explain_followup_urgency(lead, breakdown))
    reasons.extend(_explain_notes_quality(lead, breakdown))
    
    # Generate summary and action based on priority
    summary = _generate_summary(priority, reasons, lead)
    action_required = _get_action_required(priority, lead)
    
    return {
        'lead_id': lead.pk,
        'lead_name': lead.full_name,
        'score': score,
        'priority': priority,
        'reasons': reasons,
        'summary': summary,
        'action_required': action_required
    }


# ============================================================================
# OVERRIDE EXPLANATIONS (Special Cases)
# ============================================================================

def _is_converted(lead):
    """Check if lead is already converted"""
    return lead.status == 'converted'


def _is_not_interested(lead):
    """Check if lead marked as not interested"""
    if hasattr(lead, 'follow_up_type') and lead.follow_up_type:
        return 'not_interested' in lead.follow_up_type.lower()
    return False


def _explain_converted(lead, score):
    """Explain why converted students have low priority"""
    return {
        'lead_id': lead.pk,
        'lead_name': lead.full_name,
        'score': score,
        'priority': 'low',
        'reasons': [
            "✅ Lead has already been converted to a student",
            "✅ No further follow-up action required"
        ],
        'summary': "This lead has been successfully converted. No further action needed.",
        'action_required': "None - Already enrolled"
    }


def _explain_not_interested(lead, score, breakdown):
    """Explain why not interested leads have low priority"""
    reasons = [
        "❌ Lead marked as 'Not Interested'",
        "❌ Priority automatically set to LOW"
    ]
    
    # Optionally mention what the score would have been
    if breakdown.get('subtotal', 0) > 60:
        reasons.append("ℹ️ Note: Lead data suggests high potential, but interest is lacking")
    
    return {
        'lead_id': lead.pk,
        'lead_name': lead.full_name,
        'score': score,
        'priority': 'low',
        'reasons': reasons,
        'summary': "Lead expressed no interest. Following up is not recommended at this time.",
        'action_required': "No action unless lead re-engages"
    }


# ============================================================================
# FACTOR-SPECIFIC EXPLANATIONS
# ============================================================================

def _explain_lead_age(lead, breakdown):
    """Explain score contribution from lead age"""
    age_score = breakdown.get('lead_age', 0)
    reasons = []
    
    if not lead.enquiry_date:
        reasons.append("📅 Enquiry date missing - unable to assess freshness")
        return reasons
    
    today = timezone.now().date()
    days_old = (today - lead.enquiry_date).days
    
    if days_old == 0:
        reasons.append("⚡ Enquired TODAY - Extremely fresh lead!")
    elif days_old == 1:
        reasons.append("⚡ Enquired yesterday - Very fresh lead")
    elif days_old <= 3:
        reasons.append(f"📅 Recent enquiry ({days_old} days ago)")
    elif days_old <= 7:
        reasons.append(f"📅 Enquired this week ({days_old} days ago)")
    elif days_old <= 14:
        reasons.append(f"📆 Enquired recently ({days_old} days ago)")
    elif days_old <= 30:
        reasons.append(f"📆 Enquired this month ({days_old} days ago)")
    elif days_old <= 60:
        reasons.append(f"⏰ Lead is {days_old} days old - getting cold")
    else:
        reasons.append(f"⏰ Lead is {days_old} days old - may need re-engagement")
    
    return reasons


def _explain_course_value(lead, breakdown):
    """Explain score contribution from course interest"""
    course_score = breakdown.get('course_value', 0)
    reasons = []
    
    if not lead.interested_course:
        reasons.append("❓ No course specified")
        return reasons
    
    course_lower = lead.interested_course.lower()
    
    # Check which category matched
    if course_score >= 20:
        reasons.append(f"💎 Premium course: {lead.interested_course}")
    elif course_score >= 18:
        reasons.append(f"🎯 High-demand course: {lead.interested_course}")
    elif course_score >= 15:
        reasons.append(f"📚 Standard course: {lead.interested_course}")
    elif course_score >= 10:
        reasons.append(f"📖 Basic course: {lead.interested_course}")
    else:
        reasons.append(f"📝 Course: {lead.interested_course}")
    
    return reasons


def _explain_status(lead, breakdown):
    """Explain score contribution from lead status"""
    status_score = breakdown.get('status', 0)
    reasons = []
    
    status_display = lead.get_status_display() if hasattr(lead, 'get_status_display') else lead.status
    
    if lead.status == 'need_follow_up':
        reasons.append("📞 Needs immediate follow-up")
    elif lead.status == 'contacted':
        reasons.append("✅ Already contacted - needs continued nurturing")
    elif lead.status == 'new':
        reasons.append("🆕 New lead - needs first contact")
    elif lead.status == 'converted':
        reasons.append("✅ Already converted")
    else:
        reasons.append(f"📋 Status: {status_display}")
    
    return reasons


def _explain_followup_urgency(lead, breakdown):
    """Explain score contribution from follow-up timing"""
    followup_score = breakdown.get('followup_urgency', 0)
    reasons = []
    
    if not lead.next_follow_up_date:
        reasons.append("📋 No follow-up scheduled yet")
        return reasons
    
    today = timezone.now().date()
    days_until = (lead.next_follow_up_date - today).days
    
    if days_until < -7:
        reasons.append(f"🚨 Follow-up overdue by {abs(days_until)} days - URGENT!")
    elif days_until < 0:
        reasons.append(f"🔔 Follow-up overdue by {abs(days_until)} days")
    elif days_until == 0:
        reasons.append("🔔 Follow-up scheduled TODAY")
    elif days_until == 1:
        reasons.append("📍 Follow-up scheduled tomorrow")
    elif days_until <= 3:
        reasons.append(f"📍 Follow-up in {days_until} days")
    elif days_until <= 7:
        reasons.append(f"📅 Follow-up scheduled this week")
    else:
        reasons.append(f"📅 Follow-up scheduled in {days_until} days")
    
    return reasons


def _explain_notes_quality(lead, breakdown):
    """Explain score contribution from notes"""
    notes_score = breakdown.get('notes_quality', 0)
    reasons = []
    
    if not lead.notes or not lead.notes.strip():
        reasons.append("📝 No notes available")
        return reasons
    
    notes_lower = lead.notes.lower()
    
    # Check for high intent keywords
    high_intent_found = False
    for keyword in config.NOTES_KEYWORDS.get('high_intent', {}).get('keywords', []):
        if keyword in notes_lower:
            reasons.append(f"💰 Notes show strong interest ('{keyword}')")
            high_intent_found = True
            break
    
    if not high_intent_found:
        # Check medium intent
        for keyword in config.NOTES_KEYWORDS.get('medium_intent', {}).get('keywords', []):
            if keyword in notes_lower:
                reasons.append(f"💬 Notes show interest ('{keyword}')")
                break
    
    # Mention if notes are detailed
    if len(lead.notes.strip()) > 100:
        reasons.append("📝 Detailed notes available")
    elif len(lead.notes.strip()) > 50:
        reasons.append("📝 Some notes available")
    
    return reasons


# ============================================================================
# SUMMARY GENERATION
# ============================================================================

def _generate_summary(priority, reasons, lead):
    """Generate priority-specific summary"""
    if priority == 'high':
        return _generate_high_priority_summary(reasons, lead)
    elif priority == 'medium':
        return _generate_medium_priority_summary(reasons, lead)
    else:
        return _generate_low_priority_summary(reasons, lead)


def _generate_high_priority_summary(reasons, lead):
    """Generate summary for high priority leads"""
    key_factors = []
    
    # Extract key factors
    if any('TODAY' in r or 'yesterday' in r or 'Recent' in r for r in reasons):
        key_factors.append("fresh enquiry")
    
    if any('Premium' in r or 'High-demand' in r for r in reasons):
        key_factors.append("valuable course")
    
    if any('overdue' in r or 'TODAY' in r for r in reasons):
        key_factors.append("urgent follow-up needed")
    
    if any('strong interest' in r for r in reasons):
        key_factors.append("high purchase intent")
    
    if key_factors:
        factors_text = ", ".join(key_factors)
        return f"HIGH PRIORITY - Contact immediately. Lead has {factors_text}."
    else:
        return "HIGH PRIORITY - Contact today. Lead shows strong potential."


def _generate_medium_priority_summary(reasons, lead):
    """Generate summary for medium priority leads"""
    return "MEDIUM PRIORITY - Follow up this week. Lead shows potential but is not urgent."


def _generate_low_priority_summary(reasons, lead):
    """Generate summary for low priority leads"""
    if _is_converted(lead):
        return "Already converted - No action needed."
    elif _is_not_interested(lead):
        return "Lead not interested - No immediate action recommended."
    else:
        return "LOW PRIORITY - Contact when available. Lead is cold or has limited data."


# ============================================================================
# ACTION RECOMMENDATIONS
# ============================================================================

def _get_action_required(priority, lead):
    """Get recommended action based on priority"""
    if _is_converted(lead):
        return "None - Already enrolled"
    
    if _is_not_interested(lead):
        return "No action unless lead re-engages"
    
    if priority == 'high':
        return "Contact TODAY before end of business"
    elif priority == 'medium':
        return "Follow up within this week"
    else:
        return "Contact when time permits"


# ============================================================================
# UTILITY: SHORT EXPLANATION (For tooltips)
# ============================================================================

def get_short_explanation(lead):
    """
    Get abbreviated explanation for tooltips/badges.
    
    Returns:
        str: One-line explanation
    """
    full_explanation = get_priority_explanation(lead)
    
    # Return just the top 2-3 reasons joined
    top_reasons = full_explanation['reasons'][:3]
    return " | ".join(top_reasons)


# ============================================================================
# UTILITY: ICON MAPPING
# ============================================================================

def get_priority_icon(priority):
    """Get icon/emoji for priority level"""
    icons = {
        'high': '🔴',
        'medium': '🟡',
        'low': '🟢'
    }
    return icons.get(priority, '⚪')
