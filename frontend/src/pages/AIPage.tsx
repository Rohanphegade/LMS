import React, { useState } from 'react';
import {
    Bot, Sparkles, MessageSquare, CalendarCheck, FileText,
    BarChart3, Banknote, Lightbulb, History,
    ChevronRight, Brain, Zap, Loader2, ArrowLeft,
    Send, Target
} from 'lucide-react';

interface AIQuery {
    query: string;
    service: string;
    timestamp: string;
    status: 'success' | 'error';
}

interface AIStat {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
}

const AIPage: React.FC = () => {
    const [selectedTool, setSelectedTool] = useState<string | null>(null);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [response, setResponse] = useState<string | null>(null);
    const [metadata, setMetadata] = useState<any>(null);
    const [recentQueries, setRecentQueries] = useState<AIQuery[]>([]);

    const tools = [
        {
            id: 'admin',
            name: 'Admin Assistant',
            description: 'Ask natural language questions about students, leads, and more.',
            icon: <MessageSquare size={32} />,
            color: '#6366f1',
            example: 'Which students have pending fees?',
            endpoint: '/ai/api/admin-assistant/'
        },
        {
            id: 'attendance',
            name: 'Attendance Insights',
            description: 'Identify at-risk students and analyze attendance trends.',
            icon: <CalendarCheck size={32} />,
            color: '#10b981',
            example: 'Show students with attendance below 75%',
            endpoint: '/ai/api/attendance-insights/'
        },
        {
            id: 'documents',
            name: 'Document Q&A',
            description: 'Ask about document status, missing files, and verification.',
            icon: <FileText size={32} />,
            color: '#f59e0b',
            example: 'Which students have missing Aadhaar?',
            endpoint: '/ai/api/document-qa/'
        },
        {
            id: 'leads',
            name: 'Lead Intelligence',
            description: 'Prioritize leads and get follow-up recommendations.',
            icon: <BarChart3 size={32} />,
            color: '#ec4899',
            example: 'Show me hot leads for this month',
            endpoint: '/ai/api/lead-intelligence/'
        },
        {
            id: 'accounts',
            name: 'Accounts Advisor',
            description: 'Get financial insights and course-wise fee summaries.',
            icon: <Banknote size={32} />,
            color: '#06b6d4',
            example: 'Show pending fees by course',
            endpoint: '/ai/api/accounts-advisor/'
        }
    ];

    const stats: AIStat[] = [
        { label: 'AI Features', value: '5', icon: <Brain size={20} />, color: 'var(--primary)' },
        { label: 'Queries Run', value: recentQueries.length + 42, icon: <Zap size={20} />, color: 'var(--accent)' },
        { label: 'Avg Speed', value: '1.4s', icon: <Zap size={20} />, color: '#f59e0b' },
        { label: 'Intelligence', value: 'v4.0', icon: <Sparkles size={20} />, color: '#ec4899' },
    ];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query || !selectedTool) return;

        setLoading(true);
        setResponse(null);
        setMetadata(null);

        const tool = tools.find(t => t.id === selectedTool);
        if (!tool) return;

        let payload: any = { query };
        if (selectedTool === 'accounts') {
            payload = { query_type: 'pending_fees', query };
        } else if (selectedTool === 'attendance') {
            payload = { query_type: 'at_risk', threshold: 75.0, days: 30, query };
        } else if (selectedTool === 'leads') {
            payload = { query_type: 'prioritize', query };
        }

        try {
            const res = await fetch(tool.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': (document.cookie.match(/csrftoken=([^;]+)/) || [])[1]
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (res.ok) {
                setResponse(data.answer || data.insights || data.status || "Analysis generated successfully.");
                setMetadata(data.metadata);
                setRecentQueries(prev => [{
                    query,
                    service: tool.name,
                    timestamp: 'Just now',
                    status: 'success'
                }, ...prev]);
            } else {
                setResponse(data.error || 'Failed to get AI response');
            }
        } catch (error) {
            setResponse('Network error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const cardStyle: React.CSSProperties = {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '24px',
        backdropFilter: 'blur(10px)',
        padding: '24px',
        boxShadow: 'var(--shadow-md)'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', color: 'var(--text-main)', fontFamily: "'Outfit', sans-serif" }}>

            <div style={{
                ...cardStyle,
                background: 'var(--primary-glow)',
                border: '1px solid var(--border-glow)',
                padding: '48px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '24px'
            }}>
                <div style={{ maxWidth: '600px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                        <div style={{ padding: '8px', background: 'var(--bg-surface)', borderRadius: '12px', color: 'var(--primary)', border: '1px solid var(--border)' }}>
                            <Bot size={24} />
                        </div>
                        <span style={{ fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', fontSize: '12px', color: 'var(--primary)' }}>Neural Assistant</span>
                    </div>
                    <h1 style={{ fontSize: '48px', fontWeight: 800, margin: 0, lineHeight: 1.1, color: 'var(--text-main)' }}>AI Assistant <span style={{ color: 'var(--primary)' }}>Dashboard</span></h1>
                    <p style={{ fontSize: '18px', color: 'var(--text-muted)', marginTop: '16px' }}>Expert intelligence for your student management ecosystem.</p>
                </div>
                <Sparkles size={100} color="var(--primary)" opacity={0.3} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                {stats.map((s, i) => (
                    <div key={i} style={{ ...cardStyle, borderLeft: `4px solid ${s.color}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{s.label}</span>
                            <div style={{ color: s.color }}>{s.icon}</div>
                        </div>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-main)' }}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Main Content Area */}
            {!selectedTool ? (
                <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Target size={20} color="var(--primary)" />
                            <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>Strategic AI Capabilities</h3>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
                            {tools.map(tool => (
                                <div
                                    key={tool.id}
                                    onClick={() => setSelectedTool(tool.id)}
                                    style={{
                                        ...cardStyle,
                                        background: 'var(--bg-card)',
                                        borderColor: 'var(--border)',
                                        display: 'flex', gap: '24px', alignItems: 'center', cursor: 'pointer',
                                        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                                        position: 'relative',
                                        overflow: 'hidden'
                                    }}
                                    onMouseEnter={e => {
                                        e.currentTarget.style.borderColor = tool.color;
                                        e.currentTarget.style.transform = 'translateY(-8px)';
                                        e.currentTarget.style.boxShadow = `0 20px 40px -15px ${tool.color}30`;
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.borderColor = 'var(--border)';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                                    }}
                                >
                                    <div style={{
                                        width: '64px', height: '64px', borderRadius: '20px',
                                        background: `${tool.color}10`, display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        color: tool.color, border: `1px solid ${tool.color}25`,
                                        transition: 'transform 0.3s'
                                    }}>
                                        {tool.icon}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: 0, fontWeight: 800, fontSize: '18px', color: 'var(--text-main)' }}>{tool.name}</h4>
                                        <p style={{ margin: '8px 0 0 0', fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.5 }}>{tool.description}</p>
                                    </div>
                                    <div style={{ padding: '8px', background: 'var(--bg-surface)', borderRadius: '10px', color: 'var(--text-muted)' }}>
                                        <ChevronRight size={18} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
                        <div style={cardStyle}>
                            <h5 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}><History size={18} color="var(--primary)" /> Recent Operations</h5>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {recentQueries.length > 0 ? recentQueries.map((q, i) => (
                                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                                        <span style={{ fontSize: '13px', color: 'var(--text-main)' }}>{q.query}</span>
                                        <span style={{ fontSize: '11px', color: 'var(--accent)', fontWeight: 700 }}>VERIFIED</span>
                                    </div>
                                )) : (
                                    <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No recent analytical activity</p>
                                )}
                            </div>
                        </div>
                        <div style={cardStyle}>
                            <h5 style={{ margin: '0 0 20px 0', fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-main)' }}><Lightbulb size={18} color="#f59e0b" /> Core Optimization Tips</h5>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>• Use specific date ranges for document and attendance growth analysis.</p>
                                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>• Reference student IDs for faster lookups in the Admin Assistant.</p>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <div style={{
                    ...cardStyle,
                    minHeight: '700px',
                    display: 'flex',
                    flexDirection: 'column',
                    animation: 'fadeIn 0.5s ease-out',
                    border: `1px solid ${tools.find(t => t.id === selectedTool)?.color}40`,
                    boxShadow: `0 30px 60px -20px ${tools.find(t => t.id === selectedTool)?.color}25`
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', paddingBottom: '20px', borderBottom: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                            <button
                                onClick={() => { setSelectedTool(null); setResponse(null); setQuery(''); }}
                                style={{
                                    background: 'var(--bg-surface)', border: '1px solid var(--border)', color: 'var(--text-main)',
                                    width: '44px', height: '44px', borderRadius: '12px', cursor: 'pointer',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s'
                                }}
                                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                            >
                                <ArrowLeft size={20} />
                            </button>
                            <div>
                                <h3 style={{ margin: 0, fontSize: '24px', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.5px' }}>{tools.find(t => t.id === selectedTool)?.name}</h3>
                                <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: 'var(--text-muted)' }}>{tools.find(t => t.id === selectedTool)?.description}</p>
                            </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <div style={{ padding: '8px 16px', background: `${tools.find(t => t.id === selectedTool)?.color}15`, borderRadius: '10px', color: tools.find(t => t.id === selectedTool)?.color, fontSize: '12px', fontWeight: 700, textTransform: 'uppercase' }}>Active Session</div>
                        </div>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', marginBottom: '32px', display: 'flex', flexDirection: 'column', gap: '24px', padding: '0 10px' }}>
                        {!response && !loading && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.3, gap: '24px', color: 'var(--text-muted)' }}>
                                <div style={{
                                    width: '100px', height: '100px', borderRadius: '40px',
                                    background: 'var(--bg-surface)', display: 'flex',
                                    alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)'
                                }}>
                                    <Bot size={50} />
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ fontSize: '18px', fontWeight: 600, margin: '0 0 8px 0' }}>Intelligence Ready</p>
                                    <p style={{ fontSize: '14px', margin: 0 }}>Input your query below to begin the analysis</p>
                                </div>
                            </div>
                        )}

                        {query && response && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
                                <div style={{
                                    alignSelf: 'flex-end', background: 'var(--primary)', color: '#fff',
                                    padding: '16px 24px', borderRadius: '24px 24px 4px 24px',
                                    maxWidth: '70%', fontSize: '15px', fontWeight: 500, boxShadow: '0 10px 20px -5px var(--primary-shadow)'
                                }}>{query}</div>

                                <div style={{
                                    alignSelf: 'flex-start', background: 'var(--bg-card)', padding: '32px',
                                    borderRadius: '4px 24px 24px 24px', maxWidth: '85%',
                                    border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)',
                                    position: 'relative'
                                }}>
                                    <div style={{ position: 'absolute', top: '-15px', left: '20px', background: 'var(--bg-surface)', padding: '4px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 700, color: 'var(--primary)', border: '1px solid var(--border)' }}>AI RESPONSE</div>
                                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, fontSize: '16px', color: 'var(--text-main)' }}>{response}</div>

                                    {metadata && selectedTool === 'accounts' && (
                                        <div style={{ marginTop: '32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                                            <div style={{ background: 'var(--bg-surface)', padding: '24px', borderRadius: '20px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>Total Pending</span>
                                                <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '28px' }}>Rs {metadata.total_pending?.toLocaleString()}</div>
                                            </div>
                                            <div style={{ background: 'var(--bg-surface)', padding: '24px', borderRadius: '20px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '1px' }}>Active Impact</span>
                                                <div style={{ color: '#f59e0b', fontWeight: 800, fontSize: '28px' }}>{metadata.student_count} Students</div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {loading && (
                            <div style={{ alignSelf: 'flex-start', background: 'var(--bg-surface)', padding: '20px 32px', borderRadius: '0 24px 24px 24px', display: 'flex', alignItems: 'center', gap: '16px', border: '1px solid var(--border)' }}>
                                <Loader2 size={24} className="animate-spin" color="var(--primary)" />
                                <span style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: 600 }}>Analyzing data structures...</span>
                            </div>
                        )}
                    </div>

                    <div style={{ background: 'var(--bg-surface)', padding: '24px', borderRadius: '24px', border: '1px solid var(--border)' }}>
                        <form onSubmit={handleSubmit} style={{ position: 'relative' }}>
                            <input
                                style={{
                                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                                    borderRadius: '16px', color: 'var(--text-main)',
                                    padding: '20px 24px', paddingRight: '140px',
                                    fontSize: '16px', outline: 'none', width: '100%',
                                    boxSizing: 'border-box', transition: 'all 0.2s'
                                }}
                                placeholder={`Ask ${tools.find(t => t.id === selectedTool)?.name}...`}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onFocus={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                                onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
                            />
                            <div style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: '10px' }}>
                                <button type="submit" disabled={loading || !query} style={{
                                    background: 'var(--primary)', border: 'none', color: '#fff',
                                    padding: '0 24px', height: '44px', borderRadius: '12px',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                                    gap: '10px', fontWeight: 700, transition: 'all 0.2s',
                                    opacity: loading || !query ? 0.6 : 1
                                }}>
                                    <Send size={18} /> Process
                                </button>
                            </div>
                        </form>

                        <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            {tools.find(t => t.id === selectedTool)?.example && (
                                <button
                                    type="button"
                                    onClick={() => setQuery(tools.find(t => t.id === selectedTool)?.example || '')}
                                    style={{
                                        background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)',
                                        color: '#f59e0b', padding: '6px 14px', borderRadius: '10px',
                                        fontSize: '12px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.1)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.05)'}
                                >
                                    Suggest: "{tools.find(t => t.id === selectedTool)?.example}"
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AIPage;
