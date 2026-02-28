import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function CreatePost() {
    const navigate = useNavigate();
    const fileRef = useRef(null);
    const [preview, setPreview] = useState(null);
    const [file, setFile] = useState(null);
    const [caption, setCaption] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFile = (e) => {
        const f = e.target.files[0];
        if (f) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const f = e.dataTransfer.files[0];
        if (f && f.type.startsWith('image/')) {
            setFile(f);
            setPreview(URL.createObjectURL(f));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select an image');
            return;
        }
        setLoading(true);
        setError('');
        const formData = new FormData();
        formData.append('image', file);
        formData.append('caption', caption);
        try {
            await API.post('posts/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            navigate('/');
        } catch (err) {
            const data = err.response?.data;
            if (data && typeof data === 'object') {
                const firstError = Object.values(data)[0];
                setError(Array.isArray(firstError) ? firstError[0] : (data.detail || 'Upload failed'));
            } else {
                setError('Upload failed');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-page">
            <div className="create-card">
                <h2>Create New Post</h2>
                <form onSubmit={handleSubmit}>
                    {!preview ? (
                        <div
                            className="upload-zone"
                            onClick={() => fileRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDrop}
                        >
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                                <rect x="3" y="3" width="18" height="18" rx="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <polyline points="21 15 16 10 5 21" />
                            </svg>
                            <p>Drag photos here or click to select</p>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFile}
                                hidden
                            />
                        </div>
                    ) : (
                        <div className="preview-container">
                            <img src={preview} alt="Preview" className="preview-image" />
                            <button
                                type="button"
                                className="change-photo-btn"
                                onClick={() => {
                                    setPreview(null);
                                    setFile(null);
                                }}
                            >
                                Change photo
                            </button>
                        </div>
                    )}

                    <textarea
                        placeholder="Write a caption…"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        maxLength={2200}
                        rows={3}
                    />

                    {error && <p className="error-text">{error}</p>}

                    <button type="submit" className="btn-primary" disabled={loading || !file}>
                        {loading ? 'Sharing…' : 'Share'}
                    </button>
                </form>
            </div>
        </div>
    );
}
