import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function Header() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [showResults, setShowResults] = useState(false);

    const handleSearch = async (e) => {
        const q = e.target.value;
        setQuery(q);
        if (q.trim().length > 1) {
            try {
                const { data } = await API.get(`users/search/?q=${q}`);
                setResults(data);
                setShowResults(true);
            } catch {
                setResults([]);
            }
        } else {
            setResults([]);
            setShowResults(false);
        }
    };

    return (
        <header className="header">
            <div className="header-inner">
                <Link to="/" className="logo">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="5" />
                        <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
                    </svg>
                    <span>Shaygram</span>
                </Link>

                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={query}
                        onChange={handleSearch}
                        onBlur={() => setTimeout(() => setShowResults(false), 200)}
                        onFocus={() => results.length > 0 && setShowResults(true)}
                    />
                    {showResults && results.length > 0 && (
                        <div className="search-results">
                            {results.map((u) => (
                                <div
                                    key={u.id}
                                    className="search-result-item"
                                    onClick={() => {
                                        navigate(`/profile/${u.id}`);
                                        setShowResults(false);
                                        setQuery('');
                                    }}
                                >
                                    <div className="avatar-sm">
                                        {u.avatar ? (
                                            <img src={u.avatar} alt={u.username} />
                                        ) : (
                                            <span>{u.username[0].toUpperCase()}</span>
                                        )}
                                    </div>
                                    <div>
                                        <strong>{u.username}</strong>
                                        <span className="text-muted"> {u.first_name} {u.last_name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <nav className="header-nav">
                    <Link to="/" className="nav-icon" title="Home">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            <polyline points="9 22 9 12 15 12 15 22" />
                        </svg>
                    </Link>
                    <Link to="/explore" className="nav-icon" title="Explore">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="11" cy="11" r="8" />
                            <path d="M21 21l-4.35-4.35" />
                        </svg>
                    </Link>
                    <Link to="/create" className="nav-icon" title="Create">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="12" y1="8" x2="12" y2="16" />
                            <line x1="8" y1="12" x2="16" y2="12" />
                        </svg>
                    </Link>
                    {user && (
                        <>
                            <Link to={`/profile/${user.user_id}`} className="nav-icon" title="Profile">
                                <div className="avatar-sm header-avatar">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt={user.username} />
                                    ) : (
                                        <span>{user.username[0].toUpperCase()}</span>
                                    )}
                                </div>
                            </Link>
                            <button onClick={logout} className="nav-icon logout-btn" title="Logout">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                    <polyline points="16 17 21 12 16 7" />
                                    <line x1="21" y1="12" x2="9" y2="12" />
                                </svg>
                            </button>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
