import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Plus, Eye, Edit2, Phone, MessageCircle, Repeat, Trash2, ArrowLeft, ArrowRight, Loader2, Calendar, AlertTriangle, X, Save, Mail, Smartphone, Briefcase, CheckCircle2, Upload, Check, User, Shield } from 'lucide-react';

interface Lead {
    id: number;
    full_name: string;
    email: string;
    phone: string;
    college_name: string;
    interested_course: string;
    status: string;
    follow_up_type: string;
    next_follow_up_date: string | null;
    created_at: string;
    priority: string;
    lead_score: number;
    is_overdue: boolean;
    is_today: boolean;
    notes?: string;
}

interface Pagination {
    current_page: number;
    num_pages: number;
    has_next: boolean;
    has_previous: boolean;
    total_count: number;
}

const LeadsPage: React.FC = () => {
    const navigate = useNavigate();
    const [leads, setLeads] = useState<Lead[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [nameFilter, setNameFilter] = useState('');
    const [collegeFilter, setCollegeFilter] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [courseFilter, setCourseFilter] = useState('');
    const [availableCourses, setAvailableCourses] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [followUpFilter, setFollowUpFilter] = useState('');
    const [page, setPage] = useState(1);
    const [isSaving, setIsSaving] = useState(false);

    // Modal states
    const [showFormModal, setShowFormModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showConvertModal, setShowConvertModal] = useState(false);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [leadDetails, setLeadDetails] = useState<any>(null);
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        college_name: '',
        interested_course: '',
        status: 'new',
        follow_up_type: 'pending',
        next_follow_up_date: '',
        notes: ''
    });
    const [convertData, setConvertData] = useState({
        total_fees: 0,
        paid_fees: 0,
        admission_date: new Date().toISOString().split('T')[0]
    });

    const handleOpenAdd = () => {
        setFormData({
            full_name: '',
            email: '',
            phone: '',
            college_name: '',
            interested_course: '',
            status: 'new',
            follow_up_type: 'pending',
            next_follow_up_date: '',
            notes: ''
        });
        setSelectedLead(null);
        setShowFormModal(true);
    };

    const handleOpenEdit = async (leadId: number) => {
        try {
            const res = await fetch(`/api/leads/${leadId}/`);
            if (!res.ok) throw new Error("Failed to fetch lead details");
            const data = await res.json();
            setFormData({
                full_name: data.full_name || '',
                email: data.email || '',
                phone: data.phone || '',
                college_name: data.college_name || '',
                interested_course: data.interested_course || '',
                status: data.status || 'new',
                follow_up_type: data.follow_up_type || 'pending',
                next_follow_up_date: data.next_follow_up_date || '',
                notes: data.notes || ''
            });
            setSelectedLead(data);
            setShowFormModal(true);
        } catch (error) {
            console.error("Error fetching lead for edit:", error);
        }
    };

    const handleOpenDetail = async (leadId: number) => {
        try {
            const res = await fetch(`/api/leads/${leadId}/`);
            if (!res.ok) throw new Error("Failed to fetch details");
            const data = await res.json();
            setLeadDetails(data);
            setShowDetailModal(true);
        } catch (error) {
            console.error("Error fetching lead details:", error);
        }
    };

    const handleOpenDelete = (lead: Lead) => {
        setSelectedLead(lead);
        setShowDeleteModal(true);
    };

    const handleOpenConvert = (lead: Lead) => {
        setSelectedLead(lead);
        setConvertData({
            total_fees: 0,
            paid_fees: 0,
            admission_date: new Date().toISOString().split('T')[0]
        });
        setShowConvertModal(true);
    };

    const handleSaveLead = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const url = selectedLead
                ? `/api/leads/${selectedLead.id}/update/`
                : '/api/leads/create/';

            const res = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '' },
                body: JSON.stringify(formData)
            });

            if (!res.ok) throw new Error("Failed to save lead");
            setShowFormModal(false);
            fetchLeads();
        } catch (error) {
            console.error("Error saving lead:", error);
            alert("Error saving lead");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!selectedLead) return;
        setIsSaving(true);
        try {
            const res = await fetch(`/api/leads/${selectedLead.id}/delete/`, {
                method: 'POST',
                headers: { 'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '' }
            });
            if (!res.ok) throw new Error("Failed to delete lead");
            setShowDeleteModal(false);
            fetchLeads();
        } catch (error) {
            console.error("Error deleting lead:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleConvertConfirm = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedLead) return;
        setIsSaving(true);
        try {
            const res = await fetch(`/api/leads/${selectedLead.id}/convert/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || '' },
                body: JSON.stringify(convertData)
            });
            if (!res.ok) throw new Error("Failed to convert lead");
            setShowConvertModal(false);
            fetchLeads();
        } catch (error) {
            console.error("Error converting lead:", error);
            alert("Error converting lead");
        } finally {
            setIsSaving(false);
        }
    };

    const fetchLeads = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
            });
            if (nameFilter) params.append('name', nameFilter);
            if (collegeFilter) params.append('college', collegeFilter);
            if (fromDate) params.append('from_date', fromDate);
            if (toDate) params.append('to_date', toDate);
            if (courseFilter) params.append('course', courseFilter);
            if (statusFilter && statusFilter !== 'All Status') params.append('status', statusFilter);
            if (followUpFilter && followUpFilter !== 'All Follow-ups') params.append('follow_up', followUpFilter);

            const res = await fetch(`/api/leads/?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setLeads(data.leads);
            setPagination(data.pagination);
            if (data.unique_courses) {
                setAvailableCourses(data.unique_courses);
            }
        } catch (error) {
            console.error("Error fetching leads:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeads();
    }, [page]); // trigger when page changes

    const handleApplyFilters = () => {
        setPage(1); // Reset to page 1 for new filters
        fetchLeads();
    };

    const handleResetFilters = () => {
        setNameFilter('');
        setCollegeFilter('');
        setFromDate('');
        setToDate('');
        setCourseFilter('');
        setStatusFilter('');
        setFollowUpFilter('');
        setPage(1);
        setTimeout(() => fetchLeads(), 0);
    };

    const getStatusStyle = (status: string): React.CSSProperties => {
        const map: Record<string, { bg: string; color: string }> = {
            new: { bg: 'rgba(255,193,7,0.1)', color: '#ffb300' },
            contacted: { bg: 'rgba(41,121,255,0.1)', color: '#448aff' },
            converted: { bg: 'var(--primary-glow)', color: 'var(--primary)' },
            need_follow_up: { bg: 'rgba(255,64,129,0.1)', color: '#ff4081' },
            follow_up: { bg: 'rgba(255,157,0,0.1)', color: '#ff9d00' },
        };
        const s = map[status?.toLowerCase()] ?? { bg: 'var(--bg-surface)', color: 'var(--text-muted)' };
        return { fontSize: '11px', fontWeight: 600, padding: '4px 12px', borderRadius: '20px', background: s.bg, color: s.color, whiteSpace: 'nowrap', textTransform: 'capitalize', border: `1px solid ${s.color}30` };
    };

    const getPriorityStyle = (priority: string): { bg: string; color: string; icon: React.ReactNode } => {
        const p = priority?.toLowerCase();
        if (p === 'high') return { bg: 'rgba(255,23,68,0.15)', color: '#ff1744', icon: <AlertTriangle size={12} /> };
        if (p === 'medium') return { bg: 'rgba(255,215,0,0.15)', color: '#ffd700', icon: <div style={{ width: '8px', height: '2px', background: '#ffd700', borderRadius: '2px' }}></div> };
        return { bg: 'rgba(45,212,191,0.15)', color: 'var(--accent)', icon: <CheckCircle2 size={12} /> };
    };

    const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? 'LD';

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const formatDateTime = (dateString: string) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
    };

    const cardBaseStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        backdropFilter: 'blur(10px)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)',
    };

    const inputBaseStyle: React.CSSProperties = {
        width: '100%', height: '38px', background: 'var(--bg-surface)', border: '1px solid var(--border)',
        borderRadius: '8px', padding: '0 12px', color: 'var(--text-main)', fontSize: '13px', outline: 'none', boxSizing: 'border-box'
    };

    const modalOverlayStyle: React.CSSProperties = {
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'var(--backdrop)', backdropFilter: 'blur(10px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: '20px'
    };

    const modalContentStyle: React.CSSProperties = {
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: '24px', width: '100%', maxWidth: '600px',
        maxHeight: '90vh', overflowY: 'auto', position: 'relative',
        boxShadow: 'var(--shadow-lg)', padding: '32px'
    };

    const modalInputStyle: React.CSSProperties = {
        width: '100%', height: '45px', background: 'var(--bg-surface)',
        border: '1px solid var(--border)', borderRadius: '12px',
        padding: '0 16px', color: 'var(--text-main)', fontSize: '14px', outline: 'none'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit','Inter',system-ui,sans-serif", color: 'var(--text-main)' }}>

            {/* Header section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{
                        background: 'var(--primary-glow)',
                        padding: '12px',
                        borderRadius: '16px',
                        color: 'var(--primary)',
                        boxShadow: 'var(--shadow-sm)',
                        border: '1px solid var(--border-glow)'
                    }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    </div>
                    <div>
                        <h2 style={{ fontSize: '32px', fontWeight: 850, margin: 0, letterSpacing: '-1px', color: 'var(--text-main)' }}>Leads & Enquiries</h2>
                        <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: '4px 0 0 0', fontWeight: 500 }}>Identify and qualify future students</p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <button
                        onClick={() => navigate('/admin/leads/import')}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 24px',
                            borderRadius: '14px', fontSize: '15px', fontWeight: 600, cursor: 'pointer',
                            background: 'var(--glass-bg)', color: 'var(--text-main)', border: '1px solid var(--border)',
                            transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-card)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'var(--glass-bg)')}
                    >
                        <Upload size={18} /> Import
                    </button>
                    <button onClick={handleOpenAdd} style={{
                        display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 28px',
                        borderRadius: '14px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
                        background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none',
                        boxShadow: 'var(--shadow-md)',
                        transition: 'all 0.3s ease',
                    }}
                        onMouseEnter={e => {
                            e.currentTarget.style.filter = 'brightness(1.05)';
                            e.currentTarget.style.transform = 'translateY(-2px)';
                        }}
                        onMouseLeave={e => {
                            e.currentTarget.style.filter = 'brightness(1)';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <Plus size={20} strokeWidth={3} /> Add New Lead
                    </button>
                </div>
            </div>

            {/* Filter section */}
            <div style={{
                ...cardBaseStyle,
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                background: 'var(--bg-card)',
                borderColor: 'var(--border)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary)', fontWeight: 700, fontSize: '16px' }}>
                    <Filter size={20} /> <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>Search & Filters</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Lead Name</label>
                        <input type="text" placeholder="Search by name" value={nameFilter} onChange={(e) => setNameFilter(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()} style={{ ...inputBaseStyle, height: '45px', borderRadius: '12px' }} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Status</label>
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ ...inputBaseStyle, height: '45px', borderRadius: '12px', cursor: 'pointer' }}>
                            <option value="All Status" style={{ background: 'var(--bg-card)' }}>All</option>
                            <option value="new" style={{ background: 'var(--bg-card)' }}>New</option>
                            <option value="contacted" style={{ background: 'var(--bg-card)' }}>Contacted</option>
                            <option value="need_follow_up" style={{ background: 'var(--bg-card)' }}>Need Follow Up</option>
                            <option value="converted" style={{ background: 'var(--bg-card)' }}>Converted</option>
                        </select>
                    </div>
 
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Course</label>
                        <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} style={{ ...inputBaseStyle, height: '45px', borderRadius: '12px', cursor: 'pointer' }}>
                            <option value="" style={{ background: 'var(--bg-card)' }}>All Courses</option>
                            {availableCourses.map(course => (
                                <option key={course} value={course} style={{ background: 'var(--bg-card)' }}>{course}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Next Follow-up Action</label>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button onClick={handleApplyFilters} style={{
                                flex: 1, height: '45px', borderRadius: '12px',
                                background: 'var(--primary)',
                                color: 'var(--text-on-accent)', fontWeight: 700, fontSize: '14px', border: 'none', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                boxShadow: 'var(--shadow-sm)'
                            }}>
                                <Check size={18} /> Apply
                            </button>
                            <button onClick={handleResetFilters} style={{
                                height: '45px', padding: '0 20px', borderRadius: '12px',
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                color: 'var(--text-main)', fontSize: '14px', fontWeight: 600, cursor: 'pointer'
                            }}>Reset</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content section */}
            <div style={{
                    ...cardBaseStyle,
                    padding: 0,
                    overflow: 'hidden',
                    background: 'var(--bg-card)',
                    borderColor: 'var(--border)'
                }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left', minWidth: '1100px' }}>
                            <thead style={{
                                background: 'var(--bg-surface)',
                                borderBottom: '1px solid var(--border)'
                            }}>
                                <tr>
                                    {['Enquiry Information', 'Program / Goal', 'Priority', 'Timeline', 'Current Status', 'Action Center'].map((head, i) => (
                                        <th key={i} style={{
                                            padding: '20px 24px',
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            color: (head.includes('Program') || head.includes('Goal')) ? 'var(--text-main)' : 'var(--text-muted)',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.1em',
                                            borderBottom: '1px solid var(--border)'
                                        }}>{head}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={6} style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
                                            <Loader2 className="animate-spin" size={40} color="var(--primary)" />
                                            <div style={{ fontSize: '18px', fontWeight: 600 }}>Syncing potential leads...</div>
                                        </div>
                                    </td></tr>
                                ) : leads.length === 0 ? (
                                    <tr><td colSpan={6} style={{ padding: '80px', textAlign: 'center' }}>
                                        <div style={{ color: 'var(--border)', marginBottom: '16px' }}><Search size={48} opacity={0.3} /></div>
                                        <div style={{ fontSize: '18px', color: 'var(--text-muted)', fontWeight: 500 }}>No leads found.</div>
                                    </td></tr>
                                ) : (
                                    leads.map(lead => {
                                        const pStyle = getPriorityStyle(lead.priority);
                                        return (
                                            <tr key={lead.id}
                                                onClick={() => handleOpenDetail(lead.id)}
                                                style={{
                                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                    cursor: 'pointer',
                                                    borderBottom: '1px solid var(--border)'
                                                }}
                                                onMouseEnter={e => {
                                                    e.currentTarget.style.background = 'var(--bg-card-hover)';
                                                }}
                                                onMouseLeave={e => {
                                                    e.currentTarget.style.background = 'transparent';
                                                }}
                                            >
                                                <td style={{ padding: '20px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                        <div style={{
                                                            width: '44px', height: '44px', borderRadius: '14px',
                                                            background: 'var(--primary-glow)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: '15px', fontWeight: 800, color: 'var(--primary)', flexShrink: 0,
                                                            boxShadow: 'var(--shadow-sm)',
                                                            border: '1px solid var(--border-glow)'
                                                        }}>
                                                            {getInitials(lead.full_name)}
                                                        </div>
                                                        <div>
                                                            <p style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-main)' }}>{lead.full_name}</p>
                                                            {lead.email && <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: 'var(--text-muted)', fontWeight: 500 }}>{lead.email}</p>}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '20px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#2dd4bf' }}></div>
                                                        <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: 500 }}>{lead.interested_course || '-'}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '20px 24px' }}>
                                                    <span style={{
                                                        display: 'inline-flex', alignItems: 'center', gap: '6px',
                                                        fontSize: '11px', fontWeight: 800, padding: '6px 14px',
                                                        borderRadius: '20px', background: pStyle.bg, color: pStyle.color,
                                                        border: `1px solid ${pStyle.color}40`, textTransform: 'uppercase', letterSpacing: '0.5px'
                                                    }}>
                                                        {pStyle.icon} {lead.priority}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '20px 24px' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                        {lead.next_follow_up_date ? (
                                                            lead.is_overdue ? (
                                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#ff1744', background: 'rgba(255,23,68,0.05)', padding: '6px 12px', borderRadius: '10px', fontSize: '12px', fontWeight: 700 }}>
                                                                    <AlertTriangle size={14} /> OVERDUE
                                                                </span>
                                                            ) : (
                                                                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 500 }}>
                                                                    <Calendar size={14} /> {formatDateTime(lead.next_follow_up_date)}
                                                                </span>
                                                            )
                                                        ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                                                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Created {formatDate(lead.created_at)}</span>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '20px 24px' }}><span style={getStatusStyle(lead.status)}>{lead.status.replace('_', ' ')}</span></td>
                                                <td style={{ padding: '20px 24px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={e => e.stopPropagation()}>
                                                        {[
                                                            { icon: <Eye size={16} />, color: '#00e5ff', title: 'View Detail', onClick: (e: any) => { e.stopPropagation(); handleOpenDetail(lead.id); } },
                                                            { icon: <Edit2 size={16} />, color: '#ffd700', title: 'Modify Lead', onClick: (e: any) => { e.stopPropagation(); handleOpenEdit(lead.id); } },
                                                            { icon: <Phone size={16} />, color: '#00c853', title: 'Call Now', onClick: (e: any) => { e.stopPropagation(); window.open(`tel:${lead.phone}`, '_self'); } },
                                                            { icon: <MessageCircle size={16} />, color: '#25D366', title: 'WhatsApp', onClick: (e: any) => { e.stopPropagation(); window.open(`https://wa.me/91${lead.phone.replace(/\D/g, '')}`, '_blank'); } },
                                                            { icon: <Repeat size={16} />, color: '#448aff', title: 'Convert to Student', onClick: (e: any) => { e.stopPropagation(); handleOpenConvert(lead); } },
                                                            { icon: <Trash2 size={16} />, color: '#ff1744', title: 'Archive Lead', onClick: (e: any) => { e.stopPropagation(); handleOpenDelete(lead); } },
                                                        ].map((btn, idx) => (
                                                            <button
                                                                key={idx}
                                                                title={btn.title}
                                                                onClick={btn.onClick}
                                                                style={{
                                                                    width: '36px', height: '36px', borderRadius: '11px',
                                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                    background: 'var(--bg-surface)',
                                                                    color: btn.color,
                                                                    border: '1px solid var(--border)',
                                                                    cursor: 'pointer',
                                                                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                                                    padding: 0
                                                                }}
                                                                onMouseEnter={e => {
                                                                    e.currentTarget.style.background = btn.color;
                                                                    e.currentTarget.style.color = 'var(--text-on-accent)';
                                                                    e.currentTarget.style.transform = 'translateY(-3px)';
                                                                    e.currentTarget.style.boxShadow = `0 8px 15px -5px ${btn.color}80`;
                                                                }}
                                                                onMouseLeave={e => {
                                                                    e.currentTarget.style.background = 'var(--bg-surface)';
                                                                    e.currentTarget.style.color = btn.color;
                                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                                    e.currentTarget.style.boxShadow = 'none';
                                                                }}
                                                            >
                                                                {btn.icon}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination && pagination.num_pages > 1 && (
                        <div style={{
                            padding: '24px 32px',
                            borderTop: '1px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            background: 'var(--bg-surface)'
                        }}>
                            <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0, fontWeight: 500 }}>
                                Syncing <strong style={{ color: 'var(--text-main)' }}>page {pagination.current_page}</strong> of <strong style={{ color: 'var(--text-main)' }}>{pagination.num_pages}</strong>
                            </p>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={!pagination.has_previous}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px',
                                        background: pagination.has_previous ? 'var(--bg-card)' : 'var(--bg-surface)',
                                        color: pagination.has_previous ? 'var(--text-main)' : 'var(--text-muted)',
                                        border: '1px solid var(--border)',
                                        cursor: pagination.has_previous ? 'pointer' : 'default',
                                        fontSize: '14px', fontWeight: 600, transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={e => pagination.has_previous && (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                                    onMouseLeave={e => pagination.has_previous && (e.currentTarget.style.background = 'var(--bg-card)')}
                                ><ArrowLeft size={16} /> Previous</button>
                                <button
                                    onClick={() => setPage(p => p + 1)}
                                    disabled={!pagination.has_next}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px',
                                        background: pagination.has_next ? 'var(--bg-card)' : 'var(--bg-surface)',
                                        color: pagination.has_next ? 'var(--text-main)' : 'var(--text-muted)',
                                        border: '1px solid var(--border)',
                                        cursor: pagination.has_next ? 'pointer' : 'default',
                                        fontSize: '14px', fontWeight: 600, transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={e => pagination.has_next && (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                                    onMouseLeave={e => pagination.has_next && (e.currentTarget.style.background = 'var(--bg-card)')}
                                >Next <ArrowRight size={16} /></button>
                            </div>
                        </div>
                    )}
                </div>

            {/* Add / Edit Modal */}
            {showFormModal && (
                <div style={modalOverlayStyle} onClick={() => setShowFormModal(false)}>
                    <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>{selectedLead ? 'Edit Lead' : 'Add New Lead'}</h3>
                            <button onClick={() => setShowFormModal(false)} style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                color: 'var(--text-muted)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s'
                            }}
                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                            ><X size={18} strokeWidth={2.5} color="currentColor" /></button>
                        </div>
                        <form onSubmit={handleSaveLead} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Full Name *</label>
                                <input required style={modalInputStyle} value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} placeholder="Enter name" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Email Address</label>
                                <input style={modalInputStyle} value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="Enter email" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Phone Number *</label>
                                <input required style={modalInputStyle} value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="Enter phone" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>College</label>
                                <input style={modalInputStyle} value={formData.college_name} onChange={e => setFormData({ ...formData, college_name: e.target.value })} placeholder="Enter college" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Interested Course</label>
                                <input style={modalInputStyle} value={formData.interested_course} onChange={e => setFormData({ ...formData, interested_course: e.target.value })} placeholder="Enter course" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Status</label>
                                <select style={modalInputStyle} value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                    <option value="new">New</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="need_follow_up">Need Follow Up</option>
                                    <option value="converted">Converted</option>
                                </select>
                            </div>
                            <div style={{ gridColumn: 'span 2', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Notes</label>
                                <textarea style={{ ...modalInputStyle, height: '80px', padding: '12px', resize: 'none' }} value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} placeholder="Enter notes..." />
                            </div>
                            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '12px' }}>
                                <button type="submit" disabled={isSaving} style={{ flex: 1, height: '45px', background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                    {selectedLead ? 'Update Lead' : 'Save Lead'}
                                </button>
                                <button type="button" onClick={() => setShowFormModal(false)} style={{ flex: 1, height: '45px', background: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div style={modalOverlayStyle} onClick={() => setShowDeleteModal(false)}>
                    <div style={{ ...modalContentStyle, maxWidth: '400px', textAlign: 'center' }} onClick={e => e.stopPropagation()}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '32px', background: 'rgba(255,23,68,0.05)', color: '#ff1744', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', border: '1px solid rgba(255,23,68,0.1)' }}>
                            <AlertTriangle size={32} />
                        </div>
                        <h3 style={{ fontSize: '20px', fontWeight: 700, margin: '0 0 12px 0', color: 'var(--text-main)' }}>Confirm Delete</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: '0 0 24px 0' }}>Are you sure you want to remove <strong>{selectedLead?.full_name}</strong>? This action cannot be undone.</p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button onClick={handleDeleteConfirm} disabled={isSaving} style={{ flex: 1, height: '45px', background: '#ff1744', color: 'var(--text-on-accent)', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}>
                                {isSaving ? 'Deleting...' : 'Delete Lead'}
                            </button>
                            <button onClick={() => setShowDeleteModal(false)} style={{ flex: 1, height: '45px', background: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {showDetailModal && leadDetails && (
                <div style={modalOverlayStyle} onClick={() => setShowDetailModal(false)}>
                    <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '14px', background: 'var(--primary-glow)', border: '1px solid var(--border-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 700, color: 'var(--primary)' }}>
                                    {getInitials(leadDetails.full_name)}
                                </div>
                                <div>
                                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>{leadDetails.full_name}</h3>
                                    <span style={getStatusStyle(leadDetails.status)}>{leadDetails.status}</span>
                                </div>
                            </div>
                            <button onClick={() => setShowDetailModal(false)} style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                color: 'var(--text-muted)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s'
                            }}
                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                            ><X size={18} strokeWidth={2.5} color="currentColor" /></button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Email</label>
                                <p style={{ margin: 0, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}><Mail size={14} /> {leadDetails.email || 'N/A'}</p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Phone</label>
                                <p style={{ margin: 0, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}><Smartphone size={14} /> {leadDetails.phone}</p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>College</label>
                                <p style={{ margin: 0, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}><User size={14} /> {leadDetails.college_name || 'N/A'}</p>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Course</label>
                                <p style={{ margin: 0, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}><Briefcase size={14} /> {leadDetails.interested_course || 'N/A'}</p>
                            </div>
                        </div>

                        {leadDetails.ai_explanation && (
                            <div style={{ marginTop: '24px', padding: '16px', borderRadius: '16px', background: 'var(--bg-surface)', border: '1px solid var(--primary-glow)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--primary)', fontWeight: 700, fontSize: '14px', marginBottom: '8px' }}>
                                    <Shield size={16} /> AI Growth Advisor Insights
                                </div>
                                {typeof leadDetails.ai_explanation === 'object' ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-main)', fontWeight: 600 }}>{leadDetails.ai_explanation.summary}</p>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                            {leadDetails.ai_explanation.reasons?.map((reason: string, i: number) => (
                                                <p key={i} style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>• {reason}</p>
                                            ))}
                                        </div>
                                        <div style={{ marginTop: '4px', fontSize: '12px', color: 'var(--primary)' }}>
                                            <strong>Action:</strong> {leadDetails.ai_explanation.action_required}
                                        </div>
                                    </div>
                                ) : (
                                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-main)', lineHeight: '1.6' }}>{leadDetails.ai_explanation}</p>
                                )}
                            </div>
                        )}

                        <div style={{ marginTop: '24px' }}>
                            <label style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Internal Notes</label>
                            <div style={{ marginTop: '8px', padding: '16px', borderRadius: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border)', minHeight: '60px', color: 'var(--text-main)', fontSize: '14px' }}>
                                {leadDetails.notes || 'No notes available.'}
                            </div>
                        </div>

                        <div style={{ marginTop: '32px', display: 'flex', gap: '12px' }}>
                            <button onClick={() => { setShowDetailModal(false); handleOpenEdit(leadDetails.id); }} style={{ flex: 1, height: '45px', background: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <Edit2 size={18} /> Edit Lead
                            </button>
                            <button onClick={() => { setShowDetailModal(false); handleOpenConvert(leadDetails); }} style={{ flex: 1, height: '45px', background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <Repeat size={18} /> Convert to Student
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Convert Modal */}
            {showConvertModal && selectedLead && (
                <div style={modalOverlayStyle} onClick={() => setShowConvertModal(false)}>
                    <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>Convert to Student</h3>
                                <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '13px' }}>Finalize admission for {selectedLead.full_name}</p>
                            </div>
                            <button onClick={() => setShowConvertModal(false)} style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                color: 'var(--text-muted)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s'
                            }}
                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                            ><X size={18} strokeWidth={2.5} color="currentColor" /></button>
                        </div>
                        <form onSubmit={handleConvertConfirm} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Total Fees *</label>
                                    <input type="number" required style={modalInputStyle} value={convertData.total_fees} onChange={e => setConvertData({ ...convertData, total_fees: Number(e.target.value) })} />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Paid Fees *</label>
                                    <input type="number" required style={modalInputStyle} value={convertData.paid_fees} onChange={e => setConvertData({ ...convertData, paid_fees: Number(e.target.value) })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Admission Date *</label>
                                <input type="date" required style={modalInputStyle} value={convertData.admission_date} onChange={e => setConvertData({ ...convertData, admission_date: e.target.value })} />
                            </div>
                            <div style={{ padding: '16px', borderRadius: '16px', background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <Repeat size={24} color="var(--primary)" />
                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-main)' }}>This will create a student record and permanently remove the lead from your enquiry list.</p>
                            </div>
                            <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                                <button type="submit" disabled={isSaving} style={{ flex: 1, height: '45px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    {isSaving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />}
                                    Finalize Admission
                                </button>
                                <button type="button" onClick={() => setShowConvertModal(false)} style={{ flex: 1, height: '45px', background: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border)', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeadsPage;
