import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Upload, Check, Loader2, ArrowLeft, 
    FileText, Download, Info,
    FileSpreadsheet, AlertTriangle
} from 'lucide-react';

const LeadImportPage: React.FC = () => {
    const navigate = useNavigate();
    
    const [isSaving, setIsSaving] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<any>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            const fileType = selectedFile.name.split('.').pop()?.toLowerCase();
            
            if (['csv', 'xlsx', 'xls'].includes(fileType || '')) {
                setFile(selectedFile);
                setError(null);
            } else {
                setError("Please select a valid CSV or Excel file.");
                setFile(null);
            }
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!file) {
            setError("Please select a file to upload");
            return;
        }

        setIsSaving(true);
        setError(null);
        
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/api/leads/import/', {
                method: 'POST',
                headers: {
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || ''
                },
                body: formData
            });

            const data = await res.json();
            
            if (res.ok && data.status === 'success') {
                setSuccess(data);
                setTimeout(() => {
                    navigate('/admin/leads');
                }, 3000);
            } else {
                setError(data.message || "Import failed. Please check your file format.");
            }
        } catch (err) {
            console.error(err);
            setError("Network error. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const downloadSampleCSV = () => {
        const csvContent = `full_name,email,phone,college_name,interested_course,status,follow_up_type,next_follow_up_date,notes
Rohan Phegade,rohan@example.com,9876543210,MIT College,Python Full Stack,new,pending,2026-01-20,Interested in weekend batch
Priya Sharma,priya@example.com,9876543211,ABC University,Data Science,contacted,pending,2026-01-22,Prefers online classes
Amit Kumar,amit@example.com,9876543212,XYZ Institute,Web Development,new,pending,,Called once`;

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', 'lead_import_sample.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const cardStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        backdropFilter: 'blur(10px)',
        padding: '32px',
        width: '100%',
        maxWidth: '800px',
        margin: '0 auto',
        boxShadow: 'var(--shadow-lg)'
    };

    return (
        <div style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', gap: '32px', fontFamily: "'Outfit', sans-serif" }}>
            
            {/* Breadcrumbs/Back */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button 
                    onClick={() => navigate(-1)}
                    style={{ 
                        background: 'var(--glass-bg)', border: '1px solid var(--border)', 
                        color: 'var(--text-main)', width: '40px', height: '40px', borderRadius: '12px', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' 
                    }}
                >
                    <ArrowLeft size={20} />
                </button>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Import Leads</h1>
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Bulk upload potential students from <span style={{ color: 'var(--accent)', fontWeight: 600 }}>CSV or Excel</span></p>
                </div>
            </div>

            <div style={cardStyle}>
                {success ? (
                    <div style={{ textAlign: 'center', padding: '40px 0' }}>
                        <div style={{ width: '80px', height: '80px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid var(--border-glow)' }}>
                            <Check size={40} strokeWidth={3} />
                        </div>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, margin: '0 0 12px 0', color: 'var(--text-main)' }}>Import Successful!</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>
                            Successfully imported <strong style={{color: 'var(--accent)'}}>{success.success_count}</strong> leads.
                        </p>
                        {success.error_count > 0 && (
                            <p style={{ color: '#ff1744', fontSize: '14px' }}>
                                ( {success.error_count} rows failed to import due to validation errors )
                            </p>
                        )}
                        <p style={{ color: 'var(--primary)', marginTop: '20px', fontSize: '14px' }}>Redirecting to leads list...</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                        
                        {/* Instructions Section */}
                        <div style={{ 
                            background: 'var(--bg-surface)', 
                            border: '1px solid var(--border)', 
                            borderRadius: '16px', 
                            padding: '24px' 
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary)', marginBottom: '16px' }}>
                                <Info size={20} />
                                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Import Instructions</h3>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div>
                                    <h4 style={{ fontSize: '13px', color: 'var(--text-main)', marginBottom: '8px', opacity: 0.8 }}>Required Columns:</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {['full_name', 'email', 'phone', 'college_name', 'interested_course'].map(col => (
                                            <code key={col} style={{ background: 'var(--bg-surface)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'var(--accent)' }}>{col}</code>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '13px', color: 'var(--text-main)', marginBottom: '8px', opacity: 0.8 }}>Optional Columns:</h4>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                        {['status', 'follow_up_type', 'next_follow_up_date', 'notes'].map(col => (
                                            <code key={col} style={{ background: 'var(--bg-surface)', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', color: 'var(--text-muted)' }}>{col}</code>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <button 
                                onClick={downloadSampleCSV}
                                style={{ 
                                    marginTop: '20px',
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '8px', 
                                    background: 'var(--bg-card)', 
                                    border: '1px solid var(--border)', 
                                    color: 'var(--text-main)', 
                                    padding: '8px 16px', 
                                    borderRadius: '10px', 
                                    fontSize: '13px', 
                                    fontWeight: 600, 
                                    cursor: 'pointer' 
                                }}
                            >
                                <Download size={16} /> Download Sample Template
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                            
                            {error && (
                                <div style={{ 
                                    padding: '16px', 
                                    background: 'rgba(255,23,68,0.05)', 
                                    border: '1px solid rgba(255,23,68,0.1)', 
                                    borderRadius: '12px', 
                                    color: '#ff1744', 
                                    fontSize: '14px', 
                                    display: 'flex', 
                                    alignItems: 'flex-start', 
                                    gap: '12px' 
                                }}>
                                    <AlertTriangle size={20} style={{ flexShrink: 0 }} />
                                    <div>
                                        <p style={{ fontWeight: 700, margin: '0 0 4px 0' }}>Import Error</p>
                                        <p style={{ margin: 0, opacity: 0.9, lineHeight: '1.5' }} dangerouslySetInnerHTML={{ __html: error.replace(/\n/g, '<br/>') }} />
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <label style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 600, marginLeft: '4px' }}>Select Lead File</label>
                                <div style={{
                                    border: '2px dashed var(--border)',
                                    borderRadius: '24px',
                                    padding: '60px 20px',
                                    background: 'var(--bg-surface)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '20px',
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease',
                                    position: 'relative'
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                    e.currentTarget.style.background = 'var(--bg-card-hover)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.borderColor = 'var(--border)';
                                    e.currentTarget.style.background = 'var(--bg-surface)';
                                }}
                                >
                                    <input 
                                        type="file" 
                                        required
                                        accept=".csv,.xlsx,.xls"
                                        onChange={handleFileChange}
                                        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0, cursor: 'pointer' }}
                                    />
                                    <div style={{ 
                                        width: '80px', height: '80px', borderRadius: '24px', background: 'var(--primary-glow)', 
                                        color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        boxShadow: 'var(--shadow-sm)',
                                        border: '1px solid var(--border-glow)'
                                    }}>
                                        {file ? <FileSpreadsheet size={40} /> : <Upload size={40} />}
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                        <p style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: 'var(--text-main)' }}>
                                            {file ? file.name : 'Select CSV or Excel file'}
                                        </p>
                                        <p style={{ margin: '8px 0 0 0', fontSize: '14px', color: 'var(--text-muted)' }}>
                                            Drag and drop your file here or click to browse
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
                                    disabled={isSaving || !file}
                                    style={{ 
                                        flex: 2, height: '54px', borderRadius: '16px', background: (!isSaving && file) ? 'var(--primary)' : 'var(--bg-surface)', 
                                        color: '#fff', border: 'none', cursor: (isSaving || !file) ? 'not-allowed' : 'pointer', 
                                        fontSize: '15px', fontWeight: 800, transition: 'all 0.3s',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                        boxShadow: (!isSaving && file) ? 'var(--shadow-md)' : 'none'
                                    }}
                                >
                                    {isSaving ? <Loader2 className="animate-spin" size={20} /> : <FileText size={20} />}
                                    {isSaving ? 'Importing Leads...' : 'Start Import'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>

            {/* Footer Tip */}
            <div style={{ 
                maxWidth: '800px', margin: '0 auto', width: '100%', 
                padding: '20px', borderRadius: '16px', background: 'var(--bg-surface)', border: '1px solid var(--border)',
                display: 'flex', gap: '16px', alignItems: 'center'
            }}>
                <div style={{ color: 'var(--accent)' }}><Check size={24} /></div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                    <strong>Pro Tip:</strong> Ensure your phone numbers are exactly <span style={{ color: 'var(--text-main)' }}>10 digits</span> and emails are unique. The system will automatically detect and skip duplicate leads to keep your database clean.
                </div>
            </div>
        </div>
    );
};

export default LeadImportPage;
