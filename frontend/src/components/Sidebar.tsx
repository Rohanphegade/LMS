import React from 'react';
import {
    Home, Users, FileText, Settings, LogOut,
    ChevronRight, UserPlus, CreditCard, Building2, CalendarCheck, Bot, Sun, Moon, Award, Shield, X
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Tooltip } from './Tooltip';

const Sidebar: React.FC<{ isOpen?: boolean; onClose?: () => void }> = ({ isOpen = true, onClose }) => {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const { user } = useAuth();

    // Matches navigation in backend/dashboards/templates/dashboard/base.html
    const menuItems = [
        { icon: <Home size={18} />, label: 'Dashboard', path: '/admin' },
        { icon: <Users size={18} />, label: 'Students', path: '/admin/students' },
        { icon: <UserPlus size={18} />, label: 'Leads', path: '/admin/leads', adminOnly: true },
        { icon: <FileText size={18} />, label: 'Documents', path: '/admin/documents' },
        { icon: <CreditCard size={18} />, label: 'Accounts', path: '/admin/accounts', superAdminOnly: true },
        { icon: <Building2 size={18} />, label: 'Company Docs', path: '/admin/company-documents', adminOnly: true },
        { icon: <CalendarCheck size={18} />, label: 'Attendance', path: '/admin/attendance' },
        { icon: <Award size={18} />, label: 'Certificates', path: '/admin/certificates', managerOrSuperAdminOnly: true },
        { icon: <Bot size={18} />, label: 'AI Assistant', path: '/admin/ai', adminOnly: true },
        { icon: <Shield size={18} />, label: 'User Management', path: '/admin/users', superAdminOnly: true },
        { icon: <Settings size={18} />, label: 'Settings', path: '/settings' },
    ];

    const filteredItems = menuItems.filter(item => {
        if (user?.is_student && item.adminOnly) return false;
        if (item.superAdminOnly && !user?.is_superuser) return false;
        if (item.managerOrSuperAdminOnly && !user?.is_superuser && user?.role !== 'Manager') return false;
        // If password change required, only show Settings
        if (user?.must_change_password && item.path !== '/settings') return false;
        return true;
    });

    const handleLogout = async () => {
        try {
            await fetch('/api/auth/logout/', { method: 'POST' });
        } catch (_) {
            // ignore
        }
        navigate('/login');
    };

    const linkStyle = (isActive: boolean): React.CSSProperties => ({
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '9px 12px',
        borderRadius: '10px',
        color: isActive ? 'var(--accent)' : 'var(--text-muted)',
        background: isActive ? 'var(--primary-glow)' : 'transparent',
        borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
        textDecoration: 'none',
        fontSize: '13px',
        fontWeight: isActive ? 600 : 500,
        transition: 'all 0.18s ease',
        boxShadow: isActive ? '0 0 12px var(--border-glow)' : 'none',
    });

    return (
        <aside 
            className={`sidebar-mobile ${!isOpen ? 'sidebar-hidden' : ''}`}
            style={{
            width: '232px',
            flexShrink: 0,
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--bg-aside)',
            borderRight: '1px solid var(--border)',
            padding: '0 12px 20px',
            position: 'sticky',
            top: 0,
            boxSizing: 'border-box',
            fontFamily: "'Outfit','Inter',system-ui,sans-serif",
        }}>
            {/* Mobile Close Button */}
            {onClose && (
                <button 
                    onClick={onClose}
                    className="lg:hidden"
                    style={{
                        position: 'absolute',
                        right: '12px',
                        top: '12px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10
                    }}
                >
                    <X size={20} />
                </button>
            )}
            {/* Logo */}
            <div style={{ padding: '20px 8px 24px', display: 'flex', justifyContent: 'center' }}>
                <img
                    src="/logo.svg"
                    alt="SimpleSphere Learning"
                    style={{
                        width: '100%',
                        maxHeight: '85px',
                        filter: 'var(--logo-filter)'
                    }}
                />
            </div>

            {/* Navigation */}
            <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px', overflowY: 'auto', paddingBottom: '12px' }}>
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === '/admin'}
                        style={({ isActive }) => linkStyle(isActive)}
                        className={({ isActive }) => isActive ? 'nav-active' : ''}
                        onMouseEnter={e => {
                            const el = e.currentTarget;
                            if (!el.classList.contains('nav-active')) {
                                el.style.color = 'var(--text-main)';
                                el.style.background = 'var(--bg-surface)';
                            }
                        }}
                        onMouseLeave={e => {
                            const el = e.currentTarget;
                            if (!el.classList.contains('nav-active')) {
                                el.style.color = 'var(--text-muted)';
                                el.style.background = 'transparent';
                            }
                        }}
                    >
                        {item.icon}
                        <span style={{ flex: 1 }}>{item.label}</span>
                        <ChevronRight size={13} style={{ opacity: 0.35 }} />
                    </NavLink>
                ))}
            </nav>

            {/* Theme Toggle */}
            <Tooltip content={theme === 'dark' ? "Switch to light mode" : "Switch to dark mode"} side="right">
                <button
                    onClick={toggleTheme}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '9px 12px',
                        marginTop: '8px',
                        marginBottom: '12px',
                        borderRadius: '10px',
                        background: 'var(--glass-bg)',
                        border: '1px solid var(--border)',
                        color: 'var(--text-main)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        width: '100%',
                        textAlign: 'left',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--border-hover)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--glass-bg)'; }}
                >
                    {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                    {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </button>
            </Tooltip>

            {/* Logout */}
            <Tooltip content="Sign out of your account" side="right">
                <button
                    onClick={handleLogout}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '9px 12px',
                        margin: 0,
                        borderRadius: '10px',
                        background: 'rgba(255,64,129,0.06)',
                        border: '1px solid rgba(255,64,129,0.15)',
                        color: '#ff4081',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        width: '100%',
                        textAlign: 'left',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,64,129,0.14)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,64,129,0.06)'; }}
                >
                    <LogOut size={17} />
                    Logout
                </button>
            </Tooltip>
        </aside>
    );
};

export default Sidebar;
