import { useState, useEffect } from 'react';
import DB from '../services/db';

export default function Chapters() {
  const [chapters, setChapters] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [editingChapter, setEditingChapter] = useState(null);

  useEffect(() => {
    loadChapters();
  }, []);

  const loadChapters = () => {
    const chapters = DB.getAll('chapters');
    setChapters(chapters);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    if (editingChapter) {
      DB.update('chapters', editingChapter.id, { title, content });
      setEditingChapter(null);
    } else {
      DB.create('chapters', { title, content });
    }
    
    setTitle('');
    setContent('');
    loadChapters();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this chapter?')) {
      DB.delete('chapters', id);
      loadChapters();
    }
  };

  const handleEdit = (chapter) => {
    setEditingChapter(chapter);
    setTitle(chapter.title);
    setContent(chapter.content);
  };

  const handleCancelEdit = () => {
    setEditingChapter(null);
    setTitle('');
    setContent('');
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Chapters Management</h2>
      
      {/* Add Chapter Form */}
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
            {editingChapter ? 'Update Chapter' : 'Add Chapter'}
          </button>
          {editingChapter && (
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

      {/* Chapters List */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Existing Chapters</h3>
        
        {chapters.length === 0 ? (
          <p className="text-center" style={{ color: 'var(--fantasy-stone)' }}>No chapters found</p>
        ) : (
          <ul className="space-y-3">
            {chapters.map((chapter) => (
              <li key={chapter.id} className="p-4 flex justify-between items-center" style={{ background: 'var(--fantasy-parchment-dark)', borderRadius: '8px', border: '2px solid var(--fantasy-gold)' }}>
                <div>
                  <h4 className="font-medium" style={{ color: 'var(--fantasy-dark)' }}>{chapter.title}</h4>
                  <p className="text-sm mt-1" style={{ color: 'var(--fantasy-stone)' }}>
                    {new Date(chapter.createdAt).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedChapter(chapter)}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(chapter)}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(chapter.id)}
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

      {/* Chapter Detail Modal */}
      {selectedChapter && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="fantasy-card w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-fantasy-gold flex justify-between items-center">
              <h3 className="fantasy-card-title" style={{ marginBottom: 0, fontSize: '1.5rem' }}>{selectedChapter.title}</h3>
              <button
                onClick={() => setSelectedChapter(null)}
                className="fantasy-button-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-grow">
              <div className="fantasy-result">
                {selectedChapter.content.split('\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
            
            <div className="p-4 border-t border-fantasy-gold flex justify-end">
              <button
                onClick={() => setSelectedChapter(null)}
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
