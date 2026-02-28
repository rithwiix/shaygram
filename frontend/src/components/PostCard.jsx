import { useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function PostCard({ post, onUpdate }) {
    const { user } = useAuth();
    const [liked, setLiked] = useState(post.is_liked);
    const [likesCount, setLikesCount] = useState(post.likes_count);
    const [comment, setComment] = useState('');
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [animateLike, setAnimateLike] = useState(false);

    const toggleLike = async () => {
        try {
            const { data } = await API.post(`posts/${post.id}/like/`);
            setLiked(data.status === 'liked');
            setLikesCount(data.likes_count);
            if (data.status === 'liked') {
                setAnimateLike(true);
                setTimeout(() => setAnimateLike(false), 600);
            }
        } catch { }
    };

    const handleDoubleClick = () => {
        if (!liked) toggleLike();
        setAnimateLike(true);
        setTimeout(() => setAnimateLike(false), 600);
    };

    const loadComments = async () => {
        try {
            const { data } = await API.get(`posts/${post.id}/comments/`);
            setComments(data.results || data);
            setShowComments(true);
        } catch { }
    };

    const submitComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        try {
            const { data } = await API.post(`posts/${post.id}/comments/`, { text: comment });
            setComments((prev) => [...prev, data]);
            setComment('');
            if (!showComments) setShowComments(true);
        } catch { }
    };

    const timeAgo = (dateStr) => {
        const diff = Date.now() - new Date(dateStr).getTime();
        const mins = Math.floor(diff / 60000);
        if (mins < 1) return 'just now';
        if (mins < 60) return `${mins}m`;
        const hours = Math.floor(mins / 60);
        if (hours < 24) return `${hours}h`;
        const days = Math.floor(hours / 24);
        if (days < 7) return `${days}d`;
        return `${Math.floor(days / 7)}w`;
    };

    return (
        <article className="post-card">
            {/* Header */}
            <div className="post-header">
                <Link to={`/profile/${post.author.id}`} className="post-author">
                    <div className="avatar-sm story-ring">
                        {post.author.avatar ? (
                            <img src={post.author.avatar} alt={post.author.username} />
                        ) : (
                            <span>{post.author.username[0].toUpperCase()}</span>
                        )}
                    </div>
                    <strong>{post.author.username}</strong>
                </Link>
                <span className="post-time">{timeAgo(post.created_at)}</span>
            </div>

            {/* Image */}
            <div className="post-image-wrapper" onDoubleClick={handleDoubleClick}>
                <img src={post.image} alt={post.caption || 'Post'} className="post-image" />
                {animateLike && (
                    <div className="like-animation">
                        <svg viewBox="0 0 24 24" fill="white" width="80" height="80">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="post-actions">
                <div className="actions-left">
                    <button onClick={toggleLike} className={`action-btn ${liked ? 'liked' : ''}`}>
                        <svg viewBox="0 0 24 24" width="24" height="24" fill={liked ? '#ed4956' : 'none'} stroke={liked ? '#ed4956' : 'currentColor'} strokeWidth="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                        </svg>
                    </button>
                    <button onClick={loadComments} className="action-btn">
                        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Likes count */}
            <div className="post-likes">
                <strong>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</strong>
            </div>

            {/* Caption */}
            {post.caption && (
                <div className="post-caption">
                    <Link to={`/profile/${post.author.id}`}>
                        <strong>{post.author.username}</strong>
                    </Link>{' '}
                    {post.caption}
                </div>
            )}

            {/* Comments toggle */}
            {post.comments_count > 0 && !showComments && (
                <button className="view-comments-btn" onClick={loadComments}>
                    View all {post.comments_count} comments
                </button>
            )}

            {/* Comments list */}
            {showComments && (
                <div className="comments-section">
                    {comments.map((c) => (
                        <div key={c.id} className="comment-item">
                            <Link to={`/profile/${c.author.id}`}>
                                <strong>{c.author.username}</strong>
                            </Link>{' '}
                            {c.text}
                        </div>
                    ))}
                </div>
            )}

            {/* Add comment */}
            {user && (
                <form className="comment-form" onSubmit={submitComment}>
                    <input
                        type="text"
                        placeholder="Add a comment…"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                    <button type="submit" disabled={!comment.trim()}>
                        Post
                    </button>
                </form>
            )}
        </article>
    );
}
