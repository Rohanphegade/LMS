import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Search, Users, Percent, Download, Loader2,
    CalendarCheck, User, Calendar, XCircle, Upload
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface StudentAttendance {
    id: number;
    full_name: string;
    email: string;
    course_name: string;
    attendance_count: number;
    present_count: number;
    percentage: number;
}

interface AttendanceStats {
    today_present: number;
    today_absent: number;
    total_students: number;
    avg_percentage: number;
    attendance_marked_today: number;
}

const AttendancePage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState<AttendanceStats | null>(null);
    const [students, setStudents] = useState<StudentAttendance[]>([]);
    const [courses, setCourses] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [courseFilter, setCourseFilter] = useState('');

    const fetchStats = async () => {
        try {
            const res = await fetch('/api/attendance/stats/');
            const data = await res.json();
            setStats(data.stats);
        } catch (e) { console.error(e); }
    };

    const fetchStudents = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ q: searchQuery, course: courseFilter });
            const res = await fetch(`/api/attendance/students/?${params.toString()}`);
            const data = await res.json();
            setStudents(data.students || []);
            setCourses(data.courses || []);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    useEffect(() => {
        fetchStats();
        fetchStudents();
    }, [courseFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchStudents();
    };

    const handleOpenCalendar = (studentId: number) => {
        navigate(`/admin/attendance/student/${studentId}`);
    };

    const handleExport = (format: 'excel' | 'csv') => {
        const params = new URLSearchParams({ course: courseFilter });
        window.open(`/api/attendance/export/${format}/?${params.toString()}`, '_blank');
    };

    // Styling constants
    const cardStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        backdropFilter: 'blur(10px)',
        padding: '24px',
        transition: 'all 0.3s ease',
        boxShadow: 'var(--shadow-md)'
    };

    const glassInput: React.CSSProperties = {
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        color: 'var(--text-main)',
        padding: '0 16px',
        height: '44px',
        outline: 'none',
        fontSize: '14px'
    };

    const getPercentageColor = (p: number) => {
        if (p >= 90) return 'var(--accent)';
        if (p >= 75) return 'var(--primary)';
        if (p >= 60) return '#ff9d00';
        return '#ff4081';
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit', sans-serif", color: 'var(--text-main)' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Student Attendance</h1>
                    <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Track, monitor and manage student daily attendance</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    {!user?.is_student && (
                        <>
                            <button 
                                onClick={() => navigate('/admin/attendance/import')}
                                style={{ ...cardStyle, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600, background: 'var(--accent)', color: '#fff', border: 'none' }}
                            >
                                <Upload size={18} /> Import Records
                            </button>
                            <button 
                                onClick={() => handleExport('excel')}
                                style={{ ...cardStyle, padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600, background: 'var(--bg-surface)', color: 'var(--text-main)' }}
                            >
                                <Download size={18} /> Export Records
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
                {[
                    { label: "Today's Present", value: stats?.today_present || 0, icon: <Users color="var(--accent)" />, color: "var(--accent)", glow: 'var(--accent-glow)' },
                    { label: "Today's Absent", value: stats?.today_absent || 0, icon: <XCircle color="#ff4b81" />, color: "#ff4b81", glow: 'rgba(255,75,129,0.1)' },
                    { label: "Attendance Marked", value: stats?.attendance_marked_today || 0, icon: <CalendarCheck color="var(--primary)" />, color: "var(--primary)", glow: 'var(--primary-glow)' },
                    { label: "Avg. Attendance", value: `${stats?.avg_percentage || 0}%`, icon: <Percent color="var(--primary)" />, color: "var(--primary)", glow: 'var(--primary-glow)' },
                ].map((s, i) => (
                    <div key={i} style={{ ...cardStyle, borderLeft: `4px solid ${s.color}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 500 }}>{s.label}</span>
                            <div style={{ padding: '8px', background: s.glow, borderRadius: '10px' }}>{s.icon}</div>
                        </div>
                        <h2 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>{s.value}</h2>
                    </div>
                ))}
            </div>

            {/* Students List */}
            <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
                {!user?.is_student && (
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', flex: 1 }}>
                            <div style={{ position: 'relative', flex: 1 }}>
                                <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '13px' }} />
                                <input
                                    placeholder="Search by student name..."
                                    style={{ ...glassInput, paddingLeft: '40px', width: '100%' }}
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button type="submit" style={{ ...glassInput, background: 'var(--primary)', color: '#fff', border: 'none', fontWeight: 700, padding: '0 24px', cursor: 'pointer' }}>Search</button>
                        </form>
                        <select
                            style={{ ...glassInput, background: 'var(--bg-surface)', appearance: 'none', cursor: 'pointer' }}
                            value={courseFilter}
                            onChange={e => setCourseFilter(e.target.value)}
                        >
                            <option value="" style={{ background: 'var(--bg-card)' }}>All Courses</option>
                            {courses.map(c => <option key={c} value={c} style={{ background: 'var(--bg-card)' }}>{c}</option>)}
                        </select>
                    </div>
                )}

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Student</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Course</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Attendance</th>
                                <th style={{ padding: '16px 20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', textAlign: 'center' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={4} style={{ padding: '60px', textAlign: 'center' }}><Loader2 className="animate-spin" color="var(--primary)" /></td></tr>
                            ) : students.length === 0 ? (
                                <tr><td colSpan={4} style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>No student records found</td></tr>
                            ) : (
                                students.map(s => (
                                    <tr key={s.id} onClick={() => handleOpenCalendar(s.id)} style={{
                                        borderBottom: '1px solid var(--border)',
                                        cursor: 'pointer',
                                        transition: 'background 0.2s'
                                    }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                        <td style={{ padding: '16px 20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--bg-surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={18} color="var(--text-muted)" /></div>
                                                <div>
                                                    <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-main)' }}>{s.full_name}</p>
                                                    <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{s.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 20px', fontSize: '14px', color: 'var(--text-main)' }}>{s.course_name}</td>
                                        <td style={{ padding: '16px 20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ flex: 1, height: '6px', background: 'var(--bg-surface)', borderRadius: '3px', width: '80px', border: '1px solid var(--border)' }}>
                                                    <div style={{ width: `${s.percentage}%`, height: '100%', background: getPercentageColor(s.percentage), borderRadius: '3px' }} />
                                                </div>
                                                <span style={{ fontSize: '13px', fontWeight: 700, color: getPercentageColor(s.percentage) }}>{s.percentage}%</span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '16px 20px', textAlign: 'center' }}>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleOpenCalendar(s.id); }}
                                                style={{ background: 'var(--primary-glow)', border: '1px solid var(--border-glow)', color: 'var(--primary)', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                                            >
                                                <Calendar size={14} /> View Calendar
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AttendancePage;
