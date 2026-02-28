import { useAuth } from '../context/AuthContext';

const STORY_USERS = [
    { id: 'you', name: 'Your Story', color: '#ccc' },
];

export default function StoriesBar() {
    const { user } = useAuth();

    const stories = [
        {
            id: 'you',
            name: 'Your Story',
            initial: user?.username?.[0]?.toUpperCase() || '?',
            avatar: user?.avatar,
            isYou: true,
        },
    ];

    return (
        <div className="stories-bar">
            {stories.map((s) => (
                <div key={s.id} className="story-item">
                    <div className={`avatar-md ${s.isYou ? '' : 'story-ring'}`}>
                        {s.avatar ? (
                            <img src={s.avatar} alt={s.name} />
                        ) : (
                            <span>{s.initial}</span>
                        )}
                        {s.isYou && (
                            <div className="story-add">+</div>
                        )}
                    </div>
                    <span className="story-name">{s.isYou ? 'Your story' : s.name}</span>
                </div>
            ))}
        </div>
    );
}
