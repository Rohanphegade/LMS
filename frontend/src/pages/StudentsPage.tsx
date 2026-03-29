import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Edit2, Phone, MessageCircle, Folder, Trash2, Plus, ArrowLeft, ArrowRight, CheckCircle2, Check, X, Loader2, Save, AlertTriangle, Book, Calendar, DollarSign, Mail, Smartphone, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Student {
    id: number;
    full_name: string;
    email: string;
    phone: string;
    course_name: string;
    status: string;
    total_fees: number;
    paid_fees: number;
    remaining_fees: number;
    certificate_id: string | null;
    admission_date?: string;
    completion_date?: string;
    lms_username?: string;
}

interface Pagination {
    current_page: number;
    num_pages: number;
    has_next: boolean;
    has_previous: boolean;
    total_count: number;
}

const StudentsPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [students, setStudents] = useState<Student[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [courseFilter, setCourseFilter] = useState('');
    const [availableCourses, setAvailableCourses] = useState<string[]>([]);
    const [page, setPage] = useState(1);

    // Modal states
    const [showFormModal, setShowFormModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Form state
    const [formData, setFormData] = useState<Partial<Student>>({
        full_name: '',
        email: '',
        phone: '',
        course_name: '',
        total_fees: 0,
        paid_fees: 0,
        admission_date: new Date().toISOString().split('T')[0],
        status: 'active',
        lms_username: '',
        certificate_id: ''
    });

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
            });
            if (searchQuery) params.append('q', searchQuery);
            if (statusFilter && statusFilter !== 'All Status') params.append('status', statusFilter);
            if (courseFilter) params.append('course', courseFilter);

            const res = await fetch(`/api/students/?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setStudents(data.students);
            setPagination(data.pagination);
            if (data.unique_courses) {
                setAvailableCourses(data.unique_courses);
            }
        } catch (error) {
            console.error("Error fetching students:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, [page]);

    const handleApplyFilters = () => {
        setPage(1);
        fetchStudents();
    };

    const handleOpenAdd = () => {
        setSelectedStudent(null);
        setFormData({
            full_name: '',
            email: '',
            phone: '',
            course_name: '',
            total_fees: 0,
            paid_fees: 0,
            admission_date: new Date().toISOString().split('T')[0],
            status: 'active',
            lms_username: '',
            certificate_id: ''
        });
        setShowFormModal(true);
    };

    const handleOpenEdit = async (student: Student) => {
        setSelectedStudent(student);
        try {
            const res = await fetch(`/api/students/${student.id}/`);
            if (res.ok) {
                const fullData = await res.json();
                setFormData(fullData);
            } else {
                // Fallback to list data if detail fails
                setFormData({ ...student, admission_date: new Date().toISOString().split('T')[0] });
            }
        } catch (e) {
            setFormData({ ...student, admission_date: new Date().toISOString().split('T')[0] });
        }
        setShowFormModal(true);
    };

    const handleOpenDetail = async (student: Student) => {
        setSelectedStudent(student);
        try {
            const res = await fetch(`/api/students/${student.id}/`);
            if (res.ok) {
                const fullData = await res.json();
                setSelectedStudent(fullData);
            }
        } catch (e) {
            console.error("Error loading detail:", e);
        }
        setShowDetailModal(true);
    };

    const handleOpenDelete = (student: Student) => {
        setSelectedStudent(student);
        setShowDeleteModal(true);
    };

    const handleSaveStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const url = selectedStudent
                ? `/api/students/${selectedStudent.id}/update/`
                : `/api/students/create/`;

            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1]
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                setShowFormModal(false);
                fetchStudents();
            } else {
                const err = await res.json();
                alert(err.message || "Failed to save student");
            }
        } catch (error) {
            alert("Network error. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!selectedStudent) return;
        setIsSaving(true);
        try {
            const res = await fetch(`/api/students/${selectedStudent.id}/delete/`, {
                method: 'POST',
                headers: {
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1]
                }
            });
            if (res.ok) {
                setShowDeleteModal(false);
                fetchStudents();
            }
        } catch (error) {
            alert("Failed to delete student");
        } finally {
            setIsSaving(false);
        }
    };

    const getStatusStyle = (status: string): React.CSSProperties => {
        const map: Record<string, { bg: string; color: string }> = {
            active: { bg: 'var(--primary-glow)', color: 'var(--primary)' },
            completed: { bg: 'rgba(157,0,255,0.1)', color: '#c084fc' },
            dropped: { bg: 'rgba(255,157,0,0.1)', color: '#ff9d00' },
        };
        const s = map[status?.toLowerCase()] ?? { bg: 'var(--bg-surface)', color: 'var(--text-muted)' };
        return { fontSize: '11px', fontWeight: 600, padding: '4px 12px', borderRadius: '20px', background: s.bg, color: s.color, whiteSpace: 'nowrap', textTransform: 'capitalize', border: `1px solid ${s.color}30` };
    };

    const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? 'ST';

    const cardBaseStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: 'var(--shadow-md)'
    };

    const modalOverlayStyle: React.CSSProperties = {
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        background: 'var(--backdrop)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '20px'
    };

    const modalContentStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        width: '100%',
        maxWidth: '600px',
        maxHeight: '90vh',
        overflowY: 'auto',
        position: 'relative',
        boxShadow: 'var(--shadow-lg)'
    };

    const inputStyle: React.CSSProperties = {
        width: '100%',
        height: '45px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '0 16px',
        color: 'var(--text-main)',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box'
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
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg>
                    </div>
                    <div>
                        <h2 style={{ fontSize: '32px', fontWeight: 850, margin: 0, letterSpacing: '-1px', background: 'linear-gradient(to right, var(--text-main), var(--primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Students</h2>
                        <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: '4px 0 0 0', fontWeight: 500 }}>Manage enrollments and tracking</p>
                    </div>
                </div>
                {!user?.is_student && (
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <button onClick={handleOpenAdd} style={{
                            display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 28px',
                            borderRadius: '14px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
                            background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none',
                            boxShadow: 'var(--shadow-md)',
                            transition: 'all 0.3s ease',
                        }}>
                            <Plus size={20} strokeWidth={3} /> Add Student
                        </button>
                    </div>
                )}
            </div>

            {/* Filter section */}
            <div style={{
                ...cardBaseStyle,
                padding: '24px',
                display: 'flex',
                alignItems: 'center',
                gap: '20px',
                flexWrap: 'wrap',
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary)', fontWeight: 700, fontSize: '16px' }}>
                    <Filter size={20} /> <span style={{ textTransform: 'uppercase', letterSpacing: '1px' }}>Quick Filters</span>
                </div>

                <div style={{ flex: 1, minWidth: '250px', position: 'relative' }}>
                    <Search style={{ position: 'absolute', top: '50%', transform: 'translateY(-50%)', left: '16px' }} size={18} color="var(--text-muted)" />
                    <input
                        type="text"
                        placeholder="Search Name, email, or phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()}
                        style={{
                            ...inputStyle,
                            padding: '0 20px 0 46px',
                            height: '48px',
                            fontSize: '15px',
                            transition: 'all 0.3s ease'
                        }}
                    />
                </div>

                <div style={{ minWidth: '180px' }}>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        style={{
                            ...inputStyle,
                            height: '48px',
                            borderRadius: '14px',
                            cursor: 'pointer',
                            fontSize: '15px'
                        }}
                    >
                        <option value="All Status" style={{ background: 'var(--bg-card)' }}>All Status</option>
                        <option value="active" style={{ background: 'var(--bg-card)' }}>Active</option>
                        <option value="completed" style={{ background: 'var(--bg-card)' }}>Completed</option>
                        <option value="dropped" style={{ background: 'var(--bg-card)' }}>Dropped</option>
                    </select>
                </div>

                <div style={{ minWidth: '180px' }}>
                    <select
                        value={courseFilter}
                        onChange={(e) => setCourseFilter(e.target.value)}
                        style={{
                            ...inputStyle,
                            height: '48px',
                            borderRadius: '14px',
                            cursor: 'pointer',
                            fontSize: '15px'
                        }}
                    >
                        <option value="" style={{ background: 'var(--bg-card)' }}>All Courses</option>
                        {availableCourses.map(course => (
                            <option key={course} value={course} style={{ background: 'var(--bg-card)' }}>
                                {course}
                            </option>
                        ))}
                    </select>
                </div>

                <button
                    onClick={handleApplyFilters}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        height: '48px', padding: '0 32px', borderRadius: '14px',
                        background: 'var(--primary)',
                        color: 'var(--text-on-accent)', border: 'none', fontWeight: 700, fontSize: '15px', cursor: 'pointer',
                        boxShadow: 'var(--shadow-sm)',
                        transition: 'all 0.3s ease'
                    }}
                >
                    <Check size={20} /> Apply
                </button>
            </div>

            {/* Content Section */}
            <div style={{
                    ...cardBaseStyle,
                    padding: 0,
                    overflow: 'hidden',
                }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, textAlign: 'left', minWidth: '1000px' }}>
                            <thead style={{
                                background: 'var(--bg-surface)',
                                borderBottom: '1px solid var(--border)'
                            }}>
                                <tr>
                                    {['Student Information', 'Course / Program', 'Status', 'Payments', 'Certificate', 'Actions'].map((head, i) => (
                                        <th key={i} style={{
                                            padding: '20px 24px',
                                            fontSize: '13px',
                                            fontWeight: 700,
                                            color: (head.includes('Course') || head.includes('Program')) ? 'var(--text-main)' : 'var(--text-muted)',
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
                                            <div style={{ fontSize: '18px', fontWeight: 600, letterSpacing: '0.5px' }}>Gathering student data...</div>
                                        </div>
                                    </td></tr>
                                ) : students.length === 0 ? (
                                    <tr><td colSpan={6} style={{ padding: '80px', textAlign: 'center' }}>
                                        <div style={{ color: 'var(--border)', marginBottom: '16px' }}><Search size={48} opacity={0.3} /></div>
                                        <div style={{ fontSize: '18px', color: 'var(--text-muted)', fontWeight: 500 }}>No students found matching your criteria.</div>
                                    </td></tr>
                                ) : (
                                    students.map(student => (
                                        <tr key={student.id}
                                            onClick={() => handleOpenDetail(student)}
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
                                                        {getInitials(student.full_name)}
                                                    </div>
                                                    <div>
                                                        <p style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-main)', letterSpacing: '0.2px' }}>{student.full_name}</p>
                                                        <p style={{ fontSize: '13px', margin: '4px 0 0 0', color: 'var(--text-muted)', fontWeight: 500 }}>{student.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                                                    <span style={{ fontSize: '14px', color: 'var(--text-main)', fontWeight: 500 }}>{student.course_name}</span>
                                                </div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}><span style={getStatusStyle(student.status)}>{student.status}</span></td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                                    <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)' }}>₹ {student.paid_fees.toLocaleString('en-IN')}</div>
                                                    <div style={{ fontSize: '11px', fontWeight: 600, color: '#ff4081', opacity: 0.9 }}>₹ {student.remaining_fees.toLocaleString('en-IN')} DUE</div>
                                                </div>
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                {student.certificate_id ? (
                                                    <span style={{
                                                        color: '#c084fc',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '6px',
                                                        fontSize: '13px',
                                                        fontWeight: 600,
                                                        background: 'rgba(192,132,252,0.1)',
                                                        padding: '6px 12px',
                                                        borderRadius: '10px',
                                                        border: '1px solid rgba(192,132,252,0.2)',
                                                        width: 'fit-content'
                                                    }}><CheckCircle2 size={16} /> Issued</span>
                                                ) : (
                                                    <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Pending</span>
                                                )}
                                            </td>
                                            <td style={{ padding: '20px 24px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={e => e.stopPropagation()}>
                                                    {[
                                                        { icon: <Eye size={16} />, color: '#00e5ff', title: 'View Detail', onClick: (e: any) => { e.stopPropagation(); handleOpenDetail(student); } },
                                                        { icon: <Edit2 size={16} />, color: '#ffd700', title: 'Edit Student', onClick: (e: any) => { e.stopPropagation(); handleOpenEdit(student); }, hide: user?.is_student },
                                                        { icon: <Phone size={16} />, color: '#2dd4bf', title: 'Call', onClick: (e: any) => { e.stopPropagation(); window.open(`tel:${student.phone}`, '_self'); } },
                                                        { icon: <MessageCircle size={16} />, color: '#25D366', title: 'WhatsApp', onClick: (e: any) => { e.stopPropagation(); window.open(`https://wa.me/91${student.phone}`, '_blank'); } },
                                                        { icon: <Folder size={16} />, color: '#448aff', title: 'View Documents', onClick: (e: any) => { e.stopPropagation(); navigate(`/admin/documents?student_id=${student.id}`); } },
                                                        { icon: <Upload size={16} />, color: '#c084fc', title: 'Upload Document', onClick: (e: any) => { e.stopPropagation(); navigate(`/admin/students/${student.id}/upload`); }, hide: user?.is_student },
                                                        { icon: <Trash2 size={16} />, color: '#ff1744', title: 'Delete', onClick: (e: any) => { e.stopPropagation(); handleOpenDelete(student); }, hide: user?.is_student },
                                                    ].filter(btn => !btn.hide).map((btn, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={btn.onClick}
                                                            title={btn.title}
                                                            style={{
                                                                width: '34px', height: '34px', borderRadius: '10px',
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
                                                            }}
                                                            onMouseLeave={e => {
                                                                e.currentTarget.style.background = 'var(--bg-surface)';
                                                                e.currentTarget.style.color = btn.color;
                                                                e.currentTarget.style.transform = 'translateY(0)';
                                                            }}
                                                        >
                                                            {btn.icon}
                                                        </button>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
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
                                Showing page <strong style={{ color: 'var(--text-main)' }}>{pagination.current_page}</strong> of <strong style={{ color: 'var(--text-main)' }}>{pagination.num_pages}</strong>
                            </p>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={!pagination.has_previous}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px',
                                        background: pagination.has_previous ? 'var(--bg-card-hover)' : 'var(--bg-surface)',
                                        color: pagination.has_previous ? 'var(--text-main)' : 'var(--text-muted)',
                                        border: '1px solid var(--border)',
                                        cursor: pagination.has_previous ? 'pointer' : 'default',
                                        fontSize: '14px', fontWeight: 600, transition: 'all 0.2s'
                                    }}
                                ><ArrowLeft size={16} /> Previous</button>
                                <button
                                    onClick={() => setPage(p => p + 1)}
                                    disabled={!pagination.has_next}
                                    style={{
                                        display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px',
                                        background: pagination.has_next ? 'var(--bg-card-hover)' : 'var(--bg-surface)',
                                        color: pagination.has_next ? 'var(--text-main)' : 'var(--text-muted)',
                                        border: '1px solid var(--border)',
                                        cursor: pagination.has_next ? 'pointer' : 'default',
                                        fontSize: '14px', fontWeight: 600, transition: 'all 0.2s'
                                    }}
                                >Next <ArrowRight size={16} /></button>
                            </div>
                        </div>
                    )}
                </div>


            {/* Modals */}
            {showFormModal && (
                <div style={modalOverlayStyle} onClick={() => setShowFormModal(false)}>
                    <div style={modalContentStyle} onClick={e => e.stopPropagation()}>
                        <div style={{ padding: '24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontWeight: 700, color: 'var(--text-main)' }}>{selectedStudent ? 'Edit Student' : 'Add New Student'}</h3>
                            <button onClick={() => setShowFormModal(false)} style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                color: 'var(--text-muted)', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s'
                            }}
                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                            ><X size={20} strokeWidth={2.5} color="currentColor" /></button>
                        </div>
                        <form onSubmit={handleSaveStudent} style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Full Name</label>
                                    <input required style={inputStyle} value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Email Address</label>
                                    <input required type="email" style={inputStyle} value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Phone Number</label>
                                    <input required style={inputStyle} value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Course Name</label>
                                    <input required style={inputStyle} value={formData.course_name} onChange={e => setFormData({ ...formData, course_name: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Total Fees</label>
                                    <input type="number" style={inputStyle} value={formData.total_fees} onChange={e => setFormData({ ...formData, total_fees: parseFloat(e.target.value) })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Paid Fees</label>
                                    <input type="number" style={inputStyle} value={formData.paid_fees} onChange={e => setFormData({ ...formData, paid_fees: parseFloat(e.target.value) })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Admission Date</label>
                                    <input type="date" style={inputStyle} value={formData.admission_date} onChange={e => setFormData({ ...formData, admission_date: e.target.value })} />
                                </div>
                                <div>
                                    <label style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block' }}>Status</label>
                                    <select style={inputStyle} value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                        <option value="active" style={{ background: 'var(--bg-card)' }}>Active</option>
                                        <option value="completed" style={{ background: 'var(--bg-card)' }}>Completed</option>
                                        <option value="dropped" style={{ background: 'var(--bg-card)' }}>Dropped</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ marginTop: '10px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setShowFormModal(false)} style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border)', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={isSaving} style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                    {selectedStudent ? 'Update Student' : 'Save Student'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showDetailModal && selectedStudent && (
                <div style={modalOverlayStyle} onClick={() => setShowDetailModal(false)}>
                    <div style={{ ...modalContentStyle, maxWidth: '750px' }} onClick={e => e.stopPropagation()}>
                        <div style={{
                            padding: '40px 32px',
                            background: 'var(--primary-glow)',
                            position: 'relative',
                            borderBottom: '1px solid var(--border-glow)'
                        }}>
                            <button onClick={() => setShowDetailModal(false)} style={{
                                position: 'absolute', top: '24px', right: '24px',
                                background: 'var(--bg-card)', border: '1px solid var(--border)',
                                color: 'var(--text-muted)', width: '36px', height: '36px',
                                borderRadius: '50%', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                transition: 'all 0.2s',
                                zIndex: 10
                            }}
                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-main)'; e.currentTarget.style.borderColor = 'var(--text-muted)'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                            ><X size={18} strokeWidth={2.5} color="currentColor" /></button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'var(--bg-card)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800, color: 'var(--primary)' }}>
                                    {getInitials(selectedStudent.full_name)}
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <h2 style={{ margin: 0, fontSize: '32px', fontWeight: 800, color: 'var(--text-main)' }}>{selectedStudent.full_name}</h2>
                                        <span style={getStatusStyle(selectedStudent.status)}>{selectedStudent.status}</span>
                                    </div>
                                    <p style={{ margin: '8px 0 0 0', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}><Mail size={16} /> {selectedStudent.email} • <Smartphone size={16} /> {selectedStudent.phone}</p>
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px' }}><Book size={16} /> Course Details</h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                        <div style={{ background: 'var(--bg-surface)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Enrollment</div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{selectedStudent.course_name}</div>
                                        </div>
                                        <div style={{ background: 'var(--bg-surface)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Certificate ID</div>
                                            <div style={{ fontWeight: 600, color: '#c084fc' }}>{selectedStudent.certificate_id || 'Not Issued Yet'}</div>
                                        </div>
                                        <div style={{ background: 'var(--bg-surface)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>LMS Access</div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>{selectedStudent.lms_username || 'None'}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                                <div>
                                    <h4 style={{ margin: '0 0 16px 0', fontSize: '14px', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px', display: 'flex', alignItems: 'center', gap: '8px' }}><DollarSign size={16} /> Financial Status</h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                        <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>TOTAL FEES</div>
                                            <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-main)' }}>₹{selectedStudent.total_fees.toLocaleString()}</div>
                                        </div>
                                        <div style={{ background: 'rgba(0,200,83,0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(0,200,83,0.1)' }}>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>PAID</div>
                                            <div style={{ fontSize: '18px', fontWeight: 800, color: '#00c853' }}>₹{selectedStudent.paid_fees.toLocaleString()}</div>
                                        </div>
                                        <div style={{ background: 'rgba(255,23,68,0.05)', padding: '16px', borderRadius: '16px', border: '1px solid rgba(255,23,68,0.1)', gridColumn: 'span 2' }}>
                                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>DUE AMOUNT</div>
                                            <div style={{ fontSize: '20px', fontWeight: 800, color: '#ff1744' }}>₹{selectedStudent.remaining_fees.toLocaleString()}</div>
                                        </div>
                                    </div>
                                </div>

                                <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Admission Date</div>
                                    <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}><Calendar size={14} /> {selectedStudent.admission_date ? new Date(selectedStudent.admission_date).toLocaleDateString('en-IN', { dateStyle: 'long' }) : 'N/A'}</div>
                                </div>
                            </div>
                        </div>

                        <div style={{ padding: '24px 32px', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                            {!user?.is_student && (
                                <>
                                    <button onClick={() => navigate(`/admin/students/${selectedStudent.id}/upload`)} style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--bg-card)', color: 'var(--primary)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                                        <Upload size={18} /> Upload Document
                                    </button>
                                    <button onClick={() => { setShowDetailModal(false); handleOpenEdit(selectedStudent); }} style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Edit2 size={18} /> Edit Profile
                                    </button>
                                </>
                            )}
                            {user?.is_student && (
                                <button onClick={() => setShowDetailModal(false)} style={{ padding: '12px 24px', borderRadius: '12px', background: 'var(--primary)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
                                    Close
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showDeleteModal && selectedStudent && (
                <div style={modalOverlayStyle} onClick={() => setShowDeleteModal(false)}>
                    <div style={{ ...modalContentStyle, maxWidth: '400px', textAlign: 'center', padding: '32px' }} onClick={e => e.stopPropagation()}>
                        <div style={{ width: '64px', height: '64px', borderRadius: '20px', background: 'rgba(255,23,68,0.1)', color: '#ff1744', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                            <AlertTriangle size={32} />
                        </div>
                        <h3 style={{ margin: '0 0 12px 0', fontSize: '20px', color: 'var(--text-main)' }}>Delete Student?</h3>
                        <p style={{ margin: '0 0 24px 0', color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>Are you sure you want to delete <strong>{selectedStudent.full_name}</strong>? This action cannot be undone.</p>
                        <div className="flex gap-4 items-center w-full md:w-auto" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <button onClick={() => setShowDeleteModal(false)} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: 'var(--bg-surface)', color: 'var(--text-main)', border: '1px solid var(--border)', cursor: 'pointer' }}>Cancel</button>
                            <button onClick={handleDeleteConfirm} disabled={isSaving} style={{ flex: 1, padding: '12px', borderRadius: '12px', background: '#ff1744', color: 'var(--text-on-accent)', border: 'none', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StudentsPage;
