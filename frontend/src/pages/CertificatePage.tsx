import React, { useState } from 'react';
import { Award, Download, Loader2, User, BookOpen, Calendar, Clock, Hash } from 'lucide-react';

const CertificatePage: React.FC = () => {
    const [formData, setFormData] = useState({
        student_name: '',
        course_name: '',
        duration: '03 MONTHS',
        certificate_id: '',
        start_date: '',
        end_date: ''
    });
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const cardStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        backdropFilter: 'blur(10px)',
        padding: '32px',
        boxShadow: 'var(--shadow-md)'
    };

    const inputStyle: React.CSSProperties = {
        width: '100%',
        padding: '12px 16px',
        borderRadius: '12px',
        border: '1px solid var(--border)',
        background: 'var(--bg-surface)',
        color: 'var(--text-main)',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.2s'
    };

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        setGenerating(true);
        setError(null);

        try {
            const response = await fetch('/api/certificates/generate/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1]
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `Certificate_${formData.student_name.replace(/\s+/g, '_')}.pdf`;
                document.body.appendChild(a);
                a.click();
                a.remove();
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to generate certificate');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div style={{ padding: '40px', maxWidth: '800px', margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
                <div style={{
                    width: '56px', height: '56px', borderRadius: '18px',
                    background: 'var(--primary-glow)', display: 'flex',
                    alignItems: 'center', justifyContent: 'center'
                }}>
                    <Award size={32} color="var(--primary)" />
                </div>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>Certificate Issuer</h1>
                    <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Generate professional certificates for students</p>
                </div>
            </div>

            <form onSubmit={handleGenerate} style={cardStyle}>
                <div style={{ display: 'grid', gap: '24px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                            <User size={14} style={{ marginRight: '6px' }} /> Student Name
                        </label>
                        <input
                            required
                            style={inputStyle}
                            placeholder="e.g. Rahul Sharma"
                            value={formData.student_name}
                            onChange={e => setFormData({ ...formData, student_name: e.target.value.toUpperCase() })}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                            <BookOpen size={14} style={{ marginRight: '6px' }} /> Course Name
                        </label>
                        <input
                            required
                            style={inputStyle}
                            placeholder="e.g. Python Industrial Training and Internship"
                            value={formData.course_name}
                            onChange={e => setFormData({ ...formData, course_name: e.target.value })}
                        />
                    </div>

                    <div>
                        <label htmlFor="duration-input" style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                            <Clock size={14} style={{ marginRight: '6px' }} /> Duration
                        </label>
                        <input
                            id="duration-input"
                            name="duration"
                            type="text"
                            required
                            style={inputStyle}
                            placeholder="e.g. 03 MONTHS"
                            value={formData.duration}
                            onChange={e => setFormData({ ...formData, duration: e.target.value })}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                            <Hash size={14} style={{ marginRight: '6px' }} /> Certificate ID
                        </label>
                        <input
                            required
                            style={inputStyle}
                            placeholder="e.g. MAR26TFRS"
                            value={formData.certificate_id}
                            onChange={e => setFormData({ ...formData, certificate_id: e.target.value.toUpperCase() })}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                                <Calendar size={14} style={{ marginRight: '6px' }} /> Start Date
                            </label>
                            <input
                                required
                                type="date"
                                style={inputStyle}
                                value={formData.start_date}
                                onChange={e => setFormData({ ...formData, start_date: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                                <Calendar size={14} style={{ marginRight: '6px' }} /> End Date
                            </label>
                            <input
                                required
                                type="date"
                                style={inputStyle}
                                value={formData.end_date}
                                onChange={e => setFormData({ ...formData, end_date: e.target.value })}
                            />
                        </div>
                    </div>

                    {error && (
                        <div style={{ 
                            padding: '12px', 
                            borderRadius: '12px', 
                            background: 'rgba(255,75,129,0.1)', 
                            color: '#ff4b81', 
                            fontSize: '13px', 
                            textAlign: 'left' 
                        }}>
                            <div style={{ fontWeight: 700, marginBottom: '4px' }}>Error: {error}</div>
                            {error.includes('unsupported operand') && (
                                <div style={{ 
                                    marginTop: '8px', 
                                    padding: '8px', 
                                    background: 'rgba(0,0,0,0.2)', 
                                    borderRadius: '8px', 
                                    fontFamily: 'monospace', 
                                    whiteSpace: 'pre-wrap', 
                                    fontSize: '11px',
                                    maxHeight: '200px',
                                    overflowY: 'auto'
                                }}>
                                    {/* The traceback will reach here if JSON includes it */}
                                    Check browser console for full traceback.
                                </div>
                            )}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={generating}
                        style={{
                            marginTop: '12px',
                            padding: '16px',
                            borderRadius: '16px',
                            background: 'var(--primary)',
                            color: 'white',
                            border: 'none',
                            fontSize: '16px',
                            fontWeight: 700,
                            cursor: generating ? 'not-allowed' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '12px',
                            transition: 'all 0.2s',
                            boxShadow: '0 8px 16px var(--primary-shadow)'
                        }}
                    >
                        {generating ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <Download size={20} />
                        )}
                        {generating ? 'Generating PDF...' : 'Generate & Download Certificate'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CertificatePage;
