import './HowItWorks.css'

const steps = [
  {
    number: '01',
    icon: '🎯',
    title: 'Choose Your Course',
    description:
      'Browse our curated library of industry-focused courses. Select the program that aligns with your career goals — from Web Dev to AI/ML.',
    color: 'blue',
  },
  {
    number: '02',
    icon: '📖',
    title: 'Learn with Live IDE',
    description:
      'Watch expert video lectures on the left while coding in our built-in Parallel Compiler IDE on the right. Instantly run and test your code.',
    color: 'purple',
  },
  {
    number: '03',
    icon: '📝',
    title: 'Complete Assessments',
    description:
      'Take auto-graded quizzes, submit assignments through the editor, and get personalized feedback from expert instructors.',
    color: 'cyan',
  },
  {
    number: '04',
    icon: '🏆',
    title: 'Earn Your Certificate',
    description:
      'Complete all lessons and pass your assessments to receive an ISO-certified digital certificate — publicly verifiable and ERP-synced.',
    color: 'green',
  },
]

export default function HowItWorks() {
  return (
    <section className="hiw-section section" id="how-it-works">
      <div className="orb orb-blue" style={{ width: 400, height: 400, top: '-50px', left: '50%', transform: 'translateX(-50%)', opacity: 0.1 }} />
      <div className="container">
        <div className="text-center" style={{ marginBottom: 64 }}>
          <div className="section-label">📍 The Journey</div>
          <h2 className="section-title">
            Your Learning Path in<br />
            <span className="gradient-text">4 Simple Steps</span>
          </h2>
          <p className="section-subtitle">
            Everything is designed to get you from enrolled to certified as smoothly
            and effectively as possible.
          </p>
        </div>

        <div className="hiw-steps">
          {steps.map((step, i) => (
            <div className={`hiw-step hiw-step-${step.color}`} key={step.number}>
              <div className="hiw-step-number">{step.number}</div>
              <div className="hiw-step-content glass-card">
                <div className="hiw-step-icon">{step.icon}</div>
                <h3 className="hiw-step-title">{step.title}</h3>
                <p className="hiw-step-desc">{step.description}</p>
              </div>
              {i < steps.length - 1 && (
                <div className={`hiw-connector hiw-connector-${step.color}`}>
                  <svg width="40" height="24" viewBox="0 0 40 24" fill="none">
                    <path d="M0 12 H36 M28 6 L36 12 L28 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="hiw-bottom glass-card">
          <div className="hiw-bottom-content">
            <div className="hiw-bottom-badge">✅ ISO 9001:2015 Certified</div>
            <p>All Simplesphere certifications are linked to your ERP student record and publicly verifiable at <strong>lms.simplesphere.in/verify</strong></p>
          </div>
          <a href="#courses" className="btn btn-primary" onClick={(e) => { e.preventDefault(); document.querySelector('#courses')?.scrollIntoView({ behavior: 'smooth' }) }} id="hiw-enroll-btn">
            Start Your Journey
          </a>
        </div>
      </div>
    </section>
  )
}
