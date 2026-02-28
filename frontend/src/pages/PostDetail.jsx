import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function PostDetail() {
    const { postId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState('');
    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);

    useEffect(() => {
        const fetchPost = async () => {
            try {
                const { data } = await API.get(`posts/${postId}/`);
                setPost(data);
                setLiked(data.is_liked);
                setLikesCount(data.likes_count);
            } catch {
                navigate('/');
            }
            setLoading(false);
        };
        fetchPost();
    }, [postId]);

    const toggleLike = async () => {
        try {
            const { data } = await API.post(`posts/${postId}/like/`);
            setLiked(data.status === 'liked');
            setLikesCount(data.likes_count);
        } catch { }
    };

    const submitComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        try {
            const { data } = await API.post(`posts/${postId}/comments/`, { text: comment });
            setPost((prev) => ({
                ...prev,
                recent_comments: [...(prev.recent_comments || []), data],
            }));
            setComment('');
        } catch { }
    };

    const handleDelete = async () => {
        if (!window.confirm('Delete this post?')) return;
        try {
            await API.delete(`posts/${postId}/`);
            navigate('/');
        } catch { }
    };

    if (loading) return <div className="post-detail-page"><div className="loading-spinner" /></div>;
    if (!post) return <div className="post-detail-page"><p>Post not found.</p></div>;

    return (
        <div className="post-detail-page">
            <div className="post-detail-card">
                <div className="post-detail-image">
                    <img src={post.image} alt={post.caption || 'Post'} />
                </div>
                <div className="post-detail-sidebar">
                    <div className="post-detail-header">
                        <Link to={`/profile/${post.author.id}`} className="post-author">
                            <div className="avatar-sm">
                                {post.author.avatar ? (
                                    <img src={post.author.avatar} alt={post.author.username} />
                                ) : (
                                    <span>{post.author.username[0].toUpperCase()}</span>
                                )}
                            </div>
                            <strong>{post.author.username}</strong>
                        </Link>
                        {user && user.user_id === post.author.id && (
                            <button className="delete-btn" onClick={handleDelete} title="Delete post">
                                ✕
                            </button>
                        )}
                    </div>

                    <div className="post-detail-comments">
                        {post.caption && (
                            <div className="comment-item">
                                <Link to={`/profile/${post.author.id}`}><strong>{post.author.username}</strong></Link>{' '}
                                {post.caption}
                            </div>
                        )}
                        {(post.recent_comments || []).map((c) => (
                            <div key={c.id} className="comment-item">
                                <Link to={`/profile/${c.author.id}`}><strong>{c.author.username}</strong></Link>{' '}
                                {c.text}
                            </div>
                        ))}
                    </div>

                    <div className="post-actions">
                        <button onClick={toggleLike} className={`action-btn ${liked ? 'liked' : ''}`}>
                            <svg viewBox="0 0 24 24" width="24" height="24" fill={liked ? '#ed4956' : 'none'} stroke={liked ? '#ed4956' : 'currentColor'} strokeWidth="2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </button>
                    </div>
                    <div className="post-likes"><strong>{likesCount} likes</strong></div>

                    {user && (
                        <form className="comment-form" onSubmit={submitComment}>
                            <input
                                type="text"
                                placeholder="Add a comment…"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                            />
                            <button type="submit" disabled={!comment.trim()}>Post</button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
