import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';

const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState('USER'); // Toggle state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const endpoint = isLogin ? '/signin' : '/signup';
        const url = `http://localhost:3000${endpoint}`;

        try {
            const body = isLogin
                ? { email: formData.email, password: formData.password }
                : { ...formData, role }; // Include role in signup

            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            if (isLogin) {
                if (data.token) {
                    localStorage.setItem('token', data.token);
                    navigate('/dashboard');
                } else {
                    setError("No token received");
                }
            } else {
                alert("Signup Successful! Please login.");
                setIsLogin(true);
            }

        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <>
            <Navbar />
            <div className="auth-container">
                <div className="auth-card">
                    <h2 className="auth-title">{isLogin ? 'Welcome Back' : 'Join QuizUp'}</h2>

                    {/* Role Toggle (User for Sign up, mostly) */}
                    {!isLogin && (
                        <div className="role-toggle">
                            <button
                                type="button"
                                className={`role-btn ${role === 'USER' ? 'active' : ''}`}
                                onClick={() => setRole('USER')}
                            >
                                Student
                            </button>
                            <button
                                type="button"
                                className={`role-btn ${role === 'ADMIN' ? 'active' : ''}`}
                                onClick={() => setRole('ADMIN')}
                            >
                                Admin
                            </button>
                        </div>
                    )}

                    {error && <div className="error-msg">{error}</div>}

                    <form className="auth-form" onSubmit={handleSubmit}>
                        {!isLogin && (
                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                className="input-field"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        )}
                        <input
                            type="email"
                            name="email"
                            placeholder="Email Address"
                            className="input-field"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                        <input
                            type="password"
                            name="password"
                            placeholder="Password"
                            className="input-field"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />

                        <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
                            {isLogin ? 'Sign In' : 'Sign Up'}
                        </button>
                    </form>

                    <div className="auth-toggle">
                        {isLogin ? "New to QuizUp?" : "Already have an account?"}
                        <span onClick={() => setIsLogin(!isLogin)}>
                            {isLogin ? 'Create Account' : 'Log In'}
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AuthPage;
