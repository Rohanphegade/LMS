import { useState } from 'react'
import './Testimonials.css'

const testimonials = [
  {
    id: 1,
    name: 'Arjun Mehta',
    role: 'Web Developer Intern',
    course: 'Web Development',
    rating: 5,
    avatar: '👨‍💻',
    color: 'blue',
    text: 'The Parallel Compiler IDE is a game-changer! I could watch the lecture and code at the same time. I went from zero JavaScript knowledge to building full-stack apps. The certificate helped me land my first internship.',
  },
  {
    id: 2,
    name: 'Priya Sharma',
    role: 'Cyber Security Analyst',
    course: 'Cyber Security',
    rating: 5,
    avatar: '👩‍💼',
    color: 'purple',
    text: 'Pavan sir\'s Cyber Security course is incredibly detailed and practical. The hands-on labs, quiz system, and assignment feedback made me feel fully prepared. Got certified and immediately joined a security firm!',
  },
  {
    id: 3,
    name: 'Rohan Desai',
    role: 'Digital Marketing Executive',
    course: 'Digital Marketing',
    rating: 5,
    avatar: '👨‍📈',
    color: 'cyan',
    text: 'Best investment I made in my career. The progress tracking kept me motivated, and the course forum helped me connect with other learners. The certificate is publicly verifiable which impressed my employers.',
  },
  {
    id: 4,
    name: 'Sneha Kulkarni',
    role: 'AI/ML Engineer',
    course: 'AI / Machine Learning',
    rating: 5,
    avatar: '👩‍🔬',
    color: 'green',
    text: 'The AI/ML curriculum is top-notch — structured modules, coding challenges that actually matched industry-level problems, and assignment feedback from a real mentor. Best online learning experience I\'ve had.',
  },
  {
    id: 5,
    name: 'Vikram Patel',
    role: 'DevOps Engineer',
    course: 'DevOps',
    rating: 5,
    avatar: '👨‍⚙️',
    color: 'orange',
    text: 'The course structure from Docker to Kubernetes to CI/CD pipelines was perfectly sequenced. Sequential module unlocking kept me disciplined. Now I\'m managing cloud infrastructure at a 500-person startup.',
  },
  {
    id: 6,
    name: 'Ananya Joshi',
    role: 'IoT Developer',
    course: 'IoT Development',
    rating: 5,
    avatar: '👩‍🔧',
    color: 'green',
    text: 'I had no idea IoT was this accessible! The hands-on projects, video quality, and the online IDE for simulations were incredible. The certificate is recognized in my college\'s academic records too.',
  },
]

export default function Testimonials() {
  const [active, setActive] = useState(0)

  const prev = () => setActive((a) => (a - 1 + testimonials.length) % testimonials.length)
  const next = () => setActive((a) => (a + 1) % testimonials.length)

  const visible = [
    testimonials[(active) % testimonials.length],
    testimonials[(active + 1) % testimonials.length],
    testimonials[(active + 2) % testimonials.length],
  ]

  return (
    <section className="testimonials-section section" id="testimonials">
      <div className="orb orb-purple" style={{ width: 500, height: 500, top: 0, right: '-100px', opacity: 0.1 }} />
      <div className="container">
        <div className="text-center" style={{ marginBottom: 60 }}>
          <div className="section-label">💬 Student Stories</div>
          <h2 className="section-title">
            Smiles & Stories from<br />
            <span className="gradient-text">Our Community</span>
          </h2>
          <p className="section-subtitle">
            Real experiences from real learners — sharing how Simplesphere LMS helped them
            grow, improve their skills, and achieve new career milestones.
          </p>
        </div>

        {/* Rating summary */}
        <div className="testimonials-rating glass-card">
          <div className="rating-stars">
            {'⭐'.repeat(5)}
          </div>
          <div className="rating-value">4.9 / 5</div>
          <div className="rating-count">Based on 1,000+ student reviews</div>
        </div>

        {/* Testimonial cards */}
        <div className="testimonials-carousel">
          {visible.map((t, i) => (
            <div
              className={`testimonial-card glass-card testimonial-${t.color} ${i === 1 ? 'testimonial-center' : 'testimonial-side'}`}
              key={t.id}
            >
              <div className="testimonial-top">
                <div className="testimonial-avatar">
                  <span>{t.avatar}</span>
                </div>
                <div>
                  <div className="testimonial-name">{t.name}</div>
                  <div className="testimonial-role">{t.role}</div>
                  <div className="badge badge-blue" style={{ marginTop: 4, fontSize: '0.7rem' }}>📚 {t.course}</div>
                </div>
                <div className="testimonial-quote-icon">"</div>
              </div>
              <p className="testimonial-text">{t.text}</p>
              <div className="testimonial-stars">{'⭐'.repeat(t.rating)}</div>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div className="testimonials-controls">
          <button className="test-btn" onClick={prev} aria-label="Previous" id="testimonial-prev">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div className="testimonials-dots">
            {testimonials.map((_, i) => (
              <button
                key={i}
                className={`test-dot ${i === active ? 'active' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Go to review ${i + 1}`}
                id={`testimonial-dot-${i}`}
              />
            ))}
          </div>
          <button className="test-btn" onClick={next} aria-label="Next" id="testimonial-next">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
