import './Instructors.css'

const instructors = [
  {
    id: 'pavan-shimpi',
    name: 'Pavan Shimpi',
    role: 'Director & Cyber Security Trainer',
    expertise: ['Ethical Hacking', 'Network Security', 'VAPT'],
    emoji: '👨‍💼',
    courses: 3,
    students: 400,
    color: 'blue',
    social: {
      linkedin: '#',
      twitter: '#',
    },
  },
  {
    id: 'pankaj-wankhede',
    name: 'Pankaj Wankhede',
    role: 'Senior Trainer',
    expertise: ['Web Development', 'React.js', 'Node.js'],
    emoji: '👨‍💻',
    courses: 5,
    students: 600,
    color: 'purple',
    experience: '15+ Years',
    social: {
      linkedin: '#',
      twitter: '#',
    },
  },
  {
    id: 'tejaswini-koparde',
    name: 'Tejaswini Koparde',
    role: 'HR & Business Development',
    expertise: ['Digital Marketing', 'SEO', 'Content Strategy'],
    emoji: '👩‍💼',
    courses: 2,
    students: 250,
    color: 'cyan',
    social: {
      linkedin: '#',
      twitter: '#',
    },
  },
]

export default function Instructors() {
  return (
    <section className="instructors-section section" id="instructors">
      <div className="container">
        <div className="text-center" style={{ marginBottom: 60 }}>
          <div className="section-label">👨‍🏫 Expert Faculty</div>
          <h2 className="section-title">
            Your Learning Journey Starts<br />
            <span className="gradient-text">With Our Experts</span>
          </h2>
          <p className="section-subtitle">
            Learn from experienced professionals who guide you with practical knowledge,
            real-world insights, and a clear path to skill growth.
          </p>
        </div>

        <div className="instructors-grid">
          {instructors.map((inst) => (
            <div className={`instructor-card glass-card instructor-${inst.color}`} key={inst.id} id={`instructor-${inst.id}`}>
              <div className="instructor-avatar">
                <span className="instructor-emoji">{inst.emoji}</span>
                <div className="instructor-avatar-glow" />
              </div>
              <div className="instructor-body">
                <h3 className="instructor-name">{inst.name}</h3>
                <p className="instructor-role">{inst.role}</p>
                {inst.experience && (
                  <div className="badge badge-blue" style={{ width: 'fit-content' }}>{inst.experience} Experience</div>
                )}
                <div className="instructor-expertise">
                  {inst.expertise.map((e) => (
                    <span className="instructor-tag" key={e}>{e}</span>
                  ))}
                </div>
                <div className="instructor-stats">
                  <div className="instructor-stat">
                    <span className="inst-stat-value">{inst.courses}</span>
                    <span className="inst-stat-label">Courses</span>
                  </div>
                  <div className="inst-stat-divider" />
                  <div className="instructor-stat">
                    <span className="inst-stat-value">{inst.students}+</span>
                    <span className="inst-stat-label">Students</span>
                  </div>
                </div>
                <div className="instructor-social">
                  <a href={inst.social.linkedin} className="social-btn" aria-label="LinkedIn" id={`linkedin-${inst.id}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
                      <circle cx="4" cy="4" r="2"/>
                    </svg>
                  </a>
                  <a href={inst.social.twitter} className="social-btn" aria-label="Twitter" id={`twitter-${inst.id}`}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53A4.48 4.48 0 0 0 22.43.36a9 9 0 0 1-2.88 1.1A4.52 4.52 0 0 0 11.67 8 12.8 12.8 0 0 1 1.64 3.16a4.52 4.52 0 0 0 1.4 6.04A4.5 4.5 0 0 1 1 8.7v.05a4.52 4.52 0 0 0 3.62 4.43 4.5 4.5 0 0 1-2.04.08 4.52 4.52 0 0 0 4.22 3.14A9.07 9.07 0 0 1 1 19.54 12.8 12.8 0 0 0 7.9 21.5c8.26 0 12.78-6.84 12.78-12.78 0-.2 0-.39-.02-.58A9.16 9.16 0 0 0 23 3z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>


      </div>
    </section>
  )
}
