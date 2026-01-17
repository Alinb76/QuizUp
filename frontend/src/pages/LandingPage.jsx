import React from 'react';
import Navbar from '../components/Navbar';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const LandingPage = () => {
    return (
        <>
            <Navbar />
            <div className="landing-container">
                <div className="landing-content">
                    <h1 className="landing-title">
                        Questions?<br />
                        QuizUp is here :)
                    </h1>

                    {/* Mockup Form representing the "Contact us" vibe from image, but adapted for "Get Started" */}
                    <div className="form-mockup">
                        <p style={{ color: '#4b5563', marginBottom: '0.5rem' }}>Ready to challenge yourself?</p>
                        <div className="mock-input">Enter your favorite topic...</div>
                        <Link to="/auth" style={{ textDecoration: 'none' }}>
                            <button className="btn-send">
                                Get Started
                            </button>
                        </Link>
                    </div>
                </div>

                <div className="landing-illustration">
                    {/* Abstract representation of the guy running with paper plane */}
                    <svg width="400" height="400" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="200" cy="200" r="150" fill="#f3f4f6" />
                        <path d="M100 250 L 200 150 L 300 250" stroke="#1e1b4b" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        <path d="M200 150 L 200 100" stroke="#1e1b4b" strokeWidth="4" strokeLinecap="round" />
                        <circle cx="200" cy="90" r="20" stroke="#1e1b4b" strokeWidth="4" fill="white" />
                        {/* Paper plane */}
                        <path d="M50 100 L 150 120 L 80 150 Z" fill="#d8b4fe" stroke="#1e1b4b" strokeWidth="2" />
                        <path d="M150 120 L 50 120" stroke="#1e1b4b" strokeWidth="1" strokeDasharray="4 4" />
                    </svg>
                </div>
            </div>
        </>
    );
};

export default LandingPage;
