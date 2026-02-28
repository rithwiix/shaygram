import { useEffect, useState } from 'react';
import API from '../api/axios';
import PostCard from '../components/PostCard';
import StoriesBar from '../components/StoriesBar';
import Sidebar from '../components/Sidebar';

export default function Feed() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeed = async () => {
            try {
                const { data } = await API.get('posts/');
                setPosts(data.results || data);
            } catch { }
            setLoading(false);
        };
        fetchFeed();
    }, []);

    if (loading) {
        return (
            <div className="feed-layout">
                <div className="feed-main">
                    <div className="loading-spinner" />
                </div>
            </div>
        );
    }

    return (
        <div className="feed-layout">
            <div className="feed-main">
                <StoriesBar />
                {posts.length === 0 ? (
                    <div className="empty-state">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <rect x="2" y="2" width="20" height="20" rx="5" />
                            <circle cx="12" cy="12" r="5" />
                            <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" />
                        </svg>
                        <h3>Welcome to Shaygram</h3>
                        <p>Follow people or create a post to see your feed come alive!</p>
                    </div>
                ) : (
                    posts.map((post) => <PostCard key={post.id} post={post} />)
                )}
            </div>
            <Sidebar />
        </div>
    );
}
