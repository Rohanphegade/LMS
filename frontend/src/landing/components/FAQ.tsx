import { useState } from 'react'
import './FAQ.css'

const faqs = [
  {
    id: 1,
    question: 'How do I enroll in a course on Simplesphere LMS?',
    answer: 'Simply visit simplesphere.in, choose your course, and complete the enrollment. Once enrolled and payment is verified, your account on lms.simplesphere.in is automatically created and you get instant access to the full course content.',
  },
  {
    id: 2,
    question: 'What is the Parallel Compiler IDE?',
    answer: 'The Parallel Compiler IDE is our signature feature — a split-screen learning interface that shows the course video on the left and a fully functional code editor on the right. You can write, run, and submit code without leaving the lesson page. It supports Python, JavaScript, Java, C/C++, SQL, and HTML/CSS.',
  },
  {
    id: 3,
    question: 'Are the courses self-paced or scheduled?',
    answer: 'Our courses are self-paced — you can learn on your own schedule. However, assignments have deadlines set by instructors. Module content is unlocked sequentially, meaning you complete one module before accessing the next, ensuring a structured learning path.',
  },
  {
    id: 4,
    question: 'Will I receive a certificate after completing the course?',
    answer: 'Yes! Upon completing all required lessons, passing quizzes, and having your assignments graded, an industry-recognized digital certificate is automatically generated. It has a unique verification ID and is publicly verifiable at lms.simplesphere.in/verify. It also gets synced to your ERP student record.',
  },
  {
    id: 5,
    question: 'Can I access the courses on mobile?',
    answer: 'Absolutely! The Simplesphere LMS is fully responsive and works on any device — phone, tablet, or desktop. While the Parallel Compiler IDE is best experienced on a larger screen, all video lessons, quizzes, and discussions are fully mobile-optimized.',
  },
  {
    id: 6,
    question: 'What if I have questions during the course?',
    answer: 'Each lesson has its own comment thread for Q&A, and every course has a dedicated discussion forum. Instructors actively monitor and respond to questions. You can also reach the Simplesphere team at +91 9322051181 for direct support.',
  },
  {
    id: 7,
    question: 'Do I need prior experience to take a course?',
    answer: 'Most courses are designed for beginners with zero prior experience. Each course page clearly lists the difficulty level (Beginner, Intermediate, Advanced) and any prerequisites. Web Development, Digital Marketing, and IoT courses are perfect entry points for complete newcomers.',
  },
  {
    id: 8,
    question: 'What is the refund policy?',
    answer: 'We offer a 7-day refund policy from the date of enrollment, provided you have not completed more than 20% of the course content. Contact our support team at +91 9322051181 to request a refund.',
  },
]

export default function FAQ() {
  const [openId, setOpenId] = useState<number | null>(null)

  const toggle = (id: number) => setOpenId(openId === id ? null : id)

  return (
    <section className="faq-section section" id="faq">
      <div className="container">
        <div className="faq-layout">
          <div className="faq-left">
            <div className="section-label">❓ FAQ</div>
            <h2 className="section-title">
              Got Questions?<br />
              <span className="gradient-text">We've Got Answers.</span>
            </h2>
            <p className="section-subtitle">
              Have questions about our courses or platform? Here's a quick overview
              to help you get clear, simple answers.
            </p>
            <div className="faq-contact glass-card">
              <div className="faq-contact-icon">📞</div>
              <div>
                <div className="faq-contact-label">Still have questions?</div>
                <a href="tel:+919322051181" className="faq-contact-number">+91 9322051181</a>
                <div className="faq-contact-hours">Available 9AM – 7PM IST</div>
              </div>
            </div>
          </div>

          <div className="faq-right">
            {faqs.map((faq) => (
              <div
                className={`faq-item glass-card ${openId === faq.id ? 'faq-open' : ''}`}
                key={faq.id}
                id={`faq-item-${faq.id}`}
              >
                <button
                  className="faq-question"
                  onClick={() => toggle(faq.id)}
                  aria-expanded={openId === faq.id}
                  id={`faq-btn-${faq.id}`}
                >
                  <span>{faq.question}</span>
                  <span className="faq-chevron">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </span>
                </button>
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
