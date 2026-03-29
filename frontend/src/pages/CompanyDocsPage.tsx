import React, { useState, useEffect } from 'react';
import { Search, FileText, Upload, Trash2, Download, Eye, Plus, File, Image as ImageIcon, FileSpreadsheet, X, Check, Loader2, CheckCircle } from 'lucide-react';

interface CompanyDoc {
    id: number;
    title: string;
    description: string;
    file_url: string;
    file_name: string;
    uploaded_at: string;
    file_extension: string;
    is_previewable: boolean;
}

const CompanyDocsPage: React.FC = () => {
    const [documents, setDocuments] = useState<CompanyDoc[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);



    // Upload Form States
    const [uploadTitle, setUploadTitle] = useState('');
    const [uploadDescription, setUploadDescription] = useState('');
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const fetchDocuments = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (searchQuery) params.append('q', searchQuery);
            const res = await fetch(`/api/company-documents/?${params.toString()}`);
            const data = await res.json();
            setDocuments(data.documents || []);
        } catch (error) {
            console.error("Error fetching company documents:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchDocuments();
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Are you sure you want to delete this document?")) return;
        try {
            const res = await fetch(`/api/company-documents/${id}/delete/`, { method: 'DELETE' });
            if (res.ok) {
                setDocuments(docs => docs.filter(d => d.id !== id));
            }
        } catch (error) {
            console.error("Error deleting document:", error);
        }
    };

    const handleUpload = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!uploadTitle || !uploadFile) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('title', uploadTitle);
        formData.append('description', uploadDescription);
        formData.append('file', uploadFile);

        try {
            const res = await fetch('/api/company-documents/upload/', {
                method: 'POST',
                body: formData
            });
            if (res.ok) {
                setIsUploadModalOpen(false);
                setUploadTitle('');
                setUploadDescription('');
                setUploadFile(null);
                fetchDocuments();
            }
        } catch (error) {
            console.error("Error uploading document:", error);
        } finally {
            setIsUploading(false);
        }
    };

    const getFileIcon = (ext: string) => {
        ext = ext.toLowerCase();
        if (['jpg', 'jpeg', 'png', 'svg'].includes(ext)) return <ImageIcon size={20} color="#ff4081" />;
        if (['xlsx', 'xls', 'csv'].includes(ext)) return <FileSpreadsheet size={20} color="#2dd4bf" />;
        if (ext === 'pdf') return <FileText size={20} color="#ff9d00" />;
        return <File size={20} color="#8888aa" />;
    };

    const cardBaseStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        backdropFilter: 'blur(10px)',
        padding: '24px',
        transition: 'all 0.3s ease',
        boxShadow: 'var(--shadow-md)'
    };

    const inputStyle: React.CSSProperties = {
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        color: 'var(--text-main)',
        padding: '0 16px',
        height: '44px',
        outline: 'none',
        fontSize: '14px',
        width: '100%'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit', sans-serif", color: 'var(--text-main)' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Company Documents</h1>
                    <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Internal assets, timetables, and office records</p>
                </div>
                <button
                    onClick={() => setIsUploadModalOpen(true)}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px',
                        background: 'var(--primary)', border: 'none', color: '#fff',
                        fontWeight: 600, cursor: 'pointer', boxShadow: 'var(--shadow-sm)',
                        transition: 'all 0.2s'
                    }}
                >
                    <Plus size={18} /> New Document
                </button>
            </div>

            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                <div style={cardBaseStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Total Files</span>
                        <FileText size={20} color="var(--primary)" />
                    </div>
                    <h2 style={{ fontSize: '28px', margin: '8px 0 0 0', fontWeight: 800, color: 'var(--text-main)' }}>{documents.length}</h2>
                </div>
                <div style={cardBaseStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Storage Used</span>
                        <Upload size={20} color="var(--accent)" />
                    </div>
                    <h2 style={{ fontSize: '28px', margin: '8px 0 0 0', fontWeight: 800, color: 'var(--text-main)' }}>12.4 MB</h2>
                </div>
                <div style={cardBaseStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Last Updated</span>
                        <Check size={20} color="#ff9d00" />
                    </div>
                    <h2 style={{ fontSize: '18px', margin: '14px 0 0 0', fontWeight: 600, color: 'var(--text-main)' }}>2 hours ago</h2>
                </div>
            </div>

            {/* Search */}
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <form onSubmit={handleSearch} style={{ ...cardBaseStyle, padding: '16px', flex: 1 }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '13px' }} />
                        <input
                            placeholder="Search items by name or description..."
                            style={{ ...inputStyle, paddingLeft: '44px' }}
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                        />
                    </div>
                </form>
            </div>

            {/* Content Area */}
            {loading ? (
                <div style={{ ...cardBaseStyle, padding: '100px', textAlign: 'center' }}>
                    <Loader2 size={40} className="animate-spin" color="#9d00ff" style={{ margin: '0 auto 16px' }} />
                    <p style={{ color: '#8888aa' }}>Accessing secure storage...</p>
                </div>
            ) : documents.length === 0 ? (
                <div style={{ ...cardBaseStyle, padding: '100px', textAlign: 'center' }}>
                    <FileText size={48} color="rgba(255,255,255,0.05)" style={{ margin: '0 auto 16px' }} />
                    <h3 style={{ margin: 0, fontWeight: 700 }}>No documents found</h3>
                    <p style={{ color: '#8888aa', maxWidth: '300px', margin: '8px auto' }}>Upload your first company document to get started.</p>
                </div>
            ) : (
                <div style={{ ...cardBaseStyle, padding: 0, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                                    <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Document Name</th>
                                    <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Description</th>
                                    <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Type</th>
                                    <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Date</th>
                                    <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {documents.map(doc => (
                                    <tr key={doc.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={{ padding: '16px 20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ background: 'var(--bg-surface)', padding: '8px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                                                    {getFileIcon(doc.file_extension)}
                                                </div>
                                                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{doc.title}</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-muted)', maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {doc.description || "-"}
                                        </td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', padding: '2px 6px', background: 'var(--bg-surface)', borderRadius: '4px', border: '1px solid var(--border)' }}>
                                                {doc.file_extension}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 20px', fontSize: '13px', color: 'var(--text-muted)' }}>
                                            {new Date(doc.uploaded_at).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                                            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                                <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                                                    <button title={doc.is_previewable ? 'Preview' : 'Download'} style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--primary-glow)', border: '1px solid var(--border-glow)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                                        {doc.is_previewable ? <Eye size={14} /> : <Download size={14} />}
                                                    </button>
                                                </a>
                                                <button
                                                    onClick={() => handleDelete(doc.id)}
                                                    title="Delete"
                                                    style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,23,68,0.1)', border: '1px solid rgba(255,23,68,0.2)', color: '#ff1744', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
                    <div style={{ ...cardBaseStyle, width: '100%', maxWidth: '500px', cursor: 'default' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 800 }}>Upload Document</h2>
                            <button onClick={() => setIsUploadModalOpen(false)} style={{ background: 'none', border: 'none', color: '#8888aa', cursor: 'pointer' }}><X size={24} /></button>
                        </div>

                        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: '#8888aa' }}>Document Title</label>
                                <input
                                    required
                                    style={inputStyle}
                                    placeholder="Enter document title"
                                    value={uploadTitle}
                                    onChange={e => setUploadTitle(e.target.value)}
                                />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: '#8888aa' }}>Description (Optional)</label>
                                <textarea
                                    style={{ ...inputStyle, height: '100px', padding: '12px', resize: 'none' }}
                                    placeholder="Describe the content of this document..."
                                    value={uploadDescription}
                                    onChange={e => setUploadDescription(e.target.value)}
                                />
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', fontWeight: 600, color: '#8888aa' }}>Select File</label>
                                <div style={{
                                    position: 'relative', height: '120px', border: '2px dashed rgba(255,255,255,0.1)',
                                    borderRadius: '16px', display: 'flex', flexDirection: 'column', alignItems: 'center',
                                    justifyContent: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s',
                                    background: uploadFile ? 'rgba(45,212,191,0.05)' : 'rgba(255,255,255,0.01)'
                                }}
                                    onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(157,0,255,0.3)'}
                                    onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                                >
                                    <input
                                        type="file"
                                        required
                                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                                        onChange={e => setUploadFile(e.target.files?.[0] || null)}
                                    />
                                    {uploadFile ? (
                                        <>
                                            <CheckCircle size={32} color="#2dd4bf" />
                                            <span style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>{uploadFile.name}</span>
                                            <span style={{ fontSize: '12px', color: '#8888aa' }}>Click to change file</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={32} color="#8888aa" />
                                            <span style={{ fontSize: '14px', fontWeight: 600, color: '#8888aa' }}>Drop file here or click to browse</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isUploading || !uploadTitle || !uploadFile}
                                style={{
                                    marginTop: '12px', height: '48px', borderRadius: '12px', background: '#9d00ff',
                                    color: '#fff', border: 'none', fontWeight: 700, fontSize: '16px', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                    opacity: (isUploading || !uploadTitle || !uploadFile) ? 0.5 : 1
                                }}
                            >
                                {isUploading ? <Loader2 size={20} className="animate-spin" /> : <Upload size={20} />}
                                {isUploading ? 'Uploading...' : 'Upload Document'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CompanyDocsPage;
