import { Link } from 'react-router-dom'
import './CTA.css'

const whyItems = [
  { icon: '🌍', title: 'Learn Anywhere', desc: 'Fully responsive — learn on any device, any time.' },
  { icon: '⚡', title: 'Easy Enrollment', desc: 'Register in under 2 minutes with seamless SSO.' },
  { icon: '👨‍🏫', title: 'Expert Instructors', desc: 'Industry professionals with real-world experience.' },
  { icon: '🕐', title: '24/7 Live Support', desc: 'Our team is always available to help you.' },
]

export default function CTA() {
  return (
    <>
      {/* Why Choose Us */}
      <section className="why-section section" id="why-us">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 56 }}>
            <div className="section-label">✨ Why Choose Us</div>
            <h2 className="section-title">
              Simple, Fast &<br />
              <span className="gradient-text">Trusted Learning</span>
            </h2>
            <p className="section-subtitle">
              We offer the best online learning experience with features that make
              studying effective, engaging, and rewarding.
            </p>
          </div>
          <div className="why-grid">
            {whyItems.map((item) => (
              <div className="why-card glass-card" key={item.title}>
                <div className="why-icon">{item.icon}</div>
                <h3 className="why-title">{item.title}</h3>
                <p className="why-desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main CTA Banner */}
      <section className="cta-section" id="cta">
        <div className="cta-bg">
          <div className="orb orb-blue" style={{ width: 600, height: 600, top: '50%', left: '50%', transform: 'translate(-50%, -50%)', opacity: 0.2 }} />
          <div className="cta-grid" />
        </div>
        <div className="container cta-inner">
          <div className="cta-content">
            <div className="cta-badge">🚀 Limited Time Offer</div>
            <h2 className="cta-title">
              Start Learning Today.<br />
              <span className="gradient-text">Transform Your Career.</span>
            </h2>
            <p className="cta-subtitle">
              Join thousands of learners who've already taken their career to the
              next level with Simplesphere LMS. All courses at <strong>₹1,899</strong> — 62% off.
            </p>
            <div className="cta-actions">
              <Link to="/login" className="btn btn-primary cta-btn-main" id="cta-enroll-btn">
                🎓 Enroll Now — ₹1,899
              </Link>
              <a href="https://simplesphere.in" target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                Learn More
              </a>
            </div>
            <div className="cta-trust">
              <span>✅ Internship Certificate</span>
              <span>✅ ISO 9001:2015 Certified</span>
              <span>✅ Industry-Led Curriculum</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
