import React, { useState, useEffect } from 'react';
import StatCard from '../components/StatCard';
import { Users, FileText, DollarSign, Activity, Plus, Download, BarChart2, BookOpen, ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface DashboardStats {
    total_students: number;
    total_leads: number;
    total_documents: number;
    total_fees: number;
    paid_fees: number;
    pending_fees: number;
    admission_labels: string[];
    admission_data: number[];
    status_labels: string[];
    status_data: number[];
    top_courses: { course_name: string; count: number }[];
    recent_students: { full_name: string; course_name: string; status: string; admission_date: string }[];
}

const AdminDashboard: React.FC = () => {
    const [stats, setStats] = useState<(DashboardStats & { is_student?: boolean }) | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

    useEffect(() => {
        fetch('/api/dashboard/stats/')
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch dashboard stats');
                return res.json();
            })
            .then(data => {
                setStats(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setError('Could not load dashboard data. Make sure you are logged in.');
                setLoading(false);
            });
    }, []);

    const getStatusStyle = (status: string): React.CSSProperties => {
        const map: Record<string, { bg: string; color: string }> = {
            active: { bg: 'var(--accent-glow)', color: 'var(--accent)' },
            completed: { bg: 'var(--primary-glow)', color: 'var(--primary)' },
            pending: { bg: 'rgba(255,157,0,0.12)', color: '#ff9d00' },
        };
        const s = map[status?.toLowerCase()] ?? { bg: 'var(--bg-surface)', color: 'var(--text-muted)' };
        return { fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '20px', background: s.bg, color: s.color, whiteSpace: 'nowrap', textTransform: 'capitalize', border: `1px solid ${s.color}20` };
    };

    const getInitials = (name: string) => name?.split(' ').map(n => n[0]).join('').toUpperCase() ?? '?';

    const cardBase: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        backdropFilter: 'blur(10px)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)'
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '300px', gap: '10px', color: 'var(--text-muted)', fontSize: '15px' }}>
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} /> Loading dashboard data…
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ ...cardBase, color: '#ff4081', textAlign: 'center', padding: '40px' }}>
                <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontSize: '16px', fontWeight: 600, margin: 0 }}>
                    <AlertTriangle size={20} /> {error}
                </p>
            </div>
        );
    }

    // Build stat cards from the real API data
    const statCards = [
        {
            title: 'Total Students', value: stats!.total_students.toLocaleString(),
            icon: <Users size={18} />, trend: '', trendUp: true,
            sparkline: stats!.admission_data.length ? stats!.admission_data.slice(-8) : [40, 55, 45, 65, 50, 75, 68, 80],
            color: 'var(--accent)',
        },
        {
            title: 'Total Leads', value: stats!.total_leads.toLocaleString(),
            icon: <Activity size={18} />, trend: '', trendUp: true,
            sparkline: [30, 42, 35, 50, 45, 55, 48, 58],
            color: 'var(--primary)',
        },
        {
            title: 'Total Revenue', value: `₹${(stats!.total_fees / 1000).toFixed(0)}k`,
            icon: <DollarSign size={18} />, trend: `Paid ₹${(stats!.paid_fees / 1000).toFixed(0)}k`, trendUp: true,
            sparkline: [55, 60, 52, 68, 62, 71, 75, 80],
            color: 'var(--accent)',
        },
        {
            title: 'Total Documents', value: stats!.total_documents.toLocaleString(),
            icon: <FileText size={18} />, trend: '', trendUp: true,
            sparkline: [20, 28, 22, 35, 30, 38, 35, 42],
            color: '#ff9d00',
        },
    ].filter(s => {
        if (!user?.is_superuser && s.title === 'Total Revenue') return false;
        return true;
    });

    const feesPct = stats!.total_fees > 0 ? Math.round((stats!.paid_fees / stats!.total_fees) * 100) : 0;

    // Build bar chart bars from real admission data or fallback
    const barData = stats!.admission_data.length >= 2
        ? stats!.admission_data
        : [62, 78, 55, 90, 72, 85, 95, 68, 82, 74, 88, 79];
    const barLabels = stats!.admission_labels.length >= 2
        ? stats!.admission_labels
        : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const barMax = Math.max(...barData);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit','Inter',system-ui,sans-serif" }}>

            {/* ── Header ── */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 4px', fontWeight: 500 }}>{greeting}, {stats?.is_student ? 'Student' : 'Admin'} 👋</p>
                    <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-main)', margin: 0, letterSpacing: '-0.5px' }}>
                        {stats?.is_student ? 'My Learning Portal' : 'Admin Dashboard'}
                    </h1>
                    <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {stats?.is_student 
                            ? 'Overview of your academic progress and documents.' 
                            : "Here's what's happening today across SimpleSphere Learning."}
                    </p>
                </div>
                {!stats?.is_student && (
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        {[{ icon: <Plus size={15} />, label: 'Add Student', teal: true }, { icon: <Download size={15} />, label: 'Export Report', teal: false }].map(({ icon, label, teal }) => (
                            <button key={label} style={{
                                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px',
                                borderRadius: '12px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                ...(teal ? { background: 'var(--primary)', color: 'var(--text-on-accent)', border: 'none', boxShadow: 'var(--shadow-md)' }
                                    : { background: 'var(--bg-card)', color: 'var(--text-main)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }),
                            }}
                                onMouseEnter={e => (e.currentTarget.style.filter = 'brightness(1.05)')}
                                onMouseLeave={e => (e.currentTarget.style.filter = 'brightness(1)')}
                            >{icon}{label}</button>
                        ))}
                    </div>
                )}
            </div>

            {/* ── Stat Cards ── */}
            <div className="grid-cols-4" style={{ display: 'grid', gap: '16px' }}>
                {statCards.map((s, i) => <StatCard key={i} {...s} />)}
            </div>

            {/* ── Fees Overview (Super Admin + Student Only) ── */}
            {(user?.is_superuser || user?.is_student) && (
                <div style={cardBase}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                                {stats?.is_student ? 'My Fees' : 'Fees Overview'}
                            </h3>
                            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                                {stats?.is_student ? 'Your financial status' : 'Paid vs Pending fees breakdown'}
                            </p>
                        </div>
                        <div style={{ display: 'flex', gap: '24px' }}>
                            {[
                                { label: 'Total', value: `₹${stats!.total_fees.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: 'var(--text-main)' },
                                { label: 'Paid', value: `₹${stats!.paid_fees.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: 'var(--accent)' },
                                { label: 'Pending', value: `₹${stats!.pending_fees.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, color: '#ff4081' },
                            ].map(({ label, value, color }) => (
                                <div key={label} style={{ textAlign: 'center' }}>
                                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                                    <p style={{ fontSize: '17px', fontWeight: 700, color, margin: 0 }}>{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ height: '10px', background: 'var(--bg-surface)', borderRadius: '5px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                        <div style={{
                            height: '100%', width: `${feesPct}%`, background: 'var(--primary)',
                            borderRadius: '5px', boxShadow: 'var(--primary-glow)', transition: 'width 0.8s ease',
                        }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
                        <p style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 600 }}>{feesPct}% Collected</p>
                        <p style={{ fontSize: '12px', color: '#ff4081', fontWeight: 600 }}>{100 - feesPct}% Remaining</p>
                    </div>
                </div>
            )}

            {/* ── Main Grid: Chart + Recent Students ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>

                {/* Admissions Chart */}
                <div style={cardBase}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <div>
                            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                                {stats?.is_student ? 'Academic Growth' : 'Monthly Admissions'}
                            </h3>
                            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                                {stats?.is_student ? 'Your progress over time' : `${barData.reduce((a, b) => a + b, 0)} total across ${barLabels.length} months`}
                            </p>
                        </div>
                        {!stats?.is_student && (
                            <button style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 13px', borderRadius: '10px', background: 'var(--primary-glow)', border: '1px solid var(--border-glow)', color: 'var(--primary)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                                <BarChart2 size={13} /> Full Report
                            </button>
                        )}
                    </div>
                    {/* Bar Chart */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', height: '130px' }}>
                            {barData.map((v, i) => (
                                <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end' }}>
                                    <div style={{
                                        width: '100%',
                                        height: `${barMax > 0 ? (v / barMax) * 100 : 0}%`,
                                        minHeight: v > 0 ? '4px' : '0',
                                        borderRadius: '5px 5px 0 0',
                                        background: i === barData.length - 1 ? 'var(--primary)' : i >= barData.length - 3 ? 'var(--primary-glow)' : 'var(--bg-surface)',
                                        border: '1px solid var(--border)',
                                        transition: 'height 0.7s ease',
                                        cursor: 'pointer',
                                        boxShadow: i === barData.length - 1 ? 'var(--shadow-sm)' : 'none',
                                    }} title={`${barLabels[i]}: ${v}`} />
                                </div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', gap: '5px' }}>
                            {barLabels.map((m, i) => (
                                <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: '10px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {m.split(' ')[0]}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Recent Students */}
                <div style={cardBase}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>
                            {stats?.is_student ? 'My Profile' : 'Recent Students'}
                        </h3>
                        {!stats?.is_student && (
                            <button style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                View all <ArrowRight size={12} />
                            </button>
                        )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {(stats!.recent_students.length > 0 ? stats!.recent_students : [
                            { full_name: 'No data yet', course_name: 'Add students in admin', status: 'pending', admission_date: '—' }
                        ]).map((student, i) => (
                            <div key={i} style={{
                                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                padding: '10px 12px', borderRadius: '12px',
                                background: 'var(--bg-surface)', border: '1px solid var(--border)',
                                transition: 'all 0.2s', cursor: 'pointer',
                            }}
                                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-card-hover)')}
                                onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div style={{
                                        width: '34px', height: '34px', borderRadius: '10px',
                                        background: 'var(--primary-glow)',
                                        border: '1px solid var(--border-glow)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '12px', fontWeight: 700, color: 'var(--primary)', flexShrink: 0,
                                    }}>{getInitials(student.full_name)}</div>
                                    <div>
                                        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', margin: 0 }}>{student.full_name}</p>
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>{student.course_name}</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                    <span style={getStatusStyle(student.status)}>{student.status}</span>
                                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{student.admission_date}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Student Status + Top Courses ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>

                {/* Student Status */}
                <div style={cardBase}>
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', margin: '0 0 16px' }}>Student Status</h3>
                    <div style={{ display: 'flex', gap: '16px' }}>
                        {stats!.status_labels.map((label, i) => {
                            const val = stats!.status_data[i];
                            const total = stats!.status_data.reduce((a, b) => a + b, 0);
                            const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                            const color = label === 'Active' ? 'var(--accent)' : 'var(--primary)';
                            return (
                                <div key={label} style={{ flex: 1, padding: '16px', borderRadius: '14px', background: 'var(--bg-surface)', border: `1px solid ${color}40`, textAlign: 'center' }}>
                                    <p style={{ fontSize: '28px', fontWeight: 800, color, margin: 0 }}>{val}</p>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: '4px 0 10px', textTransform: 'capitalize' }}>{label} Students</p>
                                    <div style={{ height: '6px', background: 'var(--bg-card)', borderRadius: '3px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '3px', boxShadow: `0 0 8px ${color}60`, transition: 'width 0.8s ease' }} />
                                    </div>
                                    <p style={{ fontSize: '11px', color, fontWeight: 600, margin: '6px 0 0' }}>{pct}%</p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Top Courses */}
                <div style={cardBase}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-main)', margin: 0 }}>Top Courses</h3>
                        {!stats?.is_student && (
                            <button style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'none', border: 'none', color: 'var(--accent)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>
                                <BookOpen size={13} /> All Courses
                            </button>
                        )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {(stats!.top_courses.length > 0 ? stats!.top_courses : [{ course_name: 'No courses yet', count: 0 }]).map((course, i) => {
                            const maxCount = stats!.top_courses[0]?.count || 1;
                            const pct = Math.round((course.count / maxCount) * 100);
                            const colors = ['var(--accent)', 'var(--primary)', '#ff9d00', '#ff4081', 'var(--accent)'];
                            const color = colors[i % colors.length];
                            return (
                                <div key={course.course_name}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-main)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>{course.course_name}</p>
                                        <p style={{ fontSize: '12px', color, fontWeight: 600, margin: 0 }}>{course.count} students</p>
                                    </div>
                                    <div style={{ height: '5px', background: 'var(--bg-surface)', borderRadius: '3px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                                        <div style={{ height: '100%', width: `${pct}%`, background: `linear-gradient(90deg, ${color}90, ${color})`, borderRadius: '3px', boxShadow: `0 0 6px ${color}40`, transition: 'width 0.8s ease' }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
