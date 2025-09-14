import { useState } from 'react';
import Chapters from './Chapters';
import NPCs from './NPCs';
import Stories from './Stories';
import LootTables from './LootTables';
import Encounters from './Encounters';
import Maps from './Maps';
import DiceRoller from './DiceRoller';
import HealthManager from './HealthManager';
import PWAInstallPrompt from './PWAInstallPrompt';
import DB from '../services/db';
import '../fantasy-theme.css';

export default function App() {
  console.log("D&D Campaign Assistant is running!");
  const [currentSection, setCurrentSection] = useState('welcome');
  const [dbStatus, setDbStatus] = useState('Connected to campaign data');
  const [importData, setImportData] = useState('');

  const showSection = (section) => {
    setCurrentSection(section);
  };

  const handleExportData = () => {
    const data = DB.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dnd-campaign-backup.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDbStatus('Data exported successfully!');
  };

  const handleImportData = () => {
    if (!importData.trim()) {
      setDbStatus('Please paste JSON data to import');
      return;
    }

    if (window.confirm('This will replace all current data. Continue?')) {
      const success = DB.importData(importData);
      if (success) {
        setDbStatus('Data imported successfully! Page will reload...');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        setDbStatus('Error importing data. Check JSON format.');
      }
    }
  };

  const handleClearData = () => {
    if (window.confirm('This will delete ALL campaign data. Are you sure?')) {
      DB.clearAll();
      setDbStatus('All data cleared. Page will reload...');
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  return (
    <div className="fantasy-body">
      {/* Navigation Menu */}
      <nav className="fantasy-nav">
        <div className="fantasy-container">
          <div className="fantasy-nav-content">
          <div className="fantasy-nav-group">
            <button className="fantasy-nav-button">Campaign</button>
            <div className="fantasy-dropdown">
              <button onClick={() => showSection('chapters')} className="fantasy-dropdown-button">Chapters</button>
              <button onClick={() => showSection('npcs')} className="fantasy-dropdown-button">NPCs</button>
              <button onClick={() => showSection('stories')} className="fantasy-dropdown-button">Stories</button>
              <button onClick={() => showSection('loot_tables')} className="fantasy-dropdown-button">Loot Tables</button>
              <button onClick={() => showSection('encounters')} className="fantasy-dropdown-button">Encounters</button>
              <button onClick={() => showSection('maps')} className="fantasy-dropdown-button">Maps & Pictures</button>
            </div>
          </div>

          {/* Home Button */}
          <button 
            onClick={() => showSection('welcome')} 
            className="fantasy-nav-button"
            style={{ background: 'var(--fantasy-purple)', margin: '0 1rem' }}
          >
            🏠 Home
          </button>
          
          <div className="fantasy-nav-group">
            <button className="fantasy-nav-button">Tools</button>
            <div className="fantasy-dropdown">
              <button onClick={() => showSection('dice_roller')} className="fantasy-dropdown-button">Dice Roller</button>
              <button onClick={() => showSection('health_manager')} className="fantasy-dropdown-button">Health Manager</button>
            </div>
          </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="fantasy-container">
        <div className="fantasy-main">
          {currentSection === 'welcome' && (
            <div className="fantasy-welcome">
              <h1 className="fantasy-title">Tomb of Annihilation</h1>
              <p className="fantasy-subtitle">Campaign Assistant</p>
              <p>Use the menu above to navigate to different sections of your campaign.</p>
              
              {/* Data Management Section */}
              <div className="fantasy-card mt-8">
                <h3 className="fantasy-card-title">Data Management</h3>
                <p style={{ color: 'var(--fantasy-stone)', marginBottom: '1rem' }}>
                  Export your campaign data to use on other devices or backup your progress.
                </p>
                
                <div className="space-y-4">
                  <button
                    onClick={handleExportData}
                    className="fantasy-button w-full"
                    style={{ background: 'var(--fantasy-green)' }}
                  >
                    📥 Export All Data
                  </button>
                  
                  <div>
                    <label className="fantasy-label">Import Data (paste JSON):</label>
                    <textarea
                      value={importData}
                      onChange={(e) => setImportData(e.target.value)}
                      className="fantasy-input w-full h-24"
                      placeholder="Paste exported JSON data here..."
                    />
                    <button
                      onClick={handleImportData}
                      className="fantasy-button w-full mt-2"
                      style={{ background: 'var(--fantasy-blue)' }}
                    >
                      📤 Import Data
                    </button>
                  </div>
                  
                  <button
                    onClick={handleClearData}
                    className="fantasy-button w-full"
                    style={{ background: 'var(--fantasy-red)' }}
                  >
                    🗑️ Clear All Data
                  </button>
                </div>
              </div>
              
              <p className="fantasy-status">{dbStatus}</p>
            </div>
          )}

          {currentSection === 'chapters' && <Chapters />}
          {currentSection === 'npcs' && <NPCs />}
          {currentSection === 'stories' && <Stories />}
          {currentSection === 'loot_tables' && <LootTables />}
          {currentSection === 'encounters' && <Encounters />}
          {currentSection === 'maps' && <Maps />}
          {currentSection === 'dice_roller' && <DiceRoller />}
          {currentSection === 'health_manager' && <HealthManager />}
        </div>
      </div>
      
      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
}
