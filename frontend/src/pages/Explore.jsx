import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';

export default function Explore() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchExplore = async () => {
            try {
                const { data } = await API.get('explore/');
                setPosts(data);
            } catch { }
            setLoading(false);
        };
        fetchExplore();
    }, []);

    if (loading) {
        return (
            <div className="explore-page">
                <div className="loading-spinner" />
            </div>
        );
    }

    return (
        <div className="explore-page">
            <h2 className="page-title">Explore</h2>
            {posts.length === 0 ? (
                <div className="empty-state">
                    <h3>No posts yet</h3>
                    <p>Be the first to share a photo!</p>
                </div>
            ) : (
                <div className="explore-grid">
                    {posts.map((post) => (
                        <Link to={`/post/${post.id}`} key={post.id} className="explore-item">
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
