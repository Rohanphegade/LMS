import React, { useState } from 'react';
import { Lock, Save, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onSuccess: () => void;
}

const PasswordChangeModal: React.FC<ModalProps> = ({ isOpen, onSuccess }) => {
    const [passwords, setPasswords] = useState({ old: '', new: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/auth/change-password/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    old_password: passwords.old,
                    new_password: passwords.new
                }),
            });

            if (res.ok) {
                setSuccess(true);
                setTimeout(() => {
                    onSuccess();
                }, 1500);
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to change password');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0,0,0,0.7)',
            backdropFilter: 'blur(8px)',
            padding: '20px',
        }}>
            <div style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: '24px',
                width: '100%',
                maxWidth: '450px',
                padding: '32px',
                boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                animation: 'slideUp 0.3s ease-out'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <div style={{
                        width: '60px', height: '60px', borderRadius: '18px',
                        background: 'rgba(45,212,191,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px', color: 'var(--accent)'
                    }}>
                        <Lock size={30} />
                    </div>
                    <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-main)', margin: '0 0 8px' }}>
                        Secure Your Account
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: 0 }}>
                        For your security, you must change your default password before proceeding.
                    </p>
                </div>

                {success ? (
                    <div style={{
                        padding: '24px', textAlign: 'center', color: '#00e676',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px'
                    }}>
                        <CheckCircle2 size={48} />
                        <p style={{ fontWeight: 600 }}>Password updated successfully!</p>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Redirecting you to the dashboard...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {error && (
                            <div style={{
                                padding: '12px', background: 'rgba(255,64,129,0.1)',
                                border: '1px solid rgba(255,64,129,0.2)',
                                borderRadius: '12px', color: '#ff4081', fontSize: '13px',
                                display: 'flex', alignItems: 'center', gap: '8px'
                            }}>
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Temporary Password</label>
                            <input
                                type="password"
                                required
                                value={passwords.old}
                                onChange={e => setPasswords({ ...passwords, old: e.target.value })}
                                style={{
                                    padding: '12px 16px', background: 'var(--bg-surface)',
                                    border: '1px solid var(--border)', borderRadius: '12px',
                                    color: 'var(--text-main)', outline: 'none'
                                }}
                                placeholder="student@123"
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>New Password</label>
                            <input
                                type="password"
                                required
                                value={passwords.new}
                                onChange={e => setPasswords({ ...passwords, new: e.target.value })}
                                style={{
                                    padding: '12px 16px', background: 'var(--bg-surface)',
                                    border: '1px solid var(--border)', borderRadius: '12px',
                                    color: 'var(--text-main)', outline: 'none'
                                }}
                                placeholder="••••••••"
                            />
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Confirm Password</label>
                            <input
                                type="password"
                                required
                                value={passwords.confirm}
                                onChange={e => setPasswords({ ...passwords, confirm: e.target.value })}
                                style={{
                                    padding: '12px 16px', background: 'var(--bg-surface)',
                                    border: '1px solid var(--border)', borderRadius: '12px',
                                    color: 'var(--text-main)', outline: 'none'
                                }}
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            style={{
                                marginTop: '8px',
                                padding: '14px',
                                background: 'var(--primary)',
                                color: '#fff',
                                border: 'none',
                                borderRadius: '12px',
                                fontWeight: 700,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '10px',
                                transition: 'all 0.2s'
                            }}
                        >
                            {loading ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                            Update Password & Continue
                        </button>
                    </form>
                )}
            </div>

            <style>{`
                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `}</style>
        </div>
    );
};

export default PasswordChangeModal;
