import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    CheckCircle, XCircle, ChevronLeft, ChevronRight,
    Loader2, User, ArrowLeft, Download, Trash2
} from 'lucide-react';

interface AttendanceRecord {
    id: number;
    date: string;
    status: 'present' | 'absent';
}

interface StudentInfo {
    id: number;
    full_name: string;
    course: string;
}

const StudentAttendanceDetail: React.FC = () => {
    const { studentId } = useParams<{ studentId: string }>();
    const navigate = useNavigate();

    const [student, setStudent] = useState<StudentInfo | null>(null);
    const [records, setRecords] = useState<AttendanceRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const [calYear, setCalYear] = useState(new Date().getFullYear());
    const [calMonth, setCalMonth] = useState(new Date().getMonth() + 1);
    const [marking, setMarking] = useState<string | null>(null);

    const fetchAttendance = useCallback(async (id: string, year: number, month: number) => {
        setLoading(true);
        try {
            const res = await fetch(`/api/attendance/student/${id}/?year=${year}&month=${month}`);
            const data = await res.json();
            setStudent(data.student);
            setRecords(data.records || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (studentId) {
            fetchAttendance(studentId, calYear, calMonth);
        }
    }, [studentId, calYear, calMonth, fetchAttendance]);

    const handleMarkAttendance = async (dateStr: string, status: 'present' | 'absent' | 'clear') => {
        if (!studentId) return;
        setMarking(dateStr);
        try {
            const res = await fetch(`/api/attendance/student/${studentId}/mark/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1]
                },
                body: JSON.stringify({ date: dateStr, status })
            });
            if (res.ok) {
                fetchAttendance(studentId, calYear, calMonth);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setMarking(null);
        }
    };

    const changeMonth = (delta: number) => {
        let newMonth = calMonth + delta;
        let newYear = calYear;
        if (newMonth > 12) { newMonth = 1; newYear++; }
        if (newMonth < 1) { newMonth = 12; newYear--; }
        setCalMonth(newMonth);
        setCalYear(newYear);
    };

    const handleExport = (format: 'excel' | 'csv') => {
        if (!studentId) return;
        window.open(`/api/attendance/export/student/${studentId}/${format}/`, '_blank');
    };

    const cardStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        backdropFilter: 'blur(10px)',
        padding: '32px',
        boxShadow: 'var(--shadow-md)'
    };

    const renderCalendar = () => {
        const daysInMonth = new Date(calYear, calMonth, 0).getDate();
        const firstDay = new Date(calYear, calMonth - 1, 1).getDay();
        const days = [];

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`pad-${i}`} />);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dateStr = `${calYear}-${String(calMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const record = records.find(r => r.date === dateStr);
            const isToday = new Date().toISOString().split('T')[0] === dateStr;
            const isFuture = new Date(dateStr) > new Date();

            days.push(
                <div key={d} style={{
                    minHeight: '120px',
                    borderRadius: '16px',
                    border: '1px solid var(--border)',
                    background: record ? (record.status === 'present' ? 'var(--accent-glow)' : 'rgba(255,75,129,0.08)') : 'var(--bg-card)',
                    padding: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    position: 'relative',
                    opacity: isFuture ? 0.4 : 1,
                    transition: 'all 0.2s ease',
                    boxShadow: record ? 'var(--shadow-sm)' : 'none'
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{
                            fontSize: '16px',
                            fontWeight: 700,
                            color: isToday ? 'var(--primary)' : 'var(--text-muted)',
                            background: isToday ? 'var(--primary-glow)' : 'transparent',
                            width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px'
                        }}>{d}</span>
                        {record && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                                <span style={{
                                    fontSize: '10px',
                                    fontWeight: 800,
                                    textTransform: 'uppercase',
                                    color: record.status === 'present' ? 'var(--accent)' : '#ff4b81',
                                    letterSpacing: '0.05em'
                                }}>
                                    {record.status}
                                </span>
                                <button
                                    onClick={() => handleMarkAttendance(dateStr, 'clear')}
                                    title="Remove attendance"
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--text-muted)',
                                        cursor: 'pointer',
                                        padding: '2px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        borderRadius: '4px',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#ff4b81'}
                                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-muted)'}
                                >
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        )}
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                        {!isFuture && (
                            <>
                                <button
                                    disabled={marking === dateStr}
                                    onClick={() => handleMarkAttendance(dateStr, 'present')}
                                    style={{
                                        flex: 1, height: '32px', borderRadius: '8px',
                                        background: record?.status === 'present' ? 'var(--accent)' : 'var(--bg-card)',
                                        color: record?.status === 'present' ? '#fff' : 'var(--text-muted)', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', border: '1px solid var(--border)'
                                    }}
                                >
                                    <CheckCircle size={16} />
                                </button>
                                <button
                                    disabled={marking === dateStr}
                                    onClick={() => handleMarkAttendance(dateStr, 'absent')}
                                    style={{
                                        flex: 1, height: '32px', borderRadius: '8px',
                                        background: record?.status === 'absent' ? '#ff4b81' : 'var(--bg-card)',
                                        color: record?.status === 'absent' ? '#fff' : 'var(--text-muted)', cursor: 'pointer',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', border: '1px solid var(--border)'
                                    }}
                                >
                                    <XCircle size={16} />
                                </button>
                            </>
                        )}
                    </div>
                    {marking === dateStr && (
                        <div style={{ position: 'absolute', inset: 0, background: 'var(--backdrop)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)' }}>
                            <Loader2 size={20} className="animate-spin" color="var(--primary)" />
                        </div>
                    )}
                </div>
            );
        }
        return days;
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', color: 'var(--text-main)', fontFamily: "'Outfit', sans-serif" }}>

            {/* Top Bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <button
                    onClick={() => navigate('/admin/attendance')}
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)', padding: '10px 20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, transition: 'all 0.2s' }}
                >
                    <ArrowLeft size={18} /> Back to Attendance
                </button>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button 
                        onClick={() => handleExport('excel')}
                        style={{ background: 'var(--primary-glow)', border: '1px solid var(--border-glow)', color: 'var(--primary)', padding: '10px 20px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, transition: 'all 0.2s' }}
                    >
                        <Download size={18} /> Export Student Data
                    </button>
                </div>
            </div>

            {/* Profile Header */}
            <div style={{ ...cardStyle, display: 'flex', gap: '32px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '24px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-glow)' }}>
                    <User size={40} color="var(--primary)" />
                </div>
                <div style={{ flex: 1 }}>
                    <h1 style={{ fontSize: '36px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>{student?.full_name || 'Loading...'}</h1>
                    <p style={{ margin: '4px 0 0 0', color: 'var(--text-muted)', fontSize: '18px' }}>{student?.course}</p>
                </div>
                <div style={{ display: 'flex', gap: '24px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>Present Percentage</p>
                        <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: 'var(--accent)' }}>
                            {records.length > 0 ? Math.round((records.filter(r => r.status === 'present').length / records.length) * 100) : 0}%
                        </h2>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '14px' }}>Total Records</p>
                        <h2 style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>{records.length}</h2>
                    </div>
                </div>
            </div>

            {/* Calendar Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                    <button onClick={() => changeMonth(-1)} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)', width: '44px', height: '44px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}><ChevronLeft size={24} strokeWidth={2.5} /></button>
                    <button onClick={() => changeMonth(1)} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)', width: '44px', height: '44px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}><ChevronRight size={24} strokeWidth={2.5} /></button>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--primary)' }}>
                    {new Date(calYear, calMonth - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
                </h2>
                <div style={{ display: 'flex', gap: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: 'var(--accent-glow)', border: '1px solid var(--accent)' }} />
                        <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Present</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '4px', background: 'rgba(255,75,129,0.1)', border: '1px solid #ff4b81' }} />
                        <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Absent</span>
                    </div>
                </div>
            </div>

            {/* Calendar Grid */}
            <div style={{ ...cardStyle, position: 'relative' }}>
                {loading && (
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(var(--bg-card-rgb), 0.6)', backdropFilter: 'blur(4px)', zIndex: 10, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Loader2 size={40} className="animate-spin" color="var(--primary)" />
                    </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '16px', textAlign: 'center', marginBottom: '24px' }}>
                    {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(day => (
                        <div key={day} style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>{day}</div>
                    ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '16px' }}>
                    {renderCalendar()}
                </div>
            </div>
        </div>
    );
};

export default StudentAttendanceDetail;
