import React, { useState, useEffect } from 'react';
import { Search, Filter, IndianRupee, TrendingUp, AlertCircle, CheckCircle, ArrowLeft, ArrowRight, Download } from 'lucide-react';

interface AccountRecord {
    id: number;
    full_name: string;
    email: string;
    course_name: string;
    total_fees: number;
    paid_fees: number;
    remaining_fees: number;
    status: 'paid' | 'pending';
}

interface Stats {
    total: number;
    paid: number;
    pending: number;
}

interface Pagination {
    current_page: number;
    num_pages: number;
    has_next: boolean;
    has_previous: boolean;
    total_count: number;
}

const AccountsPage: React.FC = () => {
    const [records, setRecords] = useState<AccountRecord[]>([]);
    const [stats, setStats] = useState<Stats>({ total: 0, paid: 0, pending: 0 });
    const [courses, setCourses] = useState<string[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);

    // Filters
    const [nameQuery, setNameQuery] = useState('');
    const [courseFilter, setCourseFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [page, setPage] = useState(1);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                name: nameQuery,
                course: courseFilter,
                status: statusFilter
            });
            const res = await fetch(`/api/accounts/?${params.toString()}`);
            const data = await res.json();
            setRecords(data.accounts || []);
            setStats(data.stats);
            setCourses(data.courses || []);
            setPagination(data.pagination);
        } catch (error) {
            console.error("Error fetching accounts:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, [page, statusFilter]);

    const handleApplyFilters = () => {
        setPage(1);
        fetchAccounts();
    };

    const getStatusStyle = (status: string) => {
        return status === 'paid'
            ? { bg: 'var(--accent-glow)', color: 'var(--accent)', icon: <CheckCircle size={14} /> }
            : { bg: 'rgba(255,157,0,0.12)', color: '#ff9d00', icon: <AlertCircle size={14} /> };
    };

    const cardBaseStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '20px',
        backdropFilter: 'blur(10px)',
        padding: '24px',
        transition: 'all 0.3s ease',
        boxShadow: 'var(--shadow-md)'
    };

    const inputStyle: React.CSSProperties = {
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        color: 'var(--text-main)',
        padding: '0 16px',
        height: '44px',
        outline: 'none',
        fontSize: '14px',
        width: '100%'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontFamily: "'Outfit', sans-serif", color: 'var(--text-main)' }}>

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>Accounts & Fees</h1>
                    <p style={{ color: 'var(--text-muted)', margin: '4px 0 0 0' }}>Monitor student payments and revenue metrics</p>
                </div>
                <button style={{
                    display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px',
                    background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)',
                    fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                }}>
                    <Download size={18} /> Export Report
                </button>
            </div>

            {/* Stats Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                <div style={{ ...cardBaseStyle, borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 500 }}>Total Revenue</span>
                        <div style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '8px', borderRadius: '12px' }}><IndianRupee size={20} /></div>
                    </div>
                    <h2 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>₹ {stats.total.toLocaleString()}</h2>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', color: 'var(--accent)', fontSize: '13px' }}>
                        <TrendingUp size={14} /> <span>12% from last month</span>
                    </div>
                </div>

                <div style={{ ...cardBaseStyle, borderLeft: '4px solid var(--accent)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 500 }}>Paid Fees</span>
                        <div style={{ background: 'var(--accent-glow)', color: 'var(--accent)', padding: '8px', borderRadius: '12px' }}><CheckCircle size={20} /></div>
                    </div>
                    <h2 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>₹ {stats.paid.toLocaleString()}</h2>
                    <div style={{ width: '100%', height: '6px', background: 'var(--bg-surface)', borderRadius: '3px', marginTop: '16px' }}>
                        <div style={{ width: `${(stats.paid / stats.total * 100) || 0}%`, height: '100%', background: 'var(--accent)', borderRadius: '3px' }}></div>
                    </div>
                </div>

                <div style={{ ...cardBaseStyle, borderLeft: '4px solid #ff9d00' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 500 }}>Pending Amount</span>
                        <div style={{ background: 'rgba(255,157,0,0.1)', color: '#ff9d00', padding: '8px', borderRadius: '12px' }}><AlertCircle size={20} /></div>
                    </div>
                    <h2 style={{ fontSize: '28px', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>₹ {stats.pending.toLocaleString()}</h2>
                    <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#ff4b81' }}>Follow-up required</p>
                </div>
            </div>

            {/* Filters */}
            <div style={{ ...cardBaseStyle, padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)', fontWeight: 600, fontSize: '15px' }}>
                    <Filter size={18} color="var(--primary)" /> Advanced Filters
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '13px' }} />
                        <input
                            placeholder="Search by name or email"
                            style={{ ...inputStyle, paddingLeft: '44px' }}
                            value={nameQuery}
                            onChange={e => setNameQuery(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleApplyFilters()}
                        />
                    </div>

                    <select
                        style={{ ...inputStyle, cursor: 'pointer', appearance: 'none', background: 'var(--bg-surface)' }}
                        value={courseFilter}
                        onChange={e => { setCourseFilter(e.target.value); setPage(1); }}
                    >
                        <option value="" style={{ background: 'var(--bg-card)' }}>All Courses</option>
                        {courses.map(c => <option key={c} value={c} style={{ background: 'var(--bg-card)' }}>{c}</option>)}
                    </select>

                    <div style={{ display: 'flex', background: 'var(--bg-surface)', borderRadius: '12px', padding: '4px', border: '1px solid var(--border)' }}>
                        {[
                            { id: '', label: 'All' },
                            { id: 'paid', label: 'Paid' },
                            { id: 'pending', label: 'Pending' }
                        ].map(opt => (
                            <button
                                key={opt.id}
                                onClick={() => { setStatusFilter(opt.id); setPage(1); }}
                                style={{
                                    flex: 1, height: '36px', border: 'none', borderRadius: '8px', cursor: 'pointer',
                                    fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
                                    background: statusFilter === opt.id ? 'var(--primary-glow)' : 'transparent',
                                    color: statusFilter === opt.id ? 'var(--primary)' : 'var(--text-muted)'
                                }}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={handleApplyFilters}
                        style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }}
                    >
                        Apply Filters
                    </button>
                </div>
            </div>

            {/* Table */}
            <div style={{ ...cardBaseStyle, padding: 0, overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'var(--bg-surface)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Student</th>
                                <th style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Course</th>
                                <th style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Fees</th>
                                <th style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Paid</th>
                                <th style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Remaining</th>
                                <th style={{ padding: '20px', fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} style={{ padding: '100px', textAlign: 'center', color: 'var(--text-muted)' }}>Fetching records...</td></tr>
                            ) : records.length === 0 ? (
                                <tr><td colSpan={6} style={{ padding: '100px', textAlign: 'center', color: 'var(--text-muted)' }}>No fee records found</td></tr>
                            ) : (
                                records.map(record => {
                                    const status = getStatusStyle(record.status);
                                    return (
                                        <tr key={record.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-card-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                            <td style={{ padding: '20px' }}>
                                                <p style={{ margin: 0, fontWeight: 600, color: 'var(--text-main)' }}>{record.full_name}</p>
                                                <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{record.email}</p>
                                            </td>
                                            <td style={{ padding: '20px', fontSize: '14px', color: 'var(--text-main)' }}>{record.course_name}</td>
                                            <td style={{ padding: '20px', fontSize: '14px', fontWeight: 600, color: 'var(--text-main)' }}>₹ {record.total_fees.toLocaleString()}</td>
                                            <td style={{ padding: '20px', fontSize: '14px', color: 'var(--accent)', fontWeight: 600 }}>₹ {record.paid_fees.toLocaleString()}</td>
                                            <td style={{ padding: '20px', fontSize: '14px', color: '#ff4b81', fontWeight: 600 }}>₹ {record.remaining_fees.toLocaleString()}</td>
                                            <td style={{ padding: '20px' }}>
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, padding: '4px 12px', borderRadius: '20px', border: `1px solid ${status.color}40`, background: status.bg, color: status.color, textTransform: 'uppercase' }}>
                                                    {status.icon} {record.status}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.num_pages > 1 && (
                    <div style={{ padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Page {pagination.current_page} of {pagination.num_pages}</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                disabled={!pagination.has_previous}
                                onClick={() => setPage(p => p - 1)}
                                style={{ height: '36px', padding: '0 16px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-main)', cursor: 'pointer' }}
                            ><ArrowLeft size={16} /></button>
                            <button
                                disabled={!pagination.has_next}
                                onClick={() => setPage(p => p + 1)}
                                style={{ height: '36px', padding: '0 16px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-main)', cursor: 'pointer' }}
                            ><ArrowRight size={16} /></button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AccountsPage;
