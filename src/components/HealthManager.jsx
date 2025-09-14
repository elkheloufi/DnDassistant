import { useState } from 'react';

export default function HealthManager() {
  const [characters, setCharacters] = useState([]);
  const [name, setName] = useState('');
  const [maxHp, setMaxHp] = useState('');
  const [hpChanges, setHpChanges] = useState({});

  const addCharacter = () => {
    if (!name.trim() || !maxHp || maxHp <= 0) return;
    
    const newCharacter = {
      id: Date.now(),
      name,
      maxHp: parseInt(maxHp),
      currentHp: parseInt(maxHp)
    };
    
    setCharacters([...characters, newCharacter]);
    setName('');
    setMaxHp('');
  };

  const changeHp = (id, amount) => {
    setCharacters(characters.map(char => {
      if (char.id === id) {
        const newHp = Math.min(char.maxHp, Math.max(0, char.currentHp + amount));
        return { ...char, currentHp: newHp };
      }
      return char;
    }));
  };

  const removeCharacter = (id) => {
    setCharacters(characters.filter(char => char.id !== id));
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Health Manager</h2>
      
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Add Character</h3>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
          <div>
            <label className="fantasy-label">Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="fantasy-input"
            />
          </div>
          <div>
            <label className="fantasy-label">Max HP:</label>
            <input
              type="number"
              value={maxHp}
              onChange={(e) => setMaxHp(e.target.value)}
              className="fantasy-input"
              min="1"
              style={{ width: '100px' }}
            />
          </div>
          <button
            onClick={addCharacter}
            className="fantasy-button"
          >
            Add
          </button>
        </div>
      </div>
      
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Characters</h3>
        {characters.length === 0 ? (
          <p style={{ color: 'var(--fantasy-stone)', textAlign: 'center' }}>No characters added</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {characters.map((char) => (
              <li key={char.id} style={{ border: '2px solid var(--fantasy-gold)', borderRadius: '8px', padding: '1rem', marginBottom: '1rem', background: 'var(--fantasy-parchment)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h4 style={{ fontFamily: "'Cinzel', serif", fontWeight: 'bold', margin: 0 }}>{char.name}</h4>
                  <button
                    onClick={() => removeCharacter(char.id)}
                    style={{ color: 'var(--fantasy-red)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: "'MedievalSharp', cursive" }}
                  >
                    Remove
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                  <div style={{ width: '100%', background: 'var(--fantasy-stone)', borderRadius: '10px', height: '16px' }}>
                    <div
                      style={{ 
                        background: 'var(--fantasy-green)', 
                        height: '16px', 
                        borderRadius: '10px',
                        width: `${(char.currentHp / char.maxHp) * 100}%`,
                        transition: 'width 0.3s ease'
                      }}
                    />
                  </div>
                  <div style={{ whiteSpace: 'nowrap', fontFamily: "'MedievalSharp', cursive", fontWeight: 'bold' }}>
                    {char.currentHp} / {char.maxHp}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                  <input
                    type="number"
                    value={hpChanges[char.id] || ''}
                    onChange={(e) => setHpChanges({ ...hpChanges, [char.id]: e.target.value })}
                    className="fantasy-input"
                    placeholder="HP"
                    style={{ width: '80px' }}
                  />
                  <button
                    onClick={() => {
                      const amount = parseInt(hpChanges[char.id] || 0);
                      changeHp(char.id, amount);
                      setHpChanges({ ...hpChanges, [char.id]: '' });
                    }}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem' }}
                  >
                    Heal
                  </button>
                  <button
                    onClick={() => {
                      const amount = parseInt(hpChanges[char.id] || 0);
                      changeHp(char.id, -amount);
                      setHpChanges({ ...hpChanges, [char.id]: '' });
                    }}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem' }}
                  >
                    Damage
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
