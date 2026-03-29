import React, { useState, useEffect } from 'react';
import { Trash2, Shield, Loader2, X, Save, ShieldCheck, UserCheck, UserPlus, Mail, Calendar } from 'lucide-react';

interface UserData {
    id: number;
    username: string;
    email: string;
    full_name: string;
    role: string;
    date_joined: string;
}

const UserManagementPage: React.FC = () => {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        full_name: '',
        role: 'Manager'
    });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/auth/users/');
            if (!res.ok) throw new Error("Failed to fetch users");
            const data = await res.json();
            setUsers(data.users);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const res = await fetch('/api/auth/users/', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || ''
                },
                body: JSON.stringify(formData)
            });
            const result = await res.json();
            if (!res.ok) throw new Error(result.error || "Failed to create user");
            
            setShowAddModal(false);
            fetchUsers();
            setFormData({ username: '', password: '', email: '', full_name: '', role: 'Manager' });
        } catch (error: any) {
            alert(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteUser = async () => {
        if (!selectedUser) return;
        setIsSaving(true);
        try {
            const res = await fetch(`/api/auth/users/${selectedUser.id}/`, {
                method: 'DELETE',
                headers: { 
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1] || ''
                }
            });
            if (!res.ok) throw new Error("Failed to delete user");
            setShowDeleteModal(false);
            fetchUsers();
            setSelectedUser(null);
        } catch (error) {
            alert("Error deleting user");
        } finally {
            setIsSaving(false);
        }
    };

    const getRoleBadgeStyle = (role: string): React.CSSProperties => {
        const colors: any = {
            'Super Admin': { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: 'rgba(245,158,11,0.2)' },
            'Manager': { bg: 'rgba(59,130,246,0.1)', color: '#3b82f6', border: 'rgba(59,130,246,0.2)' },
            'Staff': { bg: 'rgba(16,185,129,0.1)', color: '#10b981', border: 'rgba(16,185,129,0.2)' }
        };
        const c = colors[role] || colors['Staff'];
        return {
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
            background: c.bg, color: c.color, border: `1px solid ${c.border}`
        };
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit', sans-serif" }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ background: 'var(--primary-glow)', padding: '12px', borderRadius: '16px', color: 'var(--primary)', border: '1px solid var(--border-glow)' }}>
                        <Shield size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '32px', fontWeight: 850, margin: 0, letterSpacing: '-1px' }}>User Management</h2>
                        <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Manage roles and access for office personnel</p>
                    </div>
                </div>
                <button onClick={() => setShowAddModal(true)} style={{
                    display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 28px',
                    borderRadius: '14px', fontSize: '15px', fontWeight: 700, cursor: 'pointer',
                    background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none', boxShadow: 'var(--shadow-md)',
                    transition: 'all 0.3s ease'
                }}
                onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <UserPlus size={20} strokeWidth={3} /> Create Account
                </button>
            </div>

            {/* User List */}
            <div style={{ 
                background: 'var(--bg-card)', border: '1px solid var(--border)', 
                borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-md)' 
            }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                            <tr>
                                <th style={{ padding: '20px 24px', fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Member</th>
                                <th style={{ padding: '20px 24px', fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Role</th>
                                <th style={{ padding: '20px 24px', fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Joined Date</th>
                                <th style={{ padding: '20px 24px', fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'right' }}>Management</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={4} style={{ padding: '80px', textAlign: 'center' }}><Loader2 className="animate-spin" size={40} color="var(--primary)" style={{ margin: '0 auto' }} /></td></tr>
                            ) : users.length === 0 ? (
                                <tr><td colSpan={4} style={{ padding: '80px', textAlign: 'center', color: 'var(--text-muted)' }}>No non-admin users found.</td></tr>
                            ) : (
                                users.map(u => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                <div style={{ 
                                                    width: '44px', height: '44px', borderRadius: '12px', 
                                                    background: 'var(--primary-glow)', display: 'flex', 
                                                    alignItems: 'center', justifyContent: 'center', 
                                                    fontWeight: 800, color: 'var(--primary)', border: '1px solid var(--border-glow)' 
                                                }}>
                                                    {u.full_name[0].toUpperCase()}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '16px' }}>{u.full_name}</div>
                                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                        <Mail size={12} /> {u.email || `@${u.username}`}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <span style={getRoleBadgeStyle(u.role)}>
                                                {u.role === 'Super Admin' ? <Shield size={14} /> : (u.role === 'Manager' ? <ShieldCheck size={14} /> : <UserCheck size={14} />)}
                                                {u.role}
                                            </span>
                                        </td>
                                        <td style={{ padding: '16px 24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-muted)' }}>
                                                <Calendar size={14} /> {u.date_joined}
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 24px', textAlign: 'right' }}>
                                            <button 
                                                onClick={() => { setSelectedUser(u); setShowDeleteModal(true); }}
                                                style={{ 
                                                    width: '36px', height: '36px', borderRadius: '10px', 
                                                    background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                                                    color: '#ef4444', cursor: 'pointer', display: 'flex', 
                                                    alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' 
                                                }}
                                                onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'var(--text-on-accent)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = '#ef4444'; }}
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create Modal */}
            {showAddModal && (
                <div style={{ 
                    position: 'fixed', inset: 0, background: 'var(--backdrop)', 
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', 
                    justifyContent: 'center', zIndex: 1000, padding: '20px' 
                }} onClick={() => setShowAddModal(false)}>
                    <div style={{ 
                        background: 'var(--bg-card)', borderRadius: '24px', width: '100%', 
                        maxWidth: '500px', padding: '32px', boxShadow: 'var(--shadow-lg)', 
                        border: '1px solid var(--border)' 
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ background: 'var(--primary-glow)', padding: '8px', borderRadius: '10px', color: 'var(--primary)' }}>
                                    <UserPlus size={20} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '22px', fontWeight: 850, letterSpacing: '-0.5px' }}>Registry Entry</h3>
                            </div>
                            <button onClick={() => setShowAddModal(false)} style={{ 
                                background: 'var(--bg-surface)', border: '1px solid var(--border)', 
                                borderRadius: '50%', width: '36px', height: '36px', cursor: 'pointer', 
                                display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' 
                            }}><X size={20} /></button>
                        </div>
                        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Full Identity</label>
                                    <input required style={{ height: '45px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '0 16px', color: 'var(--text-main)', fontSize: '14px' }} value={formData.full_name} onChange={e => setFormData({ ...formData, full_name: e.target.value })} placeholder="Registry name" />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                    <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Alias</label>
                                    <input required style={{ height: '45px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '0 16px', color: 'var(--text-main)', fontSize: '14px' }} value={formData.username} onChange={e => setFormData({ ...formData, username: e.target.value })} placeholder="Username" />
                                </div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Communication Email</label>
                                <input type="email" style={{ height: '45px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '0 16px', color: 'var(--text-main)', fontSize: '14px' }} value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} placeholder="example@portal.com" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Access Key (Password)</label>
                                <input required type="password" style={{ height: '45px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '0 16px', color: 'var(--text-main)', fontSize: '14px' }} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Secure password" />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>Privilege Level</label>
                                <select style={{ height: '45px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--bg-surface)', padding: '0 12px', color: 'var(--text-main)', fontSize: '14px', cursor: 'pointer' }} value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                    <option value="Manager">Manager (Full Pipeline Control)</option>
                                    <option value="Staff">Staff (Operations Support)</option>
                                </select>
                            </div>
                            <button type="submit" disabled={isSaving} style={{ 
                                marginTop: '12px', height: '52px', borderRadius: '14px', 
                                background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none',                                 fontSize: '16px', fontWeight: 750, cursor: 'pointer', display: 'flex', 
                                alignItems: 'center', justifyContent: 'center', gap: '10px',
                                boxShadow: '0 10px 20px -5px var(--primary-shadow)'
                            }}>
                                {isSaving ? <Loader2 className="animate-spin" size={22} /> : <Save size={22} />}
                                Register Account
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Modal */}
            {showDeleteModal && (
                <div style={{ 
                    position: 'fixed', inset: 0, background: 'var(--backdrop)', 
                    backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', 
                    justifyContent: 'center', zIndex: 1000, padding: '20px' 
                }} onClick={() => setShowDeleteModal(false)}>
                    <div style={{ 
                        background: 'var(--bg-card)', borderRadius: '24px', width: '100%', 
                        maxWidth: '400px', padding: '32px', textAlign: 'center', border: '1px solid var(--border)' 
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ 
                            width: '64px', height: '64px', borderRadius: '50%', 
                            background: 'rgba(239,68,68,0.1)', color: '#ef4444', 
                            display: 'flex', alignItems: 'center', justifyContent: 'center', 
                            margin: '0 auto 20px' 
                        }}><Trash2 size={32} /></div>
                        <h3 style={{ fontSize: '22px', fontWeight: 850, color: 'var(--text-main)', margin: '0 0 12px 0' }}>Revoke Access?</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6', margin: 0 }}>
                            This will permanently remove <strong>{selectedUser?.full_name}</strong> from the system registry. This cannot be undone.
                        </p>
                        <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
                            <button onClick={handleDeleteUser} disabled={isSaving} style={{ 
                                flex: 2, height: '48px', background: '#ef4444', color: 'var(--text-on-accent)', 
                                border: 'none', borderRadius: '14px', fontWeight: 750, cursor: 'pointer' 
                            }}>{isSaving ? 'Revoking...' : 'Terminate'}</button>
                            <button onClick={() => setShowDeleteModal(false)} style={{ 
                                flex: 1, height: '48px', background: 'var(--bg-surface)', 
                                border: '1px solid var(--border)', borderRadius: '14px', 
                                fontWeight: 600, cursor: 'pointer', color: 'var(--text-main)' 
                            }}>Abort</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagementPage;
