import { useEffect, useRef, useState } from 'react'
import './Stats.css'

const stats = [
  { icon: '🎓', value: 1000, suffix: '+', label: 'Active Learners', color: 'blue' },
  { icon: '📚', value: 20, suffix: '+', label: 'Expert Courses', color: 'purple' },
  { icon: '👨‍🏫', value: 10, suffix: '+', label: 'Industry Mentors', color: 'cyan' },
  { icon: '🏆', value: 500, suffix: '+', label: 'Certificates Issued', color: 'green' },
]

function useCountUp(target: number, duration: number = 2000, shouldStart: boolean) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!shouldStart) return
    let start = 0
    const step = Math.ceil(target / (duration / 16))
    const timer = setInterval(() => {
      start += step
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(start)
      }
    }, 16)
    return () => clearInterval(timer)
  }, [shouldStart, target, duration])

  return count
}

interface Stat {
  icon: string;
  value: number;
  suffix: string;
  label: string;
  color: string;
}

function StatCard({ stat, shouldStart }: { stat: Stat; shouldStart: boolean }) {
  const count = useCountUp(stat.value, 1800, shouldStart)

  return (
    <div className={`stat-card glass-card stat-${stat.color}`}>
      <div className="stat-icon">{stat.icon}</div>
      <div className="stat-number">
        {count.toLocaleString()}{stat.suffix}
      </div>
      <div className="stat-label">{stat.label}</div>
    </div>
  )
}

export default function Stats() {
  const [started, setStarted] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setStarted(true); observer.disconnect() } },
      { threshold: 0.3 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section className="stats-section" id="stats" ref={ref}>
      <div className="container">
        <div className="stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.label} stat={stat} shouldStart={started} />
          ))}
        </div>
      </div>
    </section>
  )
}
