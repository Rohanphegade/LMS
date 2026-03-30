import { Link } from 'react-router-dom'
import './Hero.css'

const badges = [
  { icon: '⭐', value: '4.9/5', label: 'Student Rating' },
  { icon: '🎓', value: '1,000+', label: 'Active Learners' },
  { icon: '📚', value: '20+', label: 'Expert Courses' },
]

const heroTags = [
  '💻 Parallel Compiler IDE',
  '🎥 Secure Video Streaming',
  '🏆 Verified Certificates',
  '🤖 AI/ML Courses',
  '🔒 Cyber Security',
  '🌐 Web Development',
]

export default function Hero() {
  const scrollToCourses = (e: React.MouseEvent) => {
    e.preventDefault()
    document.querySelector('#courses')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="hero" id="hero">
      {/* Background effects */}
      <div className="hero-bg">
        <div className="orb orb-blue hero-orb-1" />
        <div className="orb orb-purple hero-orb-2" />
        <div className="orb orb-cyan hero-orb-3" />
        <div className="hero-grid" />
      </div>

      <div className="container hero-container">
        <div className="hero-content">
          {/* Top label */}
          <div className="hero-label animate-fade-up">
            <span className="hero-label-dot" />
            Simplesphere Learning Management System
          </div>

          {/* Headline */}
          <h1 className="hero-title animate-fade-up" style={{ animationDelay: '0.1s' }}>
            Learn Smarter.<br />
            <span className="gradient-text">Code Faster.</span><br />
            Grow Further.
          </h1>

          {/* Sub-text */}
          <p className="hero-subtitle animate-fade-up" style={{ animationDelay: '0.2s' }}>
            India's most powerful LMS — built for modern learners.
            Watch, code, and learn simultaneously with our
            <strong> split-screen Parallel Compiler IDE</strong>, secure video streaming,
            auto-graded quizzes, and industry-recognized certificates.
          </p>

          {/* CTA Buttons */}
          <div className="hero-actions animate-fade-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/login" className="btn btn-primary hero-btn-primary" id="hero-enroll-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
              Start Learning Free
            </Link>
            <a href="#features" className="btn btn-secondary" onClick={(e: React.MouseEvent) => { e.preventDefault(); document.querySelector('#features')?.scrollIntoView({ behavior: 'smooth' }) }} id="hero-features-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Explore Features
            </a>
          </div>

          {/* Stat badges */}
          <div className="hero-badges animate-fade-up" style={{ animationDelay: '0.4s' }}>
            {badges.map((b) => (
              <div className="hero-badge" key={b.label}>
                <span className="hero-badge-icon">{b.icon}</span>
                <div>
                  <div className="hero-badge-value">{b.value}</div>
                  <div className="hero-badge-label">{b.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero Visual */}
        <div className="hero-visual animate-fade-up" style={{ animationDelay: '0.2s' }}>
          <div className="hero-card-main glass-card">
            {/* IDE Preview Mockup */}
            <div className="ide-mockup">
              <div className="ide-topbar">
                <div className="ide-dots">
                  <span className="ide-dot red" />
                  <span className="ide-dot yellow" />
                  <span className="ide-dot green" />
                </div>
                <span className="ide-title">Parallel Compiler IDE — Python</span>
              </div>
              <div className="ide-body">
                <div className="ide-video-panel">
                  <div className="video-mockup">
                    <div className="video-play-btn">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </div>
                    <div className="video-label">Web Dev Masterclass</div>
                    <div className="video-progress">
                      <div className="video-progress-bar" />
                    </div>
                  </div>
                </div>
                <div className="ide-code-panel">
                  <div className="code-lines">
                    <div className="code-line"><span className="c-kw">def</span> <span className="c-fn">hello_world</span><span className="c-punc">():</span></div>
                    <div className="code-line pl-1"><span className="c-str">  print</span><span className="c-punc">(</span><span className="c-str">"Hello, LMS!"</span><span className="c-punc">)</span></div>
                    <div className="code-line">&nbsp;</div>
                    <div className="code-line"><span className="c-fn">hello_world</span><span className="c-punc">()</span></div>
                    <div className="code-cursor" />
                  </div>
                  <div className="code-output">
                    <div className="output-label">▶ Output</div>
                    <div className="output-text">Hello, LMS!</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Floating cards */}
          <div className="hero-float-card float-1 glass-card animate-float">
            <span>🏆</span>
            <div>
              <div className="float-title">Certificate Earned!</div>
              <div className="float-sub">Web Development</div>
            </div>
          </div>
          <div className="hero-float-card float-2 glass-card animate-float" style={{ animationDelay: '1.5s' }}>
            <span>🔥</span>
            <div>
              <div className="float-title">14-Day Streak</div>
              <div className="float-sub">Keep it up!</div>
            </div>
          </div>
        </div>
      </div>

      {/* Scrolling tags */}
      <div className="hero-tags-row animate-fade-up" style={{ animationDelay: '0.5s' }}>
        <div className="hero-tags-track">
          {[...heroTags, ...heroTags].map((tag, i) => (
            <span className="hero-tag" key={i}>{tag}</span>
          ))}
        </div>
      </div>
    </section>
  )
}
