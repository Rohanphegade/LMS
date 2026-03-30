import './Features.css'

const features = [
  {
    icon: '💻',
    title: 'Parallel Compiler IDE',
    description:
      'Learn by doing with our split-screen IDE — watch the course video on the left and write, run, and submit code on the right simultaneously.',
    tags: ['Python', 'JavaScript', 'Java', 'C/C++', 'SQL'],
    color: 'blue',
    highlight: true,
  },
  {
    icon: '🎥',
    title: 'Secure Video Streaming',
    description:
      'Every lesson is delivered via signed, time-limited streaming URLs. No downloads, no piracy — just seamless, protected playback tracking.',
    tags: ['DRM Protected', 'Progress Tracking', 'Resume Anywhere'],
    color: 'purple',
  },
  {
    icon: '📝',
    title: 'Smart Quiz System',
    description:
      'Auto-graded MCQs, coding questions, true/false, and short-answer quizzes with time limits, randomization, and detailed score analytics.',
    tags: ['Auto-graded', 'Randomized', 'Analytics'],
    color: 'cyan',
  },
  {
    icon: '📤',
    title: 'Assignment Submissions',
    description:
      'Submit code directly from the IDE, upload files, or write rich-text responses. Instructors grade with inline feedback and code review.',
    tags: ['Code Submit', 'File Upload', 'Rich Feedback'],
    color: 'green',
  },
  {
    icon: '🏆',
    title: 'Verified Certificates',
    description:
      'Auto-generated, publicly verifiable certificates upon course completion. Each certificate has a unique ID and a dedicated verification URL.',
    tags: ['Auto-Generated', 'Public Verify', 'ERP Synced'],
    color: 'orange',
  },
  {
    icon: '💬',
    title: 'Discussion Forums',
    description:
      'Lesson-level Q&A, course-wide forums, and instructor announcements foster a strong learning community with moderation controls.',
    tags: ['Lesson Q&A', 'Course Forum', 'Announcements'],
    color: 'pink',
  },
  {
    icon: '📊',
    title: 'Progress Tracking',
    description:
      'Real-time dashboards track every student\'s video watch %, quiz scores, assignment grades, and overall course completion across modules.',
    tags: ['Per-Lesson', 'Per-Module', 'ERP Sync'],
    color: 'blue',
  },
  {
    icon: '🔐',
    title: 'SSO & Security',
    description:
      'Unified Single Sign-On across LMS and ERP with role-based access control (RBAC) — five roles, module-level permissions, and JWT tokens.',
    tags: ['SSO', 'RBAC', 'JWT', '5 Roles'],
    color: 'purple',
  },
]

export default function Features() {
  return (
    <section className="features-section section" id="features">
      <div className="orb orb-blue" style={{ width: 400, height: 400, top: '10%', right: '-100px', opacity: 0.15 }} />
      <div className="container">
        <div className="text-center" style={{ marginBottom: 60 }}>
          <div className="section-label">⚙️ Platform Features</div>
          <h2 className="section-title">
            Everything You Need to<br />
            <span className="gradient-text">Learn & Succeed</span>
          </h2>
          <p className="section-subtitle">
            From a powerful code IDE to verified certificates, Simplesphere LMS is packed
            with tools that make learning engaging, effective, and credential-ready.
          </p>
        </div>

        <div className="features-grid">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className={`feature-card glass-card feature-${feature.color} ${feature.highlight ? 'feature-highlight' : ''}`}
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className="feature-icon-wrap">
                <span className="feature-icon">{feature.icon}</span>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.description}</p>
              <div className="feature-tags">
                {feature.tags.map((tag) => (
                  <span className={`badge badge-${feature.color === 'blue' ? 'blue' : feature.color === 'purple' ? 'purple' : feature.color === 'green' ? 'green' : 'orange'}`} key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
