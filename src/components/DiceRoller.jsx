import { useState } from 'react';

export default function DiceRoller() {
  const [diceCount, setDiceCount] = useState(1);
  const [diceSides, setDiceSides] = useState(20);
  const [result, setResult] = useState('');
  const [mixedDice, setMixedDice] = useState([]);
  const [mixedResult, setMixedResult] = useState('');
  
  const rollDice = () => {
    const rolls = [];
    let total = 0;
    
    for (let i = 0; i < diceCount; i++) {
      const roll = Math.floor(Math.random() * diceSides) + 1;
      rolls.push(roll);
      total += roll;
    }
    
    let resultText = `Rolled ${diceCount}d${diceSides}: ${rolls.join(' + ')}`;
    if (diceCount > 1) {
      resultText += ` = ${total}`;
    }
    
    setResult(resultText);
  };

  const quickRoll = (dieType) => {
    const sides = parseInt(dieType.substring(1));
    const roll = Math.floor(Math.random() * sides) + 1;
    setResult(`Rolled ${dieType}: ${roll}`);
  };

  const addMixedDie = () => {
    if (diceCount > 0 && diceSides > 0) {
      setMixedDice([...mixedDice, { count: diceCount, sides: diceSides }]);
    }
  };

  const removeMixedDie = (index) => {
    const newMixedDice = [...mixedDice];
    newMixedDice.splice(index, 1);
    setMixedDice(newMixedDice);
  };

  const rollMixedDice = () => {
    if (mixedDice.length === 0) return;
    
    const allRolls = [];
    let total = 0;
    let description = '';
    
    mixedDice.forEach((die, index) => {
      const dieRolls = [];
      let dieTotal = 0;
      
      for (let i = 0; i < die.count; i++) {
        const roll = Math.floor(Math.random() * die.sides) + 1;
        dieRolls.push(roll);
        dieTotal += roll;
        total += roll;
      }
      
      const dieDescription = `${die.count}d${die.sides}: ${dieRolls.join(' + ')}`;
      if (die.count > 1) {
        description += `${dieDescription} = ${dieTotal}`;
      } else {
        description += dieDescription;
      }
      
      if (index < mixedDice.length - 1) {
        description += ' + ';
      }
    });
    
    if (mixedDice.length > 1) {
      description += ` = ${total}`;
    }
    
    setMixedResult(`Mixed Roll: ${description}`);
  };

  const clearMixedDice = () => {
    setMixedDice([]);
    setMixedResult('');
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Dice Roller</h2>
      
      <div className="fantasy-card">
        <div style={{ display: 'flex', alignItems: 'end', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div>
            <label className="fantasy-label">Number of dice:</label>
            <input
              type="number"
              min="1"
              max="20"
              value={diceCount}
              onChange={(e) => setDiceCount(parseInt(e.target.value) || 1)}
              className="fantasy-input"
              style={{ width: '80px' }}
            />
          </div>
          
          <div>
            <label className="fantasy-label">Sides:</label>
            <select
              value={diceSides}
              onChange={(e) => setDiceSides(parseInt(e.target.value))}
              className="fantasy-select"
            >
              <option value={4}>d4</option>
              <option value={6}>d6</option>
              <option value={8}>d8</option>
              <option value={10}>d10</option>
              <option value={12}>d12</option>
              <option value={20}>d20</option>
              <option value={100}>d100</option>
            </select>
          </div>
          
          <button
            onClick={rollDice}
            className="fantasy-button"
          >
            Roll!
          </button>
        </div>
        
        {result && (
          <div className="fantasy-result">
            <p>{result}</p>
          </div>
        )}
      </div>
      
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Quick Rolls</h3>
        <div className="fantasy-quick-roll-grid">
          {['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'].map((die) => (
            <button
              key={die}
              onClick={() => quickRoll(die)}
              className="fantasy-quick-roll-button"
            >
              {die}
            </button>
          ))}
        </div>
      </div>

      {/* Mixed Dice Section */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Mixed Dice Roller</h3>
        <div style={{ display: 'flex', alignItems: 'end', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <div>
            <label className="fantasy-label">Number:</label>
            <input
              type="number"
              min="1"
              max="20"
              value={diceCount}
              onChange={(e) => setDiceCount(parseInt(e.target.value) || 1)}
              className="fantasy-input"
              style={{ width: '80px' }}
            />
          </div>
          
          <div>
            <label className="fantasy-label">Die Type:</label>
            <select
              value={diceSides}
              onChange={(e) => setDiceSides(parseInt(e.target.value))}
              className="fantasy-select"
            >
              <option value={4}>d4</option>
              <option value={6}>d6</option>
              <option value={8}>d8</option>
              <option value={10}>d10</option>
              <option value={12}>d12</option>
              <option value={20}>d20</option>
              <option value={100}>d100</option>
            </select>
          </div>
          
          <button
            onClick={addMixedDie}
            className="fantasy-button-secondary"
          >
            Add Die
          </button>
        </div>

        {mixedDice.length > 0 && (
          <>
            <div style={{ marginBottom: '1rem' }}>
              <h4 style={{ fontFamily: "'Cinzel', serif", marginBottom: '0.5rem' }}>Dice to Roll:</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {mixedDice.map((die, index) => (
                  <div key={index} style={{ 
                    background: 'var(--fantasy-purple-light)', 
                    padding: '0.5rem', 
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <span style={{ fontFamily: "'MedievalSharp', cursive" }}>
                      {die.count}d{die.sides}
                    </span>
                    <button
                      onClick={() => removeMixedDie(index)}
                      style={{ 
                        background: 'var(--fantasy-red)', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '4px',
                        width: '20px',
                        height: '20px',
                        cursor: 'pointer',
                        fontSize: '12px'
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={rollMixedDice}
                className="fantasy-button"
              >
                Roll Mixed Dice
              </button>
              <button
                onClick={clearMixedDice}
                className="fantasy-button-secondary"
              >
                Clear
              </button>
            </div>
          </>
        )}

        {mixedResult && (
          <div className="fantasy-result" style={{ marginTop: '1rem' }}>
            <p>{mixedResult}</p>
          </div>
        )}
      </div>
    </div>
  );
}
