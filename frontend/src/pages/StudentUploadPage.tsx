import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
    Upload, Check, Loader2, ArrowLeft, 
    AlertCircle, File as FileIcon, Clock
} from 'lucide-react';

interface Student {
    id: number;
    full_name: string;
    email: string;
    course_name: string;
}

const StudentUploadPage: React.FC = () => {
    const { studentId } = useParams<{ studentId: string }>();
    const navigate = useNavigate();
    
    const [student, setStudent] = useState<Student | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // Form state
    const [docType, setDocType] = useState('offer_letter');
    const [otherName, setOtherName] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const fetchStudent = async () => {
            try {
                const res = await fetch(`/api/students/${studentId}/`);
                if (!res.ok) throw new Error("Student not found");
                const data = await res.json();
                setStudent(data);
            } catch (err) {
                console.error(err);
                setError("Failed to load student information");
            } finally {
                setLoading(false);
            }
        };
        fetchStudent();
    }, [studentId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a file to upload");
            return;
        }

        setIsSaving(true);
        setError(null);
        
        const formData = new FormData();
        formData.append('student_id', studentId || '');
        formData.append('document_type', docType);
        if (docType === 'other') formData.append('other_document_name', otherName);
        formData.append('file', file);

        try {
            const res = await fetch('/api/documents/upload/', {
                method: 'POST',
                headers: {
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1]
                },
                body: formData
            });

            if (res.ok) {
                setSuccess(true);
                setTimeout(() => {
                    navigate('/admin/students'); // Note: Ideally we'd go back to the modal, but navigate to list for now
                }, 2000);
            } else {
                const data = await res.json();
                setError(data.message || "Upload failed. Please try again.");
            }
        } catch (err) {
            console.error(err);
            setError("Network error. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const cardStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        backdropFilter: 'blur(10px)',
        padding: '32px',
        width: '100%',
        maxWidth: '600px',
        margin: '0 auto',
        boxShadow: 'var(--shadow-lg)'
    };

    const inputStyle: React.CSSProperties = {
        width: '100%',
        height: '50px',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '0 16px',
        color: 'var(--text-main)',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.3s ease',
        boxSizing: 'border-box'
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '20px', background: 'var(--bg-card)', minHeight: '100vh', color: 'var(--text-main)' }}>
                <Loader2 className="animate-spin" size={48} color="var(--primary)" />
                <p style={{ color: 'var(--text-muted)', fontSize: '18px', fontWeight: 500 }}>Loading student data...</p>
            </div>
        );
    }

    if (error && !student) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '20px', background: 'var(--bg-card)', minHeight: '100vh', color: 'var(--text-main)' }}>
                <AlertCircle size={64} color="#ff1744" />
                <h2 style={{ color: 'var(--text-main)', margin: 0 }}>Oops! Something went wrong</h2>
                <p style={{ color: 'var(--text-muted)' }}>{error}</p>
                <Link to="/admin/students" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Back to Students</Link>
            </div>
        );
    }

    return (
        <div style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '32px', fontFamily: "'Outfit', sans-serif", color: 'var(--text-main)' }}>
            
            {/* Breadcrumbs/Back */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button 
                    onClick={() => navigate(-1)}
                    style={{ 
                        background: 'var(--bg-surface)', border: '1px solid var(--border)', 
                        color: 'var(--text-main)', width: '40px', height: '40px', borderRadius: '12px', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                        transition: 'all 0.2s'
                    }}
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Upload Document</h1>
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Adding record for <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{student?.full_name}</span></p>
                </div>
            </div>

            <div style={cardStyle}>
                {success ? (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <div style={{ width: '80px', height: '80px', background: 'var(--accent-glow)', color: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid var(--border-glow)' }}>
                            <Check size={40} strokeWidth={3} />
                        </div>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 12px 0', color: 'var(--text-main)' }}>Upload Successful!</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '0' }}>The document has been securely saved to the student profile.</p>
                        <p style={{ color: 'var(--accent)', marginTop: '20px', fontSize: '14px' }}>Redirecting you back...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        
                        {error && (
                            <div style={{ padding: '12px 16px', background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.2)', borderRadius: '12px', color: '#ff1744', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <AlertCircle size={18} /> {error}
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600, marginLeft: '4px' }}>Document Category</label>
                            <div style={{ position: 'relative' }}>
                                <select 
                                    value={docType} 
                                    onChange={(e) => setDocType(e.target.value)}
                                    style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}
                                >
                                    <option value="offer_letter" style={{ background: 'var(--bg-card)' }}>Offer Letter</option>
                                    <option value="internship_certificate" style={{ background: 'var(--bg-card)' }}>Internship Certificate</option>
                                    <option value="experience_letter" style={{ background: 'var(--bg-card)' }}>Experience Letter</option>
                                    <option value="other_certificate" style={{ background: 'var(--bg-card)' }}>Other Certificate</option>
                                    <option value="other" style={{ background: 'var(--bg-card)' }}>Other / Miscellaneous</option>
                                </select>
                                <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--text-muted)' }}>
                                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 1l5 5 5-5"/></svg>
                                </div>
                            </div>
                        </div>

                        {docType === 'other' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600, marginLeft: '4px' }}>Custom Document Name</label>
                                <input 
                                    required
                                    type="text" 
                                    placeholder="e.g. Aadhaar Card, ID Proof..." 
                                    value={otherName} 
                                    onChange={e => setOtherName(e.target.value)}
                                    style={inputStyle}
                                    onFocus={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                                    onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
                                />
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600, marginLeft: '4px' }}>Document File</label>
                            <div style={{
                                border: '2px dashed var(--border)',
                                borderRadius: '18px',
                                padding: '40px 20px',
                                background: 'var(--bg-surface)',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '16px',
                                cursor: 'pointer',
                                transition: 'all 0.3s ease',
                                position: 'relative'
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.borderColor = 'var(--accent)';
                                e.currentTarget.style.background = 'var(--accent-glow)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.borderColor = 'var(--border)';
                                e.currentTarget.style.background = 'var(--bg-surface)';
                            }}
                            >
                                <input 
                                    type="file" 
                                    required
                                    onChange={e => setFile(e.target.files ? e.target.files[0] : null)}
                                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0, cursor: 'pointer' }}
                                />
                                <div style={{ 
                                    width: '64px', height: '64px', borderRadius: '50%', background: 'var(--accent-glow)', 
                                    color: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-glow)'
                                }}>
                                    <Upload size={32} />
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-main)' }}>
                                        {file ? file.name : 'Select or drop file here'}
                                    </p>
                                    <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: 'var(--text-muted)' }}>
                                        Supports PDF, Images, Word and Excel (Max 10MB)
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
                            <button 
                                type="button" 
                                onClick={() => navigate(-1)}
                                style={{ 
                                    flex: 1, height: '54px', borderRadius: '16px', background: 'var(--bg-surface)', 
                                    color: 'var(--text-main)', border: '1px solid var(--border)', cursor: 'pointer', 
                                    fontSize: '15px', fontWeight: 600, transition: 'all 0.3s' 
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-surface)'}
                            >
                                Cancel
                            </button>
                            <button 
                                type="submit" 
                                disabled={isSaving}
                                style={{ 
                                    flex: 2, height: '54px', borderRadius: '16px', background: 'var(--primary)', 
                                    color: '#fff', border: 'none', cursor: isSaving ? 'not-allowed' : 'pointer', 
                                    fontSize: '15px', fontWeight: 800, transition: 'all 0.3s',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                    boxShadow: 'var(--shadow-md)'
                                }}
                                onMouseEnter={e => {
                                    if(!isSaving) {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.filter = 'brightness(1.1)';
                                    }
                                }}
                                onMouseLeave={e => {
                                    if(!isSaving) {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.filter = 'brightness(1)';
                                    }
                                }}
                            >
                                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                                {isSaving ? 'Processing...' : 'Complete Upload'}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            <div style={{ 
                maxWidth: '600px', margin: '0 auto', width: '100%', 
                display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' 
            }}>
                <div style={{ padding: '16px', borderRadius: '16px', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ color: 'var(--accent)' }}><FileIcon size={18} /></div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Max file size: 10MB</div>
                </div>
                <div style={{ padding: '16px', borderRadius: '16px', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ color: 'var(--primary)' }}><Check size={18} /></div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Verified Storage</div>
                </div>
                <div style={{ padding: '16px', borderRadius: '16px', background: 'var(--bg-card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ color: '#00e5ff' }}><Clock size={18} /></div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 500 }}>Instant Preview Support</div>
                </div>
            </div>
        </div>
    );
};

export default StudentUploadPage;
