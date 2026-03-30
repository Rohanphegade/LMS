import React from 'react';

// Import Landing Components
import Navbar from '../landing/components/Navbar';
import Hero from '../landing/components/Hero';
import Stats from '../landing/components/Stats';
import Features from '../landing/components/Features';
import Courses from '../landing/components/Courses';
import HowItWorks from '../landing/components/HowItWorks';
import Instructors from '../landing/components/Instructors';
import Testimonials from '../landing/components/Testimonials';
import FAQ from '../landing/components/FAQ';
import CTA from '../landing/components/CTA';
import Footer from '../landing/components/Footer';

// Import Global Landing Styles
import '../landing/landing.css';
import '../landing/landing-app.css';

const LandingPage: React.FC = () => {
    return (
        <div id="landing-page-root" className="app">
            <Navbar />
            <main>
                <Hero />
                <Stats />
                <Features />
                <Courses />
                <HowItWorks />
                <Instructors />
                <Testimonials />
                <FAQ />
                <CTA />
            </main>
            <Footer />
        </div>
    );
};

export default LandingPage;
