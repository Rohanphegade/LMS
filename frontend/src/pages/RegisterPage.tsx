import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Sun, Moon, ArrowLeft, User, Mail, Smartphone, Book, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const RegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const { refreshUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [focused, setFocused] = React.useState<string | null>(null);
    const [formData, setFormData] = React.useState({
        full_name: '',
        email: '',
        phone: '',
        course_name: '',
        password: '',
        confirm_password: ''
    });
    const [error, setError] = React.useState<string | null>(null);
    const [loading, setLoading] = React.useState(false);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (formData.password !== formData.confirm_password) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/auth/register/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                await refreshUser();
                navigate('/admin');
            } else {
                setError(data.error || 'Registration failed. Please try again.');
            }
        } catch (_) {
            setError('Unable to connect to the server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = (name: string): React.CSSProperties => ({
        width: '100%',
        height: '50px',
        background: focused === name ? 'var(--primary-glow)' : 'var(--bg-surface)',
        border: `1px solid ${focused === name ? 'var(--primary)' : 'var(--border)'}`,
        borderRadius: '12px',
        padding: '0 16px 0 46px',
        color: 'var(--text-main)',
        fontFamily: "'Outfit','Inter',system-ui,sans-serif",
        fontSize: '14px',
        boxShadow: focused === name ? 'var(--shadow-sm)' : 'none',
        transition: 'all 0.25s ease',
        outline: 'none',
        boxSizing: 'border-box',
    });

    return (
        <div style={{
            minHeight: '100vh',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--bg-deep)',
            backgroundImage: [
                'radial-gradient(ellipse at 70% 10%, rgba(59,130,246,0.12) 0%, transparent 50%)',
                'radial-gradient(ellipse at 20% 90%, rgba(0,242,255,0.06) 0%, transparent 50%)',
            ].join(', '),
            padding: '40px 20px',
            boxSizing: 'border-box',
            fontFamily: "'Outfit','Inter',system-ui,sans-serif",
            position: 'relative'
        }}>
            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                style={{
                    position: 'absolute',
                    top: '24px',
                    right: '24px',
                    width: '44px',
                    height: '44px',
                    borderRadius: '12px',
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    backdropFilter: 'blur(10px)',
                    zIndex: 100,
                }}
            >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div style={{
                width: '520px',
                maxWidth: '100%',
                padding: '40px',
                borderRadius: '24px',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                boxShadow: '0 32px 80px rgba(0,0,0,0.15)',
                position: 'relative',
                boxSizing: 'border-box',
                animation: 'fadeIn 0.5s ease-out forwards',
            }}>
                <button 
                    onClick={() => navigate('/login')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: '6px',
                        background: 'none', border: 'none', color: 'var(--primary)',
                        fontSize: '14px', fontWeight: 700, cursor: 'pointer',
                        marginBottom: '24px', padding: 0
                    }}
                >
                    <ArrowLeft size={16} /> Back to Sign In
                </button>

                <div style={{ marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '32px', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
                        Student Registration
                    </h2>
                    <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: 0 }}>Join SimpleSphere Learning portal</p>
                </div>

                <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {error && (
                        <div style={{
                            padding: '12px 16px', borderRadius: '12px',
                            background: 'rgba(255,64,129,0.05)', border: '1px solid rgba(255,64,129,0.1)',
                            color: '#ff4081', fontSize: '13px', fontWeight: 500, display: 'flex', gap: '8px', alignItems: 'center',
                        }}>
                            <AlertTriangle size={16} /> {error}
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '18px' }}>
                        {/* Full Name */}
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focused === 'full_name' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', pointerEvents: 'none', zIndex: 1, transition: 'color 0.2s' }}>
                                <User size={18} />
                            </span>
                            <input
                                type="text"
                                placeholder="Full Name"
                                required
                                value={formData.full_name}
                                onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                style={inputStyle('full_name')}
                                onFocus={() => setFocused('full_name')}
                                onBlur={() => setFocused(null)}
                            />
                        </div>

                        {/* Email */}
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focused === 'email' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', pointerEvents: 'none', zIndex: 1, transition: 'color 0.2s' }}>
                                <Mail size={18} />
                            </span>
                            <input
                                type="email"
                                placeholder="Email Address"
                                required
                                value={formData.email}
                                onChange={e => setFormData({ ...formData, email: e.target.value })}
                                style={inputStyle('email')}
                                onFocus={() => setFocused('email')}
                                onBlur={() => setFocused(null)}
                            />
                        </div>

                        {/* Phone */}
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focused === 'phone' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', pointerEvents: 'none', zIndex: 1, transition: 'color 0.2s' }}>
                                <Smartphone size={18} />
                            </span>
                            <input
                                type="tel"
                                placeholder="Phone Number (10 digits)"
                                required
                                pattern="[0-9]{10}"
                                value={formData.phone}
                                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                style={inputStyle('phone')}
                                onFocus={() => setFocused('phone')}
                                onBlur={() => setFocused(null)}
                            />
                        </div>

                        {/* Course */}
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focused === 'course_name' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', pointerEvents: 'none', zIndex: 1, transition: 'color 0.2s' }}>
                                <Book size={18} />
                            </span>
                            <input
                                type="text"
                                placeholder="Course Name"
                                required
                                value={formData.course_name}
                                onChange={e => setFormData({ ...formData, course_name: e.target.value })}
                                style={inputStyle('course_name')}
                                onFocus={() => setFocused('course_name')}
                                onBlur={() => setFocused(null)}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                            {/* Password */}
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focused === 'password' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', pointerEvents: 'none', zIndex: 1, transition: 'color 0.2s' }}>
                                    <Lock size={18} />
                                </span>
                                <input
                                    type="password"
                                    placeholder="Password"
                                    required
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    style={inputStyle('password')}
                                    onFocus={() => setFocused('password')}
                                    onBlur={() => setFocused(null)}
                                />
                            </div>

                            {/* Confirm Password */}
                            <div style={{ position: 'relative' }}>
                                <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: focused === 'confirm_password' ? 'var(--primary)' : 'var(--text-muted)', display: 'flex', pointerEvents: 'none', zIndex: 1, transition: 'color 0.2s' }}>
                                    <Lock size={18} />
                                </span>
                                <input
                                    type="password"
                                    placeholder="Confirm"
                                    required
                                    value={formData.confirm_password}
                                    onChange={e => setFormData({ ...formData, confirm_password: e.target.value })}
                                    style={inputStyle('confirm_password')}
                                    onFocus={() => setFocused('confirm_password')}
                                    onBlur={() => setFocused(null)}
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            height: '54px',
                            background: 'var(--primary)',
                            color: 'var(--text-on-accent)',
                            border: 'none',
                            borderRadius: '14px',
                            fontSize: '16px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            marginTop: '10px',
                            transition: 'all 0.3s ease',
                        }}
                    >
                        {loading ? (
                            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                <Loader2 size={18} className="animate-spin" /> Creating Account...
                            </span>
                        ) : 'Create Student Account'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-muted)' }}>
                    Already have an account?{' '}
                    <button 
                        onClick={() => navigate('/login')}
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                    >
                        Sign In
                    </button>
                </p>
            </div>
        </div>
    );
};

export default RegisterPage;
