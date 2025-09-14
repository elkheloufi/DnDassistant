import { useState, useEffect } from 'react';
import DB from '../services/db';

export default function Stories() {
  const [stories, setStories] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedStory, setSelectedStory] = useState(null);
  const [editingStory, setEditingStory] = useState(null);

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = () => {
    const stories = DB.getAll('stories');
    setStories(stories);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    if (editingStory) {
      DB.update('stories', editingStory.id, { title, content });
      setEditingStory(null);
    } else {
      DB.create('stories', { title, content });
    }
    
    setTitle('');
    setContent('');
    loadStories();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this story?')) {
      DB.delete('stories', id);
      loadStories();
    }
  };

  const handleEdit = (story) => {
    setEditingStory(story);
    setTitle(story.title);
    setContent(story.content);
  };

  const handleCancelEdit = () => {
    setEditingStory(null);
    setTitle('');
    setContent('');
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Stories Management</h2>
      
      {/* Add Story Form */}
      <form onSubmit={handleSubmit} className="fantasy-card mb-8">
        <div className="mb-4">
          <label className="fantasy-label">Title:</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="fantasy-input w-full"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="fantasy-label">Content:</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="fantasy-input w-full h-32"
          />
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="fantasy-button"
          >
            {editingStory ? 'Update Story' : 'Add Story'}
          </button>
          {editingStory && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="fantasy-button-secondary"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Stories List */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Existing Stories</h3>
        
        {stories.length === 0 ? (
          <p className="text-center" style={{ color: 'var(--fantasy-stone)' }}>No stories found</p>
        ) : (
          <ul className="space-y-3">
            {stories.map((story) => (
              <li key={story.id} className="p-4 flex justify-between items-center" style={{ background: 'var(--fantasy-parchment-dark)', borderRadius: '8px', border: '2px solid var(--fantasy-gold)' }}>
                <div>
                  <h4 className="font-medium" style={{ color: 'var(--fantasy-dark)' }}>{story.title}</h4>
                  <p className="text-sm mt-1" style={{ color: 'var(--fantasy-stone)' }}>
                    {new Date(story.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedStory(story)}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(story)}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(story.id)}
                    className="fantasy-button"
                    style={{ background: 'var(--fantasy-red)', padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Story Detail Modal */}
      {selectedStory && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="fantasy-card w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-fantasy-gold flex justify-between items-center">
              <h3 className="fantasy-card-title" style={{ marginBottom: 0, fontSize: '1.5rem' }}>{selectedStory.title}</h3>
              <button
                onClick={() => setSelectedStory(null)}
                className="fantasy-button-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-grow">
              <div className="fantasy-result">
                {selectedStory.content.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
            
            <div className="p-4 border-t border-fantasy-gold flex justify-end">
              <button
                onClick={() => setSelectedStory(null)}
                className="fantasy-button-secondary"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
