import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Sun, Moon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useGoogleLogin } from '@react-oauth/google';

const LoginPage: React.FC = () => {
    const navigate = useNavigate();
    const { refreshUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [showPassword, setShowPassword] = React.useState(false);
    const [focused, setFocused] = React.useState<string | null>(null);
    const [username, setUsername] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [error, setError] = React.useState<string | null>(null);
    const [loading, setLoading] = React.useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const res = await fetch('/api/auth/login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
                credentials: 'include',
            });
            const data = await res.json();
            if (res.ok && data.success) {
                // Refresh user state in context before navigating
                await refreshUser();
                navigate('/admin');
            } else {
                setError(data.error || 'Invalid username or password.');
            }
        } catch (_) {
            setError('Unable to connect to the server. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSuccess = async (tokenResponse: any) => {
        setLoading(true);
        setError(null);
        try {
            // We'll send the access token to the backend
            const res = await fetch('/api/auth/google/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ access_token: tokenResponse.access_token }),
            });
            const data = await res.json();
            if (res.ok && data.success) {
                await refreshUser();
                navigate('/admin');
            } else {
                setError(data.error || 'Google login failed.');
            }
        } catch (_) {
            setError('Unable to connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    const loginWithGoogle = useGoogleLogin({
        onSuccess: handleGoogleSuccess,
        onError: () => setError('Google login failed.')
    });

    const inputStyle = (name: string): React.CSSProperties => ({
        width: '100%',
        height: '54px',
        background: focused === name ? 'var(--primary-glow)' : 'var(--bg-surface)',
        border: `1px solid ${focused === name ? 'var(--primary)' : 'var(--border)'}`,
        borderRadius: '14px',
        padding: '0 48px 0 52px',
        color: 'var(--text-main)',
        fontFamily: "'Outfit','Inter',system-ui,sans-serif",
        fontSize: '15px',
        boxShadow: focused === name ? 'var(--shadow-sm)' : 'none',
        transition: 'all 0.25s ease',
        outline: 'none',
        boxSizing: 'border-box',
    });

    const IconUser = () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
        </svg>
    );

    const IconLock = () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    );

    const IconEyeOff = () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    );

    const IconEye = () => (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
        </svg>
    );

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
            padding: '48px 32px',
            boxSizing: 'border-box',
            fontFamily: "'Outfit','Inter',system-ui,sans-serif",
            position: 'relative'
        }}>
            {/* Theme Toggle Button */}
            <button
                onClick={toggleTheme}
                style={{
                    position: 'absolute',
                    top: '32px',
                    right: '32px',
                    width: '48px',
                    height: '48px',
                    borderRadius: '16px',
                    background: 'var(--glass-bg)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    backdropFilter: 'blur(10px)',
                    zIndex: 100,
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.background = 'var(--bg-surface)';
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.background = 'var(--glass-bg)';
                }}
            >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div
                style={{
                    display: 'flex',
                    width: '100%',
                    maxWidth: '1080px',
                    alignItems: 'center',
                    gap: '72px',
                    animation: 'fadeIn 0.7s ease forwards',
                    flexDirection: 'row',
                    justifyContent: 'center',
                }}
                className="login-container"
            >

                {/* ════ LEFT: BRANDING ════ */}
                <div className="mobile-hide" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '36px', alignItems: 'flex-start' }}>

                    {/* Logo */}
                    <div style={{ width: '300px', height: '300px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{
                            position: 'absolute', inset: 0, borderRadius: '28px',
                            background: 'var(--logo-glow)', filter: 'blur(55px)',
                        }} />
                        <img
                            src="/logo.svg"
                            alt="SimpleSphere Learning"
                            style={{ 
                                width: '100%', 
                                height: '100%', 
                                objectFit: 'contain', 
                                position: 'relative', 
                                filter: theme === 'dark' 
                                    ? 'brightness(0) invert(1) drop-shadow(0 0 28px rgba(59,130,246,0.3))' 
                                    : 'var(--logo-filter) drop-shadow(0 0 28px rgba(59,130,246,0.25))' 
                            }}
                        />
                    </div>

                    {/* Name + tagline */}
                    <div style={{ borderLeft: '4px solid var(--primary)', paddingLeft: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <h1 style={{ fontSize: '38px', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.2, margin: 0 }}>
                            SIMPLESPHERE<br />LEARNING
                        </h1>
                        <p style={{ fontSize: '16px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
                            Enter the portal to access<br />your academic future.
                        </p>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'flex', gap: '14px' }}>
                        {[{ v: '12k+', l: 'Active Students' }, { v: '98%', l: 'Success Rate' }].map(s => (
                            <div key={s.l} style={{
                                padding: '14px 22px', background: 'var(--glass-bg)',
                                border: '1px solid var(--border)', borderRadius: '16px',
                                display: 'flex', flexDirection: 'column', gap: '4px',
                            }}>
                                <span style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-main)' }}>{s.v}</span>
                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.l}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ════ RIGHT: LOGIN CARD ════ */}
                <div 
                   className="login-card"
                   style={{
                    width: '460px',
                    maxWidth: '100%',
                    flexShrink: 1,
                    padding: '48px',
                    borderRadius: '28px',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    boxShadow: '0 32px 80px rgba(0,0,0,0.15)',
                    position: 'relative',
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                }}>
                    {/* Corner glow */}
                    <div style={{
                        position: 'absolute', top: '-60px', right: '-60px',
                        width: '200px', height: '200px', background: 'var(--primary)',
                        borderRadius: '50%', filter: 'blur(90px)', opacity: 0.1, pointerEvents: 'none',
                    }} />

                    {/* ── Header ── */}
                    <div style={{ marginBottom: '36px', position: 'relative' }}>
                        <h2 style={{ fontSize: '36px', fontWeight: 900, color: 'var(--text-main)', margin: '0 0 8px', letterSpacing: '-0.5px' }}>
                            Welcome Back
                        </h2>
                        <p style={{ fontSize: '15px', color: 'var(--text-muted)', margin: 0 }}>Access your student dashboard</p>
                    </div>

                    {/* ── Form ── */}
                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>

                        {/* Error banner */}
                        {error && (
                            <div style={{
                                padding: '12px 16px', borderRadius: '12px',
                                background: 'rgba(255,64,129,0.05)', border: '1px solid rgba(255,64,129,0.1)',
                                color: '#ff4081', fontSize: '13px', fontWeight: 500, display: 'flex', gap: '8px', alignItems: 'center',
                            }}>
                                <AlertTriangle size={16} /> {error}
                            </div>
                        )}

                        {/* Username */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                                Username
                            </label>
                            <div style={{ position: 'relative' }}>
                                <span style={{
                                    position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)',
                                    color: focused === 'email' ? 'var(--primary)' : 'var(--text-muted)', transition: 'color 0.25s',
                                    display: 'flex', pointerEvents: 'none',
                                }}>
                                    <IconUser />
                                </span>
                                <input
                                    type="text"
                                    placeholder="Enter your username"
                                    required
                                    value={username}
                                    onChange={e => setUsername(e.target.value)}
                                    style={inputStyle('email')}
                                    onFocus={() => setFocused('email')}
                                    onBlur={() => setFocused(null)}
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                                Password
                            </label>
                            <div style={{ position: 'relative' }}>
                                <span style={{
                                    position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)',
                                    color: focused === 'password' ? 'var(--primary)' : 'var(--text-muted)', transition: 'color 0.25s',
                                    display: 'flex', pointerEvents: 'none',
                                }}>
                                    <IconLock />
                                </span>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    required
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    style={inputStyle('password')}
                                    onFocus={() => setFocused('password')}
                                    onBlur={() => setFocused(null)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(p => !p)}
                                    style={{
                                        position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
                                        background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)',
                                        padding: '4px', display: 'flex', alignItems: 'center',
                                    }}
                                >
                                    {showPassword ? <IconEyeOff /> : <IconEye />}
                                </button>
                            </div>
                        </div>

                        {/* Remember + Forgot */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--primary)', flexShrink: 0 }}
                                />
                                <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Stay logged in</span>
                            </label>
                            <a href="#" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)', textDecoration: 'none' }}>
                                Forgot Password?
                            </a>
                        </div>

                        {/* Sign In Button */}
                        <button
                            type="submit"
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
                                boxShadow: 'var(--shadow-md)',
                                letterSpacing: '0.4px',
                                marginTop: '4px',
                                transition: 'all 0.3s ease',
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.filter = 'brightness(1.12)';
                                e.currentTarget.style.boxShadow = '0 0 38px rgba(157,0,255,0.5)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.filter = 'brightness(1)';
                                e.currentTarget.style.boxShadow = '0 0 28px rgba(157,0,255,0.35)';
                            }}
                            disabled={loading}
                        >
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                    <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Signing in...
                                </span>
                            ) : 'Sign In'}
                        </button>
                    </form>

                    {/* Divider */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '28px 0' }}>
                        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.14em', whiteSpace: 'nowrap' }}>
                            Or continue with
                        </span>
                        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
                    </div>

                    {/* Social Buttons */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={() => loginWithGoogle()}
                            type="button"
                            style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                width: '100%',
                                height: '48px',
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border)',
                                borderRadius: '12px',
                                color: 'var(--text-main)', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                                transition: 'background 0.2s',
                            }}
                            onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-aside)')}
                            onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
                        >
                            <img src="https://www.google.com/favicon.ico" alt="Google" style={{ width: '18px', height: '18px', objectFit: 'contain' }} />
                            Sign in with Google
                        </button>
                    </div>

                    {/* Registration Link */}
                    <p style={{ 
                        textAlign: 'center', 
                        marginTop: '32px', 
                        fontSize: '14px', 
                        color: 'var(--text-muted)'
                    }}>
                        Don't have an account?{' '}
                        <button 
                            onClick={() => navigate('/register')}
                            style={{ 
                                background: 'none', 
                                border: 'none', 
                                color: 'var(--primary)', 
                                fontWeight: 700, 
                                cursor: 'pointer', 
                                padding: 0,
                                fontSize: '14px'
                            }}
                        >
                            Create Student Account
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
