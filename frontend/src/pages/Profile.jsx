import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
    const { userId } = useParams();
    const { user: me } = useAuth();
    const [profile, setProfile] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [following, setFollowing] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const [profileRes, postsRes] = await Promise.all([
                    API.get(`users/${userId}/`),
                    API.get(`users/${userId}/posts/`),
                ]);
                setProfile(profileRes.data);
                setPosts(postsRes.data);
                setFollowing(profileRes.data.is_following);
            } catch { }
            setLoading(false);
        };
        fetchProfile();
    }, [userId]);

    const handleFollow = async () => {
        try {
            const { data } = await API.post(`users/${userId}/follow/`);
            setFollowing(data.status === 'followed');
            // Refresh profile counts
            const { data: updated } = await API.get(`users/${userId}/`);
            setProfile(updated);
        } catch { }
    };

    if (loading) {
        return <div className="profile-page"><div className="loading-spinner" /></div>;
    }

    if (!profile) {
        return <div className="profile-page"><p>User not found.</p></div>;
    }

    const isMe = me && me.user_id === profile.user_id;

    return (
        <div className="profile-page">
            {/* Profile Header */}
            <div className="profile-header">
                <div className="profile-avatar">
                    <div className="avatar-lg">
                        {profile.avatar ? (
                            <img src={profile.avatar} alt={profile.username} />
                        ) : (
                            <span>{profile.username[0].toUpperCase()}</span>
                        )}
                    </div>
                </div>
                <div className="profile-info">
                    <div className="profile-top-row">
                        <h2>{profile.username}</h2>
                        {isMe ? (
                            <button className="btn-outline">Edit Profile</button>
                        ) : (
                            <button
                                className={`btn-primary ${following ? 'btn-following' : ''}`}
                                onClick={handleFollow}
                            >
                                {following ? 'Following' : 'Follow'}
                            </button>
                        )}
                    </div>
                    <div className="profile-stats">
                        <span><strong>{profile.posts_count}</strong> posts</span>
                        <span><strong>{profile.followers_count}</strong> followers</span>
                        <span><strong>{profile.following_count}</strong> following</span>
                    </div>
                    <div className="profile-bio">
                        <strong>{profile.first_name} {profile.last_name}</strong>
                        {profile.bio && <p>{profile.bio}</p>}
                        {profile.website && (
                            <a href={profile.website} target="_blank" rel="noopener noreferrer" className="profile-link">
                                {profile.website}
                            </a>
                        )}
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="profile-tabs">
                <button className="tab active">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="1" y="1" width="9" height="9" rx="1" />
                        <rect x="14" y="1" width="9" height="9" rx="1" />
                        <rect x="1" y="14" width="9" height="9" rx="1" />
                        <rect x="14" y="14" width="9" height="9" rx="1" />
                    </svg>
                    POSTS
                </button>
            </div>

            {/* Posts Grid */}
            {posts.length === 0 ? (
                <div className="empty-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <rect x="2" y="2" width="20" height="20" rx="5" />
                        <circle cx="12" cy="12" r="5" />
                    </svg>
                    <h3>No Posts Yet</h3>
                </div>
            ) : (
                <div className="profile-grid">
                    {posts.map((post) => (
                        <Link to={`/post/${post.id}`} key={post.id} className="profile-grid-item">
                            <img src={post.image} alt={post.caption || 'Post'} />
                            <div className="explore-overlay">
                                <span>❤ {post.likes_count}</span>
                                <span>💬 {post.comments_count}</span>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
