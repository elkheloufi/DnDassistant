import { useState, useEffect } from 'react';
import DB from '../services/db';

export default function NPCs() {
  const [npcs, setNpcs] = useState([]);
  const [name, setName] = useState('');
  const [race, setRace] = useState('');
  const [role, setRole] = useState('');
  const [description, setDescription] = useState('');
  const [selectedNpc, setSelectedNpc] = useState(null);
  const [editingNpc, setEditingNpc] = useState(null);

  useEffect(() => {
    loadNpcs();
  }, []);

  const loadNpcs = () => {
    const npcs = DB.getAll('npcs');
    setNpcs(npcs);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    if (editingNpc) {
      DB.update('npcs', editingNpc.id, { name, race, role, description });
      setEditingNpc(null);
    } else {
      DB.create('npcs', { name, race, role, description });
    }
    
    setName('');
    setRace('');
    setRole('');
    setDescription('');
    loadNpcs();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this NPC?')) {
      DB.delete('npcs', id);
      loadNpcs();
    }
  };

  const handleEdit = (npc) => {
    setEditingNpc(npc);
    setName(npc.name);
    setRace(npc.race);
    setRole(npc.role);
    setDescription(npc.description);
  };

  const handleCancelEdit = () => {
    setEditingNpc(null);
    setName('');
    setRace('');
    setRole('');
    setDescription('');
  };

  return (
    <div>
      <h2 className="fantasy-card-title">NPCs Management</h2>
      
      {/* Add NPC Form */}
      <form onSubmit={handleSubmit} className="fantasy-card mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="mb-4">
            <label className="fantasy-label">Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="fantasy-input w-full"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="fantasy-label">Race:</label>
            <input
              type="text"
              value={race}
              onChange={(e) => setRace(e.target.value)}
              className="fantasy-input w-full"
            />
          </div>
          
          <div className="mb-4">
            <label className="fantasy-label">Role:</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="fantasy-input w-full"
            />
          </div>
        </div>
        
        <div className="mb-4">
          <label className="fantasy-label">Description:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="fantasy-input w-full h-32"
          />
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="fantasy-button"
          >
            {editingNpc ? 'Update NPC' : 'Add NPC'}
          </button>
          {editingNpc && (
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

      {/* NPCs List */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Existing NPCs</h3>
        
        {npcs.length === 0 ? (
          <p className="text-center" style={{ color: 'var(--fantasy-stone)' }}>No NPCs found</p>
        ) : (
          <ul className="space-y-3">
            {npcs.map((npc) => (
              <li key={npc.id} className="p-4 flex justify-between items-center" style={{ background: 'var(--fantasy-parchment-dark)', borderRadius: '8px', border: '2px solid var(--fantasy-gold)' }}>
                <div>
                  <h4 className="font-medium" style={{ color: 'var(--fantasy-dark)' }}>{npc.name}</h4>
                  <p className="text-sm" style={{ color: 'var(--fantasy-stone)' }}>
                    {npc.race} - {npc.role}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedNpc(npc)}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(npc)}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(npc.id)}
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

      {/* NPC Detail Modal */}
      {selectedNpc && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="fantasy-card w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-fantasy-gold flex justify-between items-center">
              <h3 className="fantasy-card-title" style={{ marginBottom: 0, fontSize: '1.5rem' }}>{selectedNpc.name}</h3>
              <button
                onClick={() => setSelectedNpc(null)}
                className="fantasy-button-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-grow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="fantasy-label">Race</h4>
                  <p className="fantasy-result">{selectedNpc.race || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="fantasy-label">Role</h4>
                  <p className="fantasy-result">{selectedNpc.role || 'N/A'}</p>
                </div>
              </div>
              
              <div className="mb-4">
                <h4 className="fantasy-label">Description</h4>
                <div className="fantasy-result">
                  {selectedNpc.description.split('\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-fantasy-gold flex justify-end">
              <button
                onClick={() => setSelectedNpc(null)}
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
