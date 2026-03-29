import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Search, FileText, Upload, Trash2, Eye, File, Image as ImageIcon,
    X, Check, Loader2, Filter, ArrowLeft, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface Document {
    id: number;
    student_name: string;
    student_id: number;
    document_type: string;
    document_type_display: string;
    other_document_name: string | null;
    uploaded_at: string;
    file_url: string;
    is_previewable: boolean;
    file_extension: string;
    file_category: string;
}

interface Pagination {
    current_page: number;
    num_pages: number;
    has_next: boolean;
    has_previous: boolean;
    total_count: number;
}

const DocumentsPage: React.FC = () => {
    const { user } = useAuth();
    const [documents, setDocuments] = useState<Document[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [studentNameFilter, setStudentNameFilter] = useState('');
    const [documentTypeFilter, setDocumentTypeFilter] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const location = useLocation();
    const navigate = useNavigate();
    const [studentIdFilter, setStudentIdFilter] = useState<string | null>(new URLSearchParams(location.search).get('student_id'));
    const [page, setPage] = useState(1);

    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    // Upload Modal States
    const [uploadStudentId, setUploadStudentId] = useState('');
    const [uploadDocType, setUploadDocType] = useState('offer_letter');
    const [uploadOtherName, setUploadOtherName] = useState('');
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    // For student search in upload modal
    const [students, setStudents] = useState<any[]>([]);
    const [studentSearch, setStudentSearch] = useState('');

    // Fetch students for the dropdown
    useEffect(() => {
        if (!isUploadModalOpen) return;
        const fetchStudents = async () => {
            try {
                const res = await fetch(`/api/students/?q=${studentSearch}`);
                const data = await res.json();
                setStudents(data.students || []);
            } catch (e) {
                console.error(e);
            }
        };
        const timer = setTimeout(() => fetchStudents(), 300);
        return () => clearTimeout(timer);
    }, [studentSearch, isUploadModalOpen]);

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadStudentId || !uploadFile) return alert("Student and File are required");

        setUploading(true);
        const formData = new FormData();
        formData.append('student_id', uploadStudentId);
        formData.append('document_type', uploadDocType);
        if (uploadDocType === 'other') formData.append('other_document_name', uploadOtherName);
        formData.append('file', uploadFile);

        try {
            const res = await fetch('/api/documents/upload/', {
                method: 'POST',
                body: formData
            });
            if (!res.ok) throw new Error("Upload failed");
            setIsUploadModalOpen(false);
            setUploadStudentId('');
            setUploadFile(null);
            setUploadDocType('offer_letter');
            setUploadOtherName('');
            setStudentSearch('');
            fetchDocuments();
        } catch (error) {
            console.error("Upload Error:", error);
            alert("Failed to upload document");
        } finally {
            setUploading(false);
        }
    };

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
            });

            if (studentIdFilter) params.append('student_id', studentIdFilter);
            if (studentNameFilter) params.append('student_name', studentNameFilter);
            if (documentTypeFilter && documentTypeFilter !== 'All Types') params.append('document_type', documentTypeFilter);
            if (fromDate) params.append('from_date', fromDate);
            if (toDate) params.append('to_date', toDate);

            const res = await fetch(`/api/documents/?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch");
            const data = await res.json();
            setDocuments(data.documents);
            setPagination(data.pagination);
        } catch (error) {
            console.error("Error fetching documents:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [page, studentIdFilter]);

    const handleApplyFilters = () => {
        setPage(1);
        fetchDocuments();
    };

    const handleResetFilters = () => {
        setStudentNameFilter('');
        setDocumentTypeFilter('');
        setFromDate('');
        setToDate('');
        setStudentIdFilter(null);
        setPage(1);
        navigate('/admin/documents', { replace: true });
        setTimeout(() => fetchDocuments(), 0);
    };

    useEffect(() => {
        const sid = new URLSearchParams(location.search).get('student_id');
        if (sid !== studentIdFilter) {
            setStudentIdFilter(sid);
        }
    }, [location.search]);

    const handleDeleteDocument = async (docId: number) => {
        if (!window.confirm("Are you sure you want to delete this document?")) return;
        try {
            const res = await fetch(`/api/documents/${docId}/delete/`, { method: 'DELETE' });
            if (!res.ok) throw new Error("Delete failed");
            fetchDocuments(); // Refresh the list
        } catch (error) {
            console.error("Error deleting document:", error);
            alert("Failed to delete document.");
        }
    };

    const getFileCategoryStyle = (category: string, _ext: string) => {
        let bg = 'var(--bg-card)';
        let color = 'var(--text-muted)';
        let icon = <File size={14} />;

        if (category === 'pdf') {
            bg = 'rgba(255,23,68,0.08)'; color = '#ff1744'; icon = <FileText size={14} />;
        } else if (category === 'image') {
            bg = 'var(--accent-glow)'; color = 'var(--accent)'; icon = <ImageIcon size={14} />;
        } else if (category === 'office') {
            bg = 'var(--primary-glow)'; color = 'var(--primary)'; icon = <File size={14} />;
        }

        return { bg, color, icon };
    };

    const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) ?? 'ST';

    const formatDate = (dateString: string) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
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
        width: '100%',
        height: '38px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        padding: '0 12px',
        color: 'var(--text-main)',
        fontSize: '13px',
        outline: 'none',
        boxSizing: 'border-box'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit','Inter',system-ui,sans-serif", color: 'var(--text-main)' }}>

            {/* Header section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ background: 'var(--primary-glow)', padding: '10px', borderRadius: '12px', color: 'var(--primary)' }}>
                        <FileText size={24} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, margin: 0, letterSpacing: '-0.5px', color: 'var(--text-main)' }}>Documents</h2>
                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: 0 }}>Securely manage and preview student records</p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {!user?.is_student && (
                        <button
                            onClick={() => setIsUploadModalOpen(true)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: '8px', height: '42px', padding: '0 20px', borderRadius: '10px',
                                background: 'var(--primary)', color: '#fff', border: 'none',
                                fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s'
                            }}
                        >
                            <Upload size={18} /> Upload New
                        </button>
                    )}
                </div>
            </div>

            {studentIdFilter && documents.length > 0 && (
                <div style={{ 
                    background: 'rgba(68, 138, 255, 0.05)', 
                    padding: '12px 20px', 
                    borderRadius: '16px', 
                    border: '1px dashed var(--primary)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                            {getInitials(documents[0].student_name)}
                        </div>
                        <div>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'block' }}>Filtering by Student</span>
                            <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-main)' }}>{documents[0].student_name}</span>
                        </div>
                    </div>
                    <button 
                        onClick={handleResetFilters} 
                        style={{ 
                            padding: '8px 16px', borderRadius: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                        }}
                    >View All Documents</button>
                </div>
            )}

            {/* Filter section */}
            <div style={{ ...cardBaseStyle, padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)', fontWeight: 600, fontSize: '15px' }}>
                    <Filter size={18} color="var(--primary)" /> Advanced Filters
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
                    {/* Student Name */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Student Name</label>
                        <input type="text" placeholder="Search by name" value={studentNameFilter} onChange={(e) => setStudentNameFilter(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleApplyFilters()} style={inputBaseStyle} onFocus={e => e.currentTarget.style.border = '1px solid var(--primary)'} onBlur={e => e.currentTarget.style.border = '1px solid var(--border)'} />
                    </div>

                    {/* Document Type */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Document Type</label>
                        <select value={documentTypeFilter} onChange={(e) => setDocumentTypeFilter(e.target.value)} style={{ ...inputBaseStyle, cursor: 'pointer', appearance: 'none' }}>
                            <option value="All Types" style={{ background: 'var(--bg-card)' }}>All</option>
                            <option value="offer_letter" style={{ background: 'var(--bg-card)' }}>Offer Letter</option>
                            <option value="internship_certificate" style={{ background: 'var(--bg-card)' }}>Internship Certificate</option>
                            <option value="experience_letter" style={{ background: 'var(--bg-card)' }}>Experience Letter</option>
                            <option value="other_certificate" style={{ background: 'var(--bg-card)' }}>Other Certificate</option>
                            <option value="other" style={{ background: 'var(--bg-card)' }}>Other</option>
                        </select>
                    </div>

                    {/* From Date */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Upload Date (From)</label>
                        <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} style={{ ...inputBaseStyle, color: fromDate ? 'var(--text-main)' : 'var(--text-muted)' }} />
                    </div>

                    {/* To Date */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Upload Date (To)</label>
                        <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} style={{ ...inputBaseStyle, color: toDate ? 'var(--text-main)' : 'var(--text-muted)' }} />
                    </div>

                    {/* Apply Buttons */}
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                        <button onClick={handleApplyFilters} style={{ flex: 1, height: '38px', borderRadius: '8px', background: 'var(--primary)', border: 'none', color: '#fff', fontWeight: 600, fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                            <Check size={14} /> Apply
                        </button>
                        <button onClick={handleResetFilters} style={{ height: '38px', padding: '0 16px', borderRadius: '8px', background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)', fontSize: '13px', cursor: 'pointer' }}>
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* Document Content Area */}
            {loading ? (
                <div style={{ ...cardBaseStyle, padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                    <Loader2 size={32} className="animate-spin" color="var(--primary)" />
                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>Fetching documents...</p>
                </div>
            ) : documents.length === 0 ? (
                <div style={{ ...cardBaseStyle, padding: '80px', textAlign: 'center' }}>
                    <FileText size={48} color="var(--border)" style={{ margin: '0 auto 16px' }} />
                    <h3 style={{ margin: 0, fontWeight: 700, color: 'var(--text-main)' }}>No documents found</h3>
                    <p style={{ color: 'var(--text-muted)', margin: '8px 0 0 0' }}>Try adjusting your filters or upload a new document.</p>
                </div>
            ) : (
                <div style={{ ...cardBaseStyle, padding: 0, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '900px' }}>
                            <thead style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                                <tr>
                                    {['Student Name', 'Document Type', 'Format', 'Uploaded At', 'Actions'].map((head, i) => (
                                        <th key={i} style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{head}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {documents.map(doc => {
                                    const fStyle = getFileCategoryStyle(doc.file_category, doc.file_extension);
                                    const docLabel = doc.document_type === 'other' && doc.other_document_name
                                        ? `Other (${doc.other_document_name})`
                                        : doc.document_type_display;

                                    return (
                                        <tr key={doc.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}
                                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                                            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                        >
                                            <td style={{ padding: '16px 20px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', flexShrink: 0, border: '1px solid var(--border)' }}>
                                                        {getInitials(doc.student_name)}
                                                    </div>
                                                    <p style={{ fontSize: '14px', fontWeight: 600, margin: 0, color: 'var(--text-main)' }}>{doc.student_name}</p>
                                                </div>
                                            </td>
                                            <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-main)', fontWeight: 500 }}>
                                                {docLabel}
                                            </td>
                                            <td style={{ padding: '16px 20px' }}>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '20px', background: fStyle.bg, color: fStyle.color, border: `1px solid ${fStyle.color}30`, textTransform: 'uppercase' }}>
                                                    {fStyle.icon} {doc.file_extension}
                                                </span>
                                            </td>
                                            <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>
                                                {formatDate(doc.uploaded_at)}
                                            </td>
                                            <td style={{ padding: '16px 20px' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <button title={doc.is_previewable ? "Preview Document" : "Download Document"} style={{
                                                        display: 'flex', alignItems: 'center', gap: '6px',
                                                        height: '28px', padding: '0 10px', borderRadius: '6px',
                                                        background: 'var(--primary-glow)', color: 'var(--primary)', border: '1px solid var(--border-glow)',
                                                        fontSize: '11px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                                                    }}
                                                        onClick={() => {
                                                            const BASE_URL = "https://students1.simplesphere.in";

                                                            const fileUrl = doc.file_url.startsWith('http')
                                                                ? doc.file_url
                                                                : `${BASE_URL}${doc.file_url}`;

                                                            window.open(fileUrl, '_blank');
                                                        }}
                                                    >
                                                        <Eye size={14} /> {doc.is_previewable ? 'Preview' : 'Download'}
                                                    </button>
 
                                                    {!user?.is_student && (
                                                        <button title="Delete Document" style={{
                                                            width: '28px', height: '28px', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            background: 'rgba(255, 23, 68, 0.05)', color: '#ff1744', border: '1px solid rgba(255, 23, 68, 0.15)',
                                                            cursor: 'pointer', transition: 'all 0.2s', padding: 0
                                                        }}
                                                            onClick={() => handleDeleteDocument(doc.id)}
                                                        >
                                                            <Trash2 size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Pagination */}
            {pagination && pagination.num_pages > 1 && (
                <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
                        Page <strong style={{ color: 'var(--text-main)' }}>{pagination.current_page}</strong> of <strong style={{ color: 'var(--text-main)' }}>{pagination.num_pages}</strong>
                    </p>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={!pagination.has_previous} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', background: 'var(--bg-surface)', color: pagination.has_previous ? 'var(--text-main)' : 'var(--text-muted)', border: '1px solid var(--border)', cursor: pagination.has_previous ? 'pointer' : 'default' }}>
                            <ArrowLeft size={14} /> Prev</button>
                        <button onClick={() => setPage(p => p + 1)} disabled={!pagination.has_next} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '8px', background: 'var(--bg-surface)', color: pagination.has_next ? 'var(--text-main)' : 'var(--text-muted)', border: '1px solid var(--border)', cursor: pagination.has_next ? 'pointer' : 'default' }}>
                            Next <ArrowRight size={14} /></button>
                    </div>
                </div>
            )}

            {/* Upload Modal Implementation */}
            {isUploadModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'var(--backdrop)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }} onClick={() => setIsUploadModalOpen(false)}>
                    <div style={{ ...cardBaseStyle, width: '500px', maxWidth: '90%', display: 'flex', flexDirection: 'column', gap: '20px' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>Upload Document</h3>
                            <button onClick={() => setIsUploadModalOpen(false)} style={{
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

                        <form onSubmit={handleUploadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Student Search & Select */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Select Student *</label>
                                <div style={{ position: 'relative' }}>
                                    <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
                                    <input type="text" placeholder="Search student by name or email..." value={studentSearch} onChange={e => setStudentSearch(e.target.value)} style={{ ...inputBaseStyle, paddingLeft: '34px' }} />
                                </div>
                                <select required value={uploadStudentId} onChange={e => setUploadStudentId(e.target.value)} style={{ ...inputBaseStyle, cursor: 'pointer', marginTop: '8px', appearance: 'none', height: 'auto', minHeight: '38px', background: 'var(--bg-surface)', color: 'var(--text-main)' }} size={students.length > 0 ? Math.min(5, students.length) : undefined}>
                                    <option value="" disabled style={{ background: 'var(--bg-card)' }}>--- Select Student from Results ---</option>
                                    {students.map(s => (
                                        <option key={s.id} value={s.id} style={{ background: 'var(--bg-card)', padding: '8px' }}>{s.full_name} ({s.email})</option>
                                    ))}
                                </select>
                            </div>

                            {/* Document Type */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Document Type *</label>
                                <select required value={uploadDocType} onChange={(e) => setUploadDocType(e.target.value)} style={{ ...inputBaseStyle, cursor: 'pointer', appearance: 'none', background: 'var(--bg-surface)', color: 'var(--text-main)' }}>
                                    <option value="offer_letter" style={{ background: 'var(--bg-card)' }}>Offer Letter</option>
                                    <option value="internship_certificate" style={{ background: 'var(--bg-card)' }}>Internship Certificate</option>
                                    <option value="experience_letter" style={{ background: 'var(--bg-card)' }}>Experience Letter</option>
                                    <option value="other_certificate" style={{ background: 'var(--bg-card)' }}>Other Certificate</option>
                                    <option value="other" style={{ background: 'var(--bg-card)' }}>Other</option>
                                </select>
                            </div>

                            {/* Custom Name if Other */}
                            {uploadDocType === 'other' && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>Specify Document Name *</label>
                                    <input required type="text" placeholder="e.g. Aadhaar Card" value={uploadOtherName} onChange={e => setUploadOtherName(e.target.value)} style={inputBaseStyle} />
                                </div>
                            )}

                            {/* File Upload Zone */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '4px' }}>
                                <label style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>File *</label>
                                <div style={{
                                    border: '2px dashed var(--border)', borderRadius: '12px', padding: '30px 20px',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px',
                                    background: 'var(--bg-surface)', position: 'relative', cursor: 'pointer'
                                }}
                                >
                                    <input
                                        type="file"
                                        required
                                        onChange={e => setUploadFile(e.target.files ? e.target.files[0] : null)}
                                        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0, cursor: 'pointer' }}
                                    />
                                    <div style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '12px', borderRadius: '50%' }}>
                                        <Upload size={24} />
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--text-main)' }}>Click or drag file to upload</p>
                                        <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>Supports PDF, Images, Word, Excel</p>
                                    </div>
                                    {uploadFile && (
                                        <div style={{ marginTop: '8px', padding: '8px 16px', background: 'var(--primary-glow)', borderRadius: '8px', fontSize: '13px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <File size={14} /> {uploadFile.name}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button disabled={uploading} type="submit" style={{
                                marginTop: '12px', height: '44px', borderRadius: '10px', background: 'var(--primary)', color: '#fff',
                                fontWeight: 600, fontSize: '15px', cursor: uploading ? 'not-allowed' : 'pointer', border: 'none',
                                boxShadow: 'var(--shadow-sm)'
                            }}>
                                {uploading ? 'Uploading...' : 'Upload Document'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentsPage;
