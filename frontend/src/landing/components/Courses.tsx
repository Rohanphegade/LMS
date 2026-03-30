import { Link } from 'react-router-dom'
import './Courses.css'

const courses = [
  {
    id: 'web-dev',
    emoji: '🌐',
    title: 'Web Development',
    subtitle: 'Training & Internship Certification Program',
    duration: '3 Months',
    lessons: '48 Lessons',
    level: 'Beginner to Pro',
    price: '₹1,899',
    originalPrice: '₹4,999',
    topics: ['HTML & CSS', 'JavaScript', 'React.js', 'Node.js', 'MongoDB'],
    color: 'blue',
    popular: true,
  },
  {
    id: 'digital-marketing',
    emoji: '📣',
    title: 'Digital Marketing',
    subtitle: 'Training & Internship Certification Program',
    duration: '2 Months',
    lessons: '36 Lessons',
    level: 'Beginner',
    price: '₹1,899',
    originalPrice: '₹4,999',
    topics: ['SEO', 'Social Media', 'Google Ads', 'Content Strategy', 'Analytics'],
    color: 'orange',
  },
  {
    id: 'iot',
    emoji: '🔌',
    title: 'IoT Development',
    subtitle: 'Training & Internship Certification Program',
    duration: '3 Months',
    lessons: '42 Lessons',
    level: 'Intermediate',
    price: '₹1,899',
    originalPrice: '₹4,999',
    topics: ['Arduino', 'Raspberry Pi', 'MQTT', 'Sensors', 'Cloud IoT'],
    color: 'green',
  },
  {
    id: 'cyber-security',
    emoji: '🔒',
    title: 'Cyber Security',
    subtitle: 'Training & Internship Certification Program',
    duration: '3 Months',
    lessons: '50 Lessons',
    level: 'Intermediate',
    price: '₹1,899',
    originalPrice: '₹4,999',
    topics: ['Ethical Hacking', 'Penetration Testing', 'Networking', 'OWASP Top 10', 'SIEM'],
    color: 'red',
  },
  {
    id: 'devops',
    emoji: '⚙️',
    title: 'DevOps Engineering',
    subtitle: 'Training & Internship Certification Program',
    duration: '3 Months',
    lessons: '44 Lessons',
    level: 'Intermediate',
    price: '₹1,899',
    originalPrice: '₹4,999',
    topics: ['Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Jenkins'],
    color: 'purple',
  },
  {
    id: 'ai-ml',
    emoji: '🤖',
    title: 'AI / Machine Learning',
    subtitle: 'Training & Internship Certification Program',
    duration: '4 Months',
    lessons: '60 Lessons',
    level: 'Advanced',
    price: '₹1,899',
    originalPrice: '₹4,999',
    topics: ['Python', 'TensorFlow', 'Deep Learning', 'NLP', 'Computer Vision'],
    color: 'cyan',
  },
]

export default function Courses() {
  return (
    <section className="courses-section section" id="courses">
      <div className="orb orb-purple" style={{ width: 500, height: 500, bottom: '-100px', left: '-100px', opacity: 0.12 }} />
      <div className="container">
        <div className="text-center" style={{ marginBottom: 60 }}>
          <div className="section-label">📚 Our Courses</div>
          <h2 className="section-title">
            Trending Courses to<br />
            <span className="gradient-text">Power Your Career</span>
          </h2>
          <p className="section-subtitle">
            Upgrade your skills with industry-focused courses designed to boost your career
            and prepare you for real opportunities. Each course includes internship certification.
          </p>
        </div>

        <div className="courses-grid">
          {courses.map((course) => (
            <div className={`course-card glass-card course-${course.color}`} key={course.id} id={`course-${course.id}`}>
              {course.popular && <div className="course-popular">🔥 Most Popular</div>}
              <div className="course-emoji-wrap">
                <span className="course-emoji">{course.emoji}</span>
              </div>
              <div className="course-body">
                <h3 className="course-title">{course.title}</h3>
                <p className="course-subtitle">{course.subtitle}</p>
                <div className="course-meta">
                  <span className="course-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    {course.duration}
                  </span>
                  <span className="course-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                    {course.lessons}
                  </span>
                  <span className="course-meta-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    {course.level}
                  </span>
                </div>
                <div className="course-topics">
                  {course.topics.slice(0, 4).map((t) => (
                    <span className="course-topic" key={t}>{t}</span>
                  ))}
                  {course.topics.length > 4 && <span className="course-topic more">+{course.topics.length - 4}</span>}
                </div>
              </div>
              <div className="course-footer">
                <div className="course-pricing">
                  <span className="course-price">{course.price}</span>
                  <span className="course-original">{course.originalPrice}</span>
                  <span className="badge badge-green" style={{ marginLeft: 4 }}>62% OFF</span>
                </div>
                <Link
                  to="/login"
                  className={`btn btn-primary btn-sm`}
                  id={`enroll-${course.id}`}
                >
                  Enroll Now →
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="courses-cta">
          <p className="courses-cta-text">Looking for more?</p>
          <Link to="/login" className="btn btn-secondary">
            View All Courses
          </Link>
        </div>
      </div>
    </section>
  )
}
