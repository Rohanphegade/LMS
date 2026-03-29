import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    trend?: string;
    trendUp?: boolean;
    sparkline?: number[];
    color?: string;
}

const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    icon,
    trend,
    trendUp = true,
    sparkline = [40, 55, 45, 60, 50, 70, 65, 80],
    color = '#2dd4bf',
}) => {
    const max = Math.max(...sparkline);
    const min = Math.min(...sparkline);
    const normalize = (v: number) => ((v - min) / (max - min || 1)) * 100;

    return (
        <div
            style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--border)',
                borderRadius: '20px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                position: 'relative',
                overflow: 'hidden',
                cursor: 'default',
                transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
                backdropFilter: 'blur(10px)',
            }}
            onMouseEnter={e => {
                const el = e.currentTarget;
                el.style.transform = 'translateY(-4px)';
                el.style.boxShadow = `0 16px 40px rgba(0,0,0,0.4)`;
                el.style.borderColor = `${color}40`;
            }}
            onMouseLeave={e => {
                const el = e.currentTarget;
                el.style.transform = 'translateY(0)';
                el.style.boxShadow = 'none';
                el.style.borderColor = 'var(--border)';
            }}
        >
            {/* Top accent line */}
            <div style={{
                position: 'absolute',
                top: 0,
                left: '20%',
                right: '20%',
                height: '2px',
                background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
                borderRadius: '2px',
            }} />

            {/* Header row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)', letterSpacing: '0.04em' }}>
                    {title}
                </span>
                <div style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '12px',
                    background: `${color}18`,
                    border: `1px solid ${color}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color,
                    flexShrink: 0,
                }}>
                    {icon}
                </div>
            </div>

            {/* Value + trend */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
                <h3 style={{
                    fontSize: '32px',
                    fontWeight: 800,
                    color: 'var(--text-main)',
                    margin: 0,
                    lineHeight: 1,
                    letterSpacing: '-1px',
                }}>
                    {value}
                </h3>
                {trend && (
                    <span style={{
                        display: 'flex', alignItems: 'center', gap: '4px',
                        fontSize: '12px',
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: '20px',
                        background: trendUp ? 'rgba(45,212,191,0.12)' : 'rgba(255,64,129,0.12)',
                        color: trendUp ? '#2dd4bf' : '#ff4081',
                        whiteSpace: 'nowrap',
                    }}>
                        {trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />} {trend}
                    </span>
                )}
            </div>

            {/* Sparkline */}
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '32px' }}>
                {sparkline.map((v, i) => (
                    <div
                        key={i}
                        style={{
                            flex: 1,
                            height: `${normalize(v)}%`,
                            minHeight: '4px',
                            borderRadius: '3px',
                            background: i === sparkline.length - 1 ? color : `${color}50`,
                            transition: `height 0.5s ease ${i * 60}ms`,
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default StatCard;
