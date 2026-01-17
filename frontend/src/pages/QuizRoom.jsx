import React, { useEffect, useState, useRef } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './QuizRoom.css';

const QuizRoom = () => {
    const { id } = useParams(); // quizId
    const [searchParams] = useSearchParams();
    const isAdmin = searchParams.get('admin') === 'true';
    const [status, setStatus] = useState('Connecting...');
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [logs, setLogs] = useState([]);

    // Add Question State
    const [newQ, setNewQ] = useState({
        question: '',
        option1: '',
        option2: '',
        option3: '',
        option4: '',
        answer: ''
    });

    const ws = useRef(null);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            window.location.href = '/auth';
            return;
        }

        // Parse user ID from token
        let userId;
        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            userId = payload.id;
        } catch (e) {
            console.error(e);
            return;
        }

        ws.current = new WebSocket('ws://localhost:3000');

        ws.current.onopen = () => {
            setStatus('Connected');
            if (isAdmin) {
                ws.current.send(JSON.stringify({
                    type: "admin_join",
                    quizId: id,
                    adminId: userId
                }));
            } else {
                ws.current.send(JSON.stringify({
                    type: "join_quiz",
                    quizId: id,
                    userId: userId
                }));
            }
        };

        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            console.log("WS Msg:", data);

            if (data.type === 'new_question') {
                setCurrentQuestion(data.question);
            }
        };

        return () => {
            if (ws.current) ws.current.close();
        };
    }, [id, isAdmin]);

    const handleAddQuestion = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:3000/createquestion', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'id': id // Backend expects quizId in 'id' header
                },
                body: JSON.stringify(newQ)
            });

            if (res.ok) {
                // Non-blocking feedback
                const statusBadge = document.querySelector('.status-badge');
                if (statusBadge) statusBadge.textContent = `Question Added! Ready for next.`;

                setNewQ({
                    question: '', option1: '', option2: '', option3: '', option4: '', answer: ''
                });

                // Reset status message after 2 seconds
                setTimeout(() => {
                    if (statusBadge) statusBadge.textContent = `Status: ${status} | Role: ${isAdmin ? 'Admin' : 'Student'}`;
                }, 2000);
            } else {
                alert("Failed to add question");
            }
        } catch (err) {
            console.error(err);
            alert("Error adding question");
        }
    };

    const startQuiz = () => {
        ws.current.send(JSON.stringify({
            type: "start_quiz",
            quizId: id
        }));
    };

    const nextQuestion = () => {
        ws.current.send(JSON.stringify({
            type: "send_question",
            quizId: id
        }));
    };

    const submitAnswer = (option) => {
        const token = localStorage.getItem('token');
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.id;

        ws.current.send(JSON.stringify({
            type: "submit_answer",
            quizId: id,
            userId: userId,
            questionId: currentQuestion.id,
            selectedOption: option
        }));
        // Visual feedback could be added here
        alert("Answer submitted!");
    };

    return (
        <>
            <Navbar />
            <div className="quiz-room">
                <div className="status-badge">
                    Status: {status} | Role: {isAdmin ? 'Admin' : 'Student'}
                </div>

                {isAdmin && !currentQuestion && (
                    <div className="add-question-form">
                        <h3>Add Questions</h3>
                        <form onSubmit={handleAddQuestion}>
                            <div className="form-group">
                                <label>Question</label>
                                <input
                                    className="input-field"
                                    value={newQ.question}
                                    onChange={e => setNewQ({ ...newQ, question: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Option 1</label>
                                    <input
                                        className="input-field"
                                        value={newQ.option1}
                                        onChange={e => setNewQ({ ...newQ, option1: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Option 2</label>
                                    <input
                                        className="input-field"
                                        value={newQ.option2}
                                        onChange={e => setNewQ({ ...newQ, option2: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Option 3</label>
                                    <input
                                        className="input-field"
                                        value={newQ.option3}
                                        onChange={e => setNewQ({ ...newQ, option3: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Option 4</label>
                                    <input
                                        className="input-field"
                                        value={newQ.option4}
                                        onChange={e => setNewQ({ ...newQ, option4: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Correct Answer (Must match one option exactly)</label>
                                <input
                                    className="input-field"
                                    value={newQ.answer}
                                    onChange={e => setNewQ({ ...newQ, answer: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className="btn-primary">Add Question</button>
                        </form>
                    </div>
                )}

                {isAdmin && (
                    <div className="controls">
                        <button className="btn-primary" onClick={startQuiz}>Start Quiz</button>
                        <button className="btn-primary" onClick={nextQuestion}>Next Question</button>
                    </div>
                )}

                {currentQuestion ? (
                    <div className="question-card">
                        <div className="question-text">{currentQuestion.title}</div>
                        <div className="options-grid">
                            {currentQuestion.options.map((opt, idx) => (
                                <button
                                    key={idx}
                                    className="option-btn"
                                    onClick={() => !isAdmin && submitAnswer(opt)}
                                    disabled={isAdmin}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div style={{ marginTop: '2rem', opacity: 0.5 }}>
                        {isAdmin ? "Add questions above, then click Start Quiz." : "Waiting for host to start..."}
                    </div>
                )}
            </div>
        </>
    );
};

export default QuizRoom;
