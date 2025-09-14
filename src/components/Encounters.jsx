import { useState, useEffect } from 'react';
import DB from '../services/db';

export default function Encounters() {
  const [encounters, setEncounters] = useState([]);
  const [name, setName] = useState('');
  const [enemies, setEnemies] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [description, setDescription] = useState('');
  const [selectedEncounter, setSelectedEncounter] = useState(null);
  const [editingEncounter, setEditingEncounter] = useState(null);

  useEffect(() => {
    loadEncounters();
  }, []);

  const loadEncounters = () => {
    const encounters = DB.getAll('encounters');
    
    // Sort encounters by Challenge Rating (CR) - lowest at top, highest at bottom
    const sortedEncounters = encounters.sort((a, b) => {
      // Extract CR from multiple fields using multiple regex patterns
      const extractCR = (encounter) => {
        // Check name, enemies, and description fields for CR
        const fields = [encounter.name, encounter.enemies, encounter.description];
        
        for (const field of fields) {
          if (!field) continue;
          
          // Try multiple patterns to capture CR values
          const patterns = [
            // Pattern for "(X)" format at end of name (e.g., "ALMIRAJ (CR 0)")
            /\(CR?\s*([\d\/\.]+)\)$/i,
            // Pattern for "CR X" format
            /CR\s*[:]?\s*([\d\/\.]+)/i,
            // Pattern for "Challenge Rating: X" format
            /Challenge\s*Rating\s*[:]?\s*([\d\/\.]+)/i,
            // Pattern for "Challenge X" format (without "Rating")
            /Challenge\s*([\d\/\.]+)/i
          ];
          
          for (const pattern of patterns) {
            const crMatch = field.match(pattern);
            if (crMatch) {
              const crString = crMatch[1].trim();
              
              // Handle fractional CR values like "1/4", "1/8"
              if (crString.includes('/')) {
                const [numerator, denominator] = crString.split('/').map(Number);
                // Handle division by zero
                return denominator !== 0 ? numerator / denominator : 0;
              }
              
              return parseFloat(crString) || 0;
            }
          }
        }
        
        return 0;
      };
      
      const crA = extractCR(a);
      const crB = extractCR(b);
      
      return crA - crB; // Sort ascending (lowest CR first)
    });
    
    setEncounters(sortedEncounters);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    if (editingEncounter) {
      DB.update('encounters', editingEncounter.id, { name, enemies, difficulty, description });
      setEditingEncounter(null);
    } else {
      DB.create('encounters', { name, enemies, difficulty, description });
    }
    
    setName('');
    setEnemies('');
    setDifficulty('');
    setDescription('');
    loadEncounters();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this encounter?')) {
      DB.delete('encounters', id);
      loadEncounters();
    }
  };

  const handleEdit = (encounter) => {
    setEditingEncounter(encounter);
    setName(encounter.name);
    setEnemies(encounter.enemies);
    setDifficulty(encounter.difficulty);
    setDescription(encounter.description);
  };

  const handleCancelEdit = () => {
    setEditingEncounter(null);
    setName('');
    setEnemies('');
    setDifficulty('');
    setDescription('');
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Encounters Management</h2>
      
      {/* Add Encounter Form */}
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
            <label className="fantasy-label">Enemies:</label>
            <input
              type="text"
              value={enemies}
              onChange={(e) => setEnemies(e.target.value)}
              className="fantasy-input w-full"
            />
          </div>
          
          <div className="mb-4">
            <label className="fantasy-label">Difficulty:</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="fantasy-select w-full"
            >
              <option value="">Select Difficulty</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
              <option value="Deadly">Deadly</option>
            </select>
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
            {editingEncounter ? 'Update Encounter' : 'Add Encounter'}
          </button>
          {editingEncounter && (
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

      {/* Encounters List */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Existing Encounters</h3>
        
        {encounters.length === 0 ? (
          <p className="text-center" style={{ color: 'var(--fantasy-stone)' }}>No encounters found</p>
        ) : (
          <ul className="space-y-3">
            {encounters.map((encounter) => (
              <li key={encounter.id} className="p-4 flex justify-between items-center" style={{ background: 'var(--fantasy-parchment-dark)', borderRadius: '8px', border: '2px solid var(--fantasy-gold)' }}>
                <div>
                  <h4 className="font-medium" style={{ color: 'var(--fantasy-dark)' }}>{encounter.name}</h4>
                  <p className="text-sm" style={{ color: 'var(--fantasy-stone)' }}>
                    {encounter.difficulty} - {encounter.enemies}
                  </p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedEncounter(encounter)}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(encounter)}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(encounter.id)}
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

      {/* Encounter Detail Modal */}
      {selectedEncounter && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="fantasy-card w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-fantasy-gold flex justify-between items-center">
              <h3 className="fantasy-card-title" style={{ marginBottom: 0, fontSize: '1.5rem' }}>{selectedEncounter.name}</h3>
              <button
                onClick={() => setSelectedEncounter(null)}
                className="fantasy-button-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-grow">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="fantasy-label">Enemies</h4>
                  <p className="fantasy-result">{selectedEncounter.enemies || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="fantasy-label">Difficulty</h4>
                  <p className="fantasy-result">{selectedEncounter.difficulty || 'N/A'}</p>
                </div>
              </div>
              
              <div className="mb-4">
                <h4 className="fantasy-label">Description</h4>
                <div className="fantasy-result">
                  {selectedEncounter.description.split('\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-4 border-t border-fantasy-gold flex justify-end">
              <button
                onClick={() => setSelectedEncounter(null)}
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
