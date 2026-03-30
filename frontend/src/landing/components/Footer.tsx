import React from 'react'
import './Footer.css'

const footerLinks = {
  Platform: [
    { label: 'Features', href: '#features' },
    { label: 'Courses', href: '#courses' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Instructors', href: '#instructors' },
    { label: 'Certifications', href: '#cta' },
  ],
  Company: [
    { label: 'About Us', href: 'https://simplesphere.in' },
    { label: 'Blog', href: 'https://simplesphere.in' },
    { label: 'Careers', href: 'https://simplesphere.in' },
    { label: 'Contact', href: 'tel:+919322051181' },
    { label: 'Become Instructor', href: 'https://simplesphere.in' },
  ],
  Legal: [
    { label: 'Privacy Policy', href: '#' },
    { label: 'Terms of Service', href: '#' },
    { label: 'Refund Policy', href: '#' },
    { label: 'Cookie Policy', href: '#' },
  ],
}

const courses = [
  'Web Development',
  'Digital Marketing',
  'IoT Development',
  'Cyber Security',
  'DevOps',
  'AI / Machine Learning',
]

export default function Footer() {
  const scrollToSection = (e: React.MouseEvent, href: string) => {
    if (href.startsWith('#')) {
      e.preventDefault()
      document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/logo.svg" alt="Simplesphere Technologies" className="footer-logo-img" />
            </div>
            <p className="footer-tagline">
              Learn. Code. Grow. India's most powerful Learning Management System for
              aspiring tech professionals.
            </p>
            <div className="footer-contact">
              <a href="tel:+919322051181" className="footer-contact-link">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.58 1h3a2 2 0 0 1 2 1.72A12.84 12.84 0 0 0 9.7 6.06L7.33 8.43a16 16 0 0 0 8.24 8.24l2.37-2.37a12.84 12.84 0 0 0 3.34.69A2 2 0 0 1 23 17z" /></svg>
                +91 9322051181
              </a>
              <a href="https://simplesphere.in" target="_blank" rel="noopener noreferrer" className="footer-contact-link">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                simplesphere.in
              </a>
            </div>
            <div className="footer-social">
              <a href="#" className="social-btn" aria-label="Facebook" id="footer-facebook"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg></a>
              <a href="#" className="social-btn" aria-label="Twitter" id="footer-twitter"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53A4.48 4.48 0 0 0 22.43.36a9 9 0 0 1-2.88 1.1A4.52 4.52 0 0 0 11.67 8 12.8 12.8 0 0 1 1.64 3.16a4.52 4.52 0 0 0 1.4 6.04A4.5 4.5 0 0 1 1 8.7v.05a4.52 4.52 0 0 0 3.62 4.43 4.5 4.5 0 0 1-2.04.08 4.52 4.52 0 0 0 4.22 3.14A9.07 9.07 0 0 1 1 19.54 12.8 12.8 0 0 0 7.9 21.5c8.26 0 12.78-6.84 12.78-12.78 0-.2 0-.39-.02-.58A9.16 9.16 0 0 0 23 3z" /></svg></a>
              <a href="#" className="social-btn" aria-label="LinkedIn" id="footer-linkedin"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z" /><circle cx="4" cy="4" r="2" /></svg></a>
              <a href="#" className="social-btn" aria-label="Instagram" id="footer-instagram"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg></a>
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([group, links]) => (
            <div className="footer-links-group" key={group}>
              <h4 className="footer-group-title">{group}</h4>
              <ul className="footer-links">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="footer-link"
                      onClick={(e) => scrollToSection(e, link.href)}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Courses */}
          <div className="footer-links-group">
            <h4 className="footer-group-title">Courses</h4>
            <ul className="footer-links">
              {courses.map((c) => (
                <li key={c}>
                  <a href="#courses" className="footer-link" onClick={(e) => scrollToSection(e, '#courses')}>{c}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p className="footer-copy">
            © {new Date().getFullYear()} Simplesphere Learning. All rights reserved.
            <span className="footer-dot">·</span>
            <a href="https://lms.simplesphere.in" className="footer-link-inline">lms.simplesphere.in</a>
          </p>
          <div className="footer-bottom-badges">
            <span className="footer-cert-badge">🏅 ISO 9001:2015</span>
            <span className="footer-cert-badge">🌐 Internationally Certified</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
