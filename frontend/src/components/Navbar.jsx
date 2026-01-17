import React from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
    return (
        <nav className="navbar">
            <div className="nav-brand">
                {/* Using inline style to enforce the lavender color for branding if needed overrides */}
                <Link to="/" style={{ color: '#d8b4fe' }}>QuizUp</Link>
            </div>



            <div className="nav-actions">
                <Link to="/auth" className="btn-login-outline">Log In</Link>
            </div>
        </nav>
    );
};

export default Navbar;
