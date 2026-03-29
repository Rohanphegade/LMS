import React, { useState, useEffect } from 'react';
import { Settings, Lock, User, Shield, ChevronRight, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface UserData {
    username: string;
    full_name: string;
    role: string;
    is_superuser: boolean;
}

const SettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
    const [user, setUser] = useState<UserData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    // Password change fields
    const [passwords, setPasswords] = useState({
        old: '',
        new: '',
        confirm: ''
    });

    useEffect(() => {
        fetchUserData();
    }, []);

    const fetchUserData = async () => {
        try {
            const res = await fetch('/api/auth/me/');
            if (res.ok) {
                const data = await res.json();
                setUser(data);
            }
        } catch (err) {
            console.error('Failed to fetch user data', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) {
            setMessage({ type: 'error', text: 'New passwords do not match.' });
            return;
        }

        setSaving(true);
        setMessage(null);

        try {
            const res = await fetch('/api/auth/change-password/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    old_password: passwords.old,
                    new_password: passwords.new
                }),
            });

            const data = await res.json();
            if (res.ok) {
                setMessage({ type: 'success', text: 'Password updated successfully!' });
                setPasswords({ old: '', new: '', confirm: '' });
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to update password.' });
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                <Loader2 className="animate-spin" size={32} color="var(--primary)" />
            </div>
        );
    }

    return (
        <div style={{ padding: '32px', maxWidth: '1000px', margin: '0 auto' }}>
            <div style={{ marginBottom: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Settings size={28} className="text-primary" />
                    <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>System Settings</h1>
                </div>
                <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>Manage your account preferences and security settings</p>
            </div>

            <div style={{ display: 'flex', gap: '32px' }}>
                {/* Sidebar Navigation */}
                <div style={{ width: '240px', flexShrink: 0 }}>
                    <div style={{ 
                        background: 'var(--bg-card)', 
                        border: '1px solid var(--border)', 
                        borderRadius: '16px', 
                        overflow: 'hidden' 
                    }}>
                        {[
                            { id: 'profile', icon: <User size={18} />, label: 'Profile Information' },
                            { id: 'password', icon: <Lock size={18} />, label: 'Password & Security' },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    width: '100%',
                                    padding: '16px',
                                    border: 'none',
                                    background: activeTab === tab.id ? 'var(--primary-glow)' : 'transparent',
                                    color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-muted)',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    borderLeft: activeTab === tab.id ? '3px solid var(--primary)' : '3px solid transparent',
                                    transition: 'all 0.2s ease',
                                    fontWeight: activeTab === tab.id ? 600 : 500,
                                }}
                            >
                                {tab.icon}
                                <span style={{ flex: 1 }}>{tab.label}</span>
                                <ChevronRight size={14} style={{ opacity: activeTab === tab.id ? 1 : 0.3 }} />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <div style={{ flex: 1 }}>
                    <div style={{ 
                        background: 'var(--bg-card)', 
                        border: '1px solid var(--border)', 
                        borderRadius: '20px', 
                        padding: '32px',
                        boxShadow: 'var(--shadow-sm)'
                    }}>
                        
                        {activeTab === 'profile' && (
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-400">
                                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <User size={20} className="text-primary" /> Profile Details
                                </h2>
                                
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Full Name</label>
                                        <div style={{ 
                                            padding: '12px 16px', 
                                            background: 'var(--bg-surface)', 
                                            borderRadius: '12px', 
                                            border: '1px solid var(--border)',
                                            color: 'var(--text-main)'
                                        }}>
                                            {user?.full_name}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Username</label>
                                        <div style={{ 
                                            padding: '12px 16px', 
                                            background: 'var(--bg-surface)', 
                                            borderRadius: '12px', 
                                            border: '1px solid var(--border)',
                                            color: 'var(--text-main)'
                                        }}>
                                            {user?.username}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Role</label>
                                        <div style={{ 
                                            padding: '8px 16px', 
                                            background: 'rgba(157,0,255,0.1)', 
                                            borderRadius: '20px', 
                                            border: '1px solid rgba(157,0,255,0.2)',
                                            color: 'var(--primary)',
                                            width: 'fit-content',
                                            fontSize: '12px',
                                            fontWeight: 700,
                                            textTransform: 'uppercase'
                                        }}>
                                            {user?.role}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ marginTop: '32px', padding: '16px', background: 'var(--primary-glow)', borderRadius: '12px', border: '1px dashed var(--primary)' }}>
                                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-main)' }}>
                                        <strong>Note:</strong> Profile information is managed by system administrators. Contact IT support for any changes.
                                    </p>
                                </div>
                            </div>
                        )}

                        {activeTab === 'password' && (
                            <form onSubmit={handlePasswordChange} className="animate-in fade-in slide-in-from-bottom-2 duration-400">
                                <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Shield size={20} className="text-primary" /> Change Password
                                </h2>

                                {message && (
                                    <div style={{ 
                                        padding: '12px 16px', 
                                        borderRadius: '12px', 
                                        background: message.type === 'success' ? 'rgba(0,255,157,0.06)' : 'rgba(255,64,129,0.06)',
                                        border: `1px solid ${message.type === 'success' ? 'rgba(0,255,157,0.15)' : 'rgba(255,64,129,0.15)'}`,
                                        color: message.type === 'success' ? '#00e676' : '#ff4081',
                                        fontSize: '14px',
                                        marginBottom: '20px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px'
                                    }}>
                                        {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                                        {message.text}
                                    </div>
                                )}

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                        <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Current Password</label>
                                        <input 
                                            type="password"
                                            required
                                            value={passwords.old}
                                            onChange={e => setPasswords({...passwords, old: e.target.value})}
                                            style={{
                                                padding: '12px 16px',
                                                background: 'var(--bg-surface)',
                                                border: '1px solid var(--border)',
                                                borderRadius: '12px',
                                                color: 'var(--text-main)',
                                                outline: 'none',
                                                width: '100%',
                                                boxSizing: 'border-box'
                                            }}
                                            placeholder="••••••••"
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>New Password</label>
                                            <input 
                                                type="password"
                                                required
                                                value={passwords.new}
                                                onChange={e => setPasswords({...passwords, new: e.target.value})}
                                                style={{
                                                    padding: '12px 16px',
                                                    background: 'var(--bg-surface)',
                                                    border: '1px solid var(--border)',
                                                    borderRadius: '12px',
                                                    color: 'var(--text-main)',
                                                    outline: 'none',
                                                    width: '100%',
                                                    boxSizing: 'border-box'
                                                }}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Confirm New Password</label>
                                            <input 
                                                type="password"
                                                required
                                                value={passwords.confirm}
                                                onChange={e => setPasswords({...passwords, confirm: e.target.value})}
                                                style={{
                                                    padding: '12px 16px',
                                                    background: 'var(--bg-surface)',
                                                    border: '1px solid var(--border)',
                                                    borderRadius: '12px',
                                                    color: 'var(--text-main)',
                                                    outline: 'none',
                                                    width: '100%',
                                                    boxSizing: 'border-box'
                                                }}
                                                placeholder="••••••••"
                                            />
                                        </div>
                                    </div>

                                    <button 
                                        type="submit"
                                        disabled={saving}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '10px',
                                            padding: '14px 24px',
                                            background: 'var(--primary)',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '12px',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            marginTop: '12px',
                                            transition: 'all 0.2s ease',
                                            width: 'fit-content'
                                        }}
                                    >
                                        {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
