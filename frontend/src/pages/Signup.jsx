import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Signup() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        password: '',
        password2: '',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (form.password !== form.password2) {
            setError('Passwords do not match');
            return;
        }
        setLoading(true);
        try {
            await register(form);
            navigate('/');
        } catch (err) {
            const data = err.response?.data;
            if (data) {
                const msg = Object.values(data).flat().join(' ');
                setError(msg);
            } else {
                setError('Registration failed');
            }
        } finally {
            setLoading(false);
        }
    };

    const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="5" />
                        <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
                    </svg>
                    <h1>Shaygram</h1>
                    <p className="auth-subtitle">Sign up to see photos and videos from your friends.</p>
                </div>
                <form onSubmit={handleSubmit}>
                    <input type="text" placeholder="Username" value={form.username} onChange={update('username')} required />
                    <input type="email" placeholder="Email" value={form.email} onChange={update('email')} required />
                    <input type="text" placeholder="First name" value={form.first_name} onChange={update('first_name')} />
                    <input type="text" placeholder="Last name" value={form.last_name} onChange={update('last_name')} />
                    <input type="password" placeholder="Password" value={form.password} onChange={update('password')} required />
                    <input type="password" placeholder="Confirm Password" value={form.password2} onChange={update('password2')} required />
                    {error && <p className="error-text">{error}</p>}
                    <button type="submit" className="btn-primary" disabled={loading}>
                        {loading ? 'Creating account…' : 'Sign Up'}
                    </button>
                </form>
                <div className="auth-divider">
                    <span>OR</span>
                </div>
                <p className="auth-switch">
                    Already have an account? <Link to="/login">Log in</Link>
                </p>
            </div>
        </div>
    );
}
