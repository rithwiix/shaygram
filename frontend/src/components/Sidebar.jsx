import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';

export default function Sidebar() {
    const { user } = useAuth();
    const [suggestions, setSuggestions] = useState([]);

    useEffect(() => {
        const fetchSuggestions = async () => {
            try {
                const { data } = await API.get('users/suggestions/');
                setSuggestions(data.slice(0, 5));
            } catch { }
        };
        if (user) fetchSuggestions();
    }, [user]);

    const handleFollow = async (userId) => {
        try {
            await API.post(`users/${userId}/follow/`);
            setSuggestions((prev) => prev.filter((u) => u.id !== userId));
        } catch { }
    };

    if (!user) return null;

    return (
        <aside className="sidebar">
            <div className="sidebar-user">
                <Link to={`/profile/${user.user_id}`} className="sidebar-user-info">
                    <div className="avatar-md">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.username} />
                        ) : (
                            <span>{user.username[0].toUpperCase()}</span>
                        )}
                    </div>
                    <div>
                        <strong>{user.username}</strong>
                        <p className="text-muted">{user.first_name} {user.last_name}</p>
                    </div>
                </Link>
            </div>

            {suggestions.length > 0 && (
                <div className="suggestions">
                    <div className="suggestions-header">
                        <span className="text-muted">Suggestions For You</span>
                    </div>
                    {suggestions.map((s) => (
                        <div key={s.id} className="suggestion-item">
                            <Link to={`/profile/${s.id}`} className="suggestion-info">
                                <div className="avatar-sm">
                                    {s.avatar ? (
                                        <img src={s.avatar} alt={s.username} />
                                    ) : (
                                        <span>{s.username[0].toUpperCase()}</span>
                                    )}
                                </div>
                                <strong>{s.username}</strong>
                            </Link>
                            <button className="follow-btn-sm" onClick={() => handleFollow(s.id)}>
                                Follow
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="sidebar-footer">
                <p className="text-muted">© 2026 Shaygram</p>
            </div>
        </aside>
    );
}
