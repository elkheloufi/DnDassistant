import { useState, useEffect } from 'react';
import DB from '../services/db';

export default function LootTables() {
  const [lootTables, setLootTables] = useState([]);
  const [name, setName] = useState('');
  const [items, setItems] = useState('');
  const [selectedLoot, setSelectedLoot] = useState(null);
  const [editingLoot, setEditingLoot] = useState(null);

  useEffect(() => {
    loadLootTables();
  }, []);

  const loadLootTables = () => {
    const lootTables = DB.getAll('loot_tables');
    setLootTables(lootTables);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    if (editingLoot) {
      DB.update('loot_tables', editingLoot.id, { name, items });
      setEditingLoot(null);
    } else {
      DB.create('loot_tables', { name, items });
    }
    
    setName('');
    setItems('');
    loadLootTables();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this loot table?')) {
      DB.delete('loot_tables', id);
      loadLootTables();
    }
  };

  const handleEdit = (loot) => {
    setEditingLoot(loot);
    setName(loot.name);
    setItems(loot.items);
  };

  const handleCancelEdit = () => {
    setEditingLoot(null);
    setName('');
    setItems('');
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Loot Tables Management</h2>
      
      {/* Add Loot Table Form */}
      <form onSubmit={handleSubmit} className="fantasy-card mb-8">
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
          <label className="fantasy-label">Items (one per line):</label>
          <textarea
            value={items}
            onChange={(e) => setItems(e.target.value)}
            className="fantasy-input w-full h-32"
          />
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="fantasy-button"
          >
            {editingLoot ? 'Update Loot Table' : 'Add Loot Table'}
          </button>
          {editingLoot && (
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

      {/* Loot Tables List */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Existing Loot Tables</h3>
        
        {lootTables.length === 0 ? (
          <p className="text-center" style={{ color: 'var(--fantasy-stone)' }}>No loot tables found</p>
        ) : (
          <ul className="space-y-3">
            {lootTables.map((loot) => (
              <li key={loot.id} className="p-4 flex justify-between items-center" style={{ background: 'var(--fantasy-parchment-dark)', borderRadius: '8px', border: '2px solid var(--fantasy-gold)' }}>
                <div>
                  <h4 className="font-medium" style={{ color: 'var(--fantasy-dark)' }}>{loot.name}</h4>
                  <p className="text-sm mt-1" style={{ color: 'var(--fantasy-stone)' }}>
                    {loot.items.split('\n').length} items
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedLoot(loot)}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(loot)}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(loot.id)}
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

      {/* Loot Table Detail Modal */}
      {selectedLoot && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="fantasy-card w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-fantasy-gold flex justify-between items-center">
              <h3 className="fantasy-card-title" style={{ marginBottom: 0, fontSize: '1.5rem' }}>{selectedLoot.name}</h3>
              <button
                onClick={() => setSelectedLoot(null)}
                className="fantasy-button-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-grow">
              <ul className="list-disc pl-5" style={{ color: 'var(--fantasy-dark)' }}>
                {selectedLoot.items.split('\n').map((item, index) => (
                  <li key={index} className="mb-2">{item}</li>
                ))}
              </ul>
            </div>
            
            <div className="p-4 border-t border-fantasy-gold flex justify-end">
              <button
                onClick={() => setSelectedLoot(null)}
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
