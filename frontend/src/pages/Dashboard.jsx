import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
    const navigate = useNavigate();
    const [joinId, setJoinId] = useState('');
    const [quizTitle, setQuizTitle] = useState('');
    const [quizDesc, setQuizDesc] = useState('');

    // Check auth
    // const token = localStorage.getItem('token');
    // if (!token) navigate('/auth'); 

    const handleCreateQuiz = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login first");
            navigate('/auth');
            return;
        }

        try {
            const res = await fetch('http://localhost:3000/newquiz', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token
                },
                body: JSON.stringify({ title: quizTitle, description: quizDesc })
            });
            const data = await res.json();
            if (data.quizId) {
                alert(`Quiz Created! ID: ${data.quizId}`);
                // Navigate to quiz room as admin? or stay here
                navigate(`/quiz/${data.quizId}?admin=true`);
            } else {
                alert("Failed to create quiz");
            }
        } catch (err) {
            console.error(err);
            alert("Error creating quiz");
        }
    };

    const handleJoinQuiz = (e) => {
        e.preventDefault();
        if (joinId.trim()) {
            navigate(`/quiz/${joinId}`);
        }
    };

    return (
        <>
            <Navbar />
            <div className="dashboard-container">
                <header className="dashboard-header">
                    <h2>Dashboard</h2>
                    <button
                        onClick={() => { localStorage.removeItem('token'); navigate('/'); }}
                        style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.1)' }}
                    >
                        Logout
                    </button>
                </header>

                <div className="dashboard-grid">
                    {/* Join Quiz */}
                    <div className="dashboard-card">
                        <h3>Join a Quiz</h3>
                        <form onSubmit={handleJoinQuiz}>
                            <p className="text-sm opacity-70 mb-4">Enter a quiz code to join an existing session.</p>
                            <input
                                type="text"
                                placeholder="Quiz Code"
                                className="input-field"
                                value={joinId}
                                onChange={(e) => setJoinId(e.target.value)}
                                required
                            />
                            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                                Join
                            </button>
                        </form>
                    </div>

                    {/* Create Quiz */}
                    <div className="dashboard-card">
                        <h3>Create a Quiz</h3>
                        <form onSubmit={handleCreateQuiz}>
                            <p className="text-sm opacity-70 mb-4">Host a new quiz for your students or friends.</p>
                            <input
                                type="text"
                                placeholder="Quiz Title"
                                className="input-field"
                                value={quizTitle}
                                onChange={(e) => setQuizTitle(e.target.value)}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Description"
                                className="input-field"
                                value={quizDesc}
                                onChange={(e) => setQuizDesc(e.target.value)}
                            />
                            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                                Create & Host
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Dashboard;
