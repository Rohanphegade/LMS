import Sidebar from '../components/Sidebar';
import { Search, Menu } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import PasswordChangeModal from '../components/PasswordChangeModal';
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { } = useTheme();
    const { user, refreshUser } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        if (user?.must_change_password && location.pathname !== '/settings') {
            navigate('/settings');
        }
    }, [user, location.pathname, navigate]);

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .substring(0, 2);
    };

    return (
        <div className="flex h-screen overflow-hidden" style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-deep)', fontFamily: "'Outfit','Inter',system-ui,sans-serif" }}>
            <div className={`sidebar-overlay ${isSidebarOpen ? 'active' : ''}`} onClick={() => setIsSidebarOpen(false)} />
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Top Header */}
                <header className="header" style={{
                    height: '68px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 32px',
                    position: 'sticky',
                    top: 0,
                    zIndex: 20,
                    background: 'var(--bg-header)',
                    backdropFilter: 'blur(16px)',
                    borderBottom: '1px solid var(--border)',
                }}>
                    <button 
                        onClick={() => setIsSidebarOpen(true)}
                        className="lg:hidden"
                        style={{
                            background: 'var(--glass-bg)',
                            border: '1px solid var(--border)',
                            borderRadius: '10px',
                            width: '40px',
                            height: '40px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-main)',
                            cursor: 'pointer',
                            marginRight: '16px'
                        }}
                    >
                        <Menu size={20} />
                    </button>

                    {/* Search */}
                    <div className="mobile-hide" style={{ position: 'relative', maxWidth: '380px', width: '100%', visibility: user?.must_change_password ? 'hidden' : 'visible' }}>
                        <span style={{
                            position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
                            color: 'var(--text-muted)', display: 'flex', pointerEvents: 'none',
                        }}>
                            <Search size={16} />
                        </span>
                        <input
                            type="text"
                            placeholder="Search students, courses..."
                            style={{
                                width: '100%',
                                height: '40px',
                                background: 'var(--glass-bg)',
                                border: '1px solid var(--border)',
                                borderRadius: '12px',
                                padding: '0 16px 0 40px',
                                color: 'var(--text-main)',
                                fontFamily: 'inherit',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'border-color 0.2s, background 0.2s',
                                boxSizing: 'border-box',
                            }}
                            onFocus={e => {
                                e.target.style.borderColor = 'var(--accent)';
                                e.target.style.background = 'var(--bg-surface)';
                            }}
                            onBlur={e => {
                                e.target.style.borderColor = 'var(--border)';
                                e.target.style.background = 'var(--glass-bg)';
                            }}
                        />
                    </div>

                    {/* Right side */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {/* User info */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                            <div style={{ textAlign: 'right' }}>
                                <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-main)', margin: 0 }}>
                                    {user?.full_name || 'Loading...'}
                                </p>
                                <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                                    {user?.role || 'User'}
                                </p>
                            </div>
                            <div style={{
                                width: '40px', height: '40px', borderRadius: '12px',
                                background: 'linear-gradient(135deg, var(--primary), var(--accent))',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 700, fontSize: '15px', color: 'var(--text-on-accent)',
                                boxShadow: '0 0 16px rgba(45,212,191,0.3)',
                            }}>
                                {user ? getInitials(user.full_name) : '??'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="main-content" style={{ flex: 1, overflowY: 'auto', padding: '32px' }}>
                    {children}
                </div>
            </main>

            <PasswordChangeModal 
                isOpen={!!user?.must_change_password} 
                onSuccess={refreshUser}
            />
        </div>
    );
};

export default DashboardLayout;
