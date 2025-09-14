import { useState, useEffect } from 'react';
import DB from '../services/db';

export default function Maps() {
  const [maps, setMaps] = useState([]);
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedMap, setSelectedMap] = useState(null);
  const [editingMap, setEditingMap] = useState(null);

  useEffect(() => {
    loadMaps();
    scanToolsMapsDirectory();
  }, []);

  const loadMaps = () => {
    const maps = DB.getAll('maps');
    setMaps(maps);
  };

  const scanToolsMapsDirectory = async () => {
    try {
      // Check if we're running in Electron with file system access
      if (window.electronAPI && window.electronAPI.isElectron) {
        console.log('Scanning tools/maps directory for D&D maps...');
        
        const files = await window.electronAPI.readDir('tools/maps');
        
        if (files.length === 0) {
          alert('No image files found in tools/maps directory.');
          return;
        }
        
        // Import each file
        for (const fileName of files) {
          await importMapFromTools(`tools/maps/${fileName}`, fileName);
        }
        
        alert(`Successfully imported ${files.length} maps from tools/maps directory.`);
        
      } else {
        // Web version - show instructions
        alert(
          'This feature requires the desktop version of the application.\n\n' +
          'Please download the desktop version to automatically import maps from the tools/maps directory.'
        );
      }
    } catch (error) {
      console.error('Error scanning tools/maps directory:', error);
      alert('Error scanning directory: ' + error.message);
    }
  };

  const importMapFromTools = async (filePath, fileName) => {
    try {
      if (window.electronAPI && window.electronAPI.isElectron) {
        // Read file using Electron API
        const fileData = await window.electronAPI.readFile(filePath);
        const fileExtension = await window.electronAPI.getFileExtension(fileName);
        
        const dataUrl = `data:image/${fileExtension};base64,${fileData}`;
        
        const newMap = {
          name: fileName.replace(/\.[^/.]+$/, ""),
          description: `Imported from ${filePath}`,
          filename: fileName,
          dataUrl: dataUrl,
          source: 'tools/maps'
        };
        
        // Check if map already exists to avoid duplicates
        const existingMaps = DB.getAll('maps');
        const exists = existingMaps.some(map => map.filename === fileName && map.source === 'tools/maps');
        
        if (!exists) {
          DB.create('maps', newMap);
        }
        
      } else {
        // Fallback for web version
        const simulatedDataUrl = `data:image/png;base64,simulated-data-for-${fileName}`;
        
        const newMap = {
          name: fileName.replace(/\.[^/.]+$/, ""),
          description: `Imported from tools/maps/${fileName}`,
          filename: fileName,
          dataUrl: simulatedDataUrl,
          source: 'tools/maps'
        };
        
        DB.create('maps', newMap);
      }
      
      loadMaps();
      
    } catch (error) {
      console.error('Error importing map from tools/maps:', error);
      throw error;
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (editingMap) {
      // Update existing map - only description can be updated
      DB.update('maps', editingMap.id, { description });
      setEditingMap(null);
      setDescription('');
      setSelectedFile(null);
      loadMaps();
    } else {
      // Create new map - requires file upload
      if (!selectedFile) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        const newMap = {
          name: selectedFile.name.replace(/\.[^/.]+$/, ""),
          description,
          filename: selectedFile.name,
          dataUrl
        };
        
        DB.create('maps', newMap);
        setDescription('');
        setSelectedFile(null);
        loadMaps();
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this map?')) {
      DB.delete('maps', id);
      loadMaps();
    }
  };

  const handleEdit = (map) => {
    setEditingMap(map);
    setDescription(map.description);
    setSelectedFile(null); // Don't pre-select file for editing
  };

  const handleCancelEdit = () => {
    setEditingMap(null);
    setDescription('');
    setSelectedFile(null);
  };

  return (
    <div>
      <h2 className="fantasy-card-title">Maps & Pictures Management</h2>
      
      {/* Tools/Maps Integration Section */}
      <div className="fantasy-card mb-8">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Tools/Maps Directory Integration</h3>
        <p style={{ color: 'var(--fantasy-stone)', marginBottom: '1rem' }}>
          Place your D&D map images in the <strong>tools/maps</strong> directory to automatically import them.
        </p>
        <button
          onClick={scanToolsMapsDirectory}
          className="fantasy-button"
          style={{ background: 'var(--fantasy-green)' }}
        >
          Scan Tools/Maps Directory
        </button>
      </div>

      {/* Add Map Form */}
      <form onSubmit={handleSubmit} className="fantasy-card mb-8">
        <div className="mb-4">
          <label className="fantasy-label">Description:</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="fantasy-input w-full h-32"
          />
        </div>
        
        <div className="mb-4">
          <label className="fantasy-label">Select Image File:</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="fantasy-input w-full"
          />
        </div>
        
        <div className="flex gap-2">
          <button
            type="submit"
            className="fantasy-button"
            disabled={editingMap ? false : !selectedFile}
          >
            {editingMap ? 'Update Map' : 'Add Map'}
          </button>
          {editingMap && (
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

      {/* Maps List */}
      <div className="fantasy-card">
        <h3 className="fantasy-card-title" style={{ fontSize: '1.5rem' }}>Existing Maps</h3>
        
        {maps.length === 0 ? (
          <p className="text-center" style={{ color: 'var(--fantasy-stone)' }}>No maps found</p>
        ) : (
          <ul className="space-y-3">
            {maps.map((map) => (
              <li key={map.id} className="p-4 flex justify-between items-center" style={{ background: 'var(--fantasy-parchment-dark)', borderRadius: '8px', border: '2px solid var(--fantasy-gold)' }}>
                <div>
                  <h4 className="font-medium" style={{ color: 'var(--fantasy-dark)' }}>{map.name}</h4>
                  <p className="text-sm mt-1" style={{ color: 'var(--fantasy-stone)' }}>{map.description}</p>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedMap(map)}
                    className="fantasy-button"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEdit(map)}
                    className="fantasy-button-secondary"
                    style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(map.id)}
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

      {/* Map Detail Modal */}
      {selectedMap && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="fantasy-card w-full max-w-4xl max-h-[90vh] flex flex-col">
            <div className="p-4 border-b border-fantasy-gold flex justify-between items-center">
              <h3 className="fantasy-card-title" style={{ marginBottom: 0, fontSize: '1.5rem' }}>{selectedMap.name}</h3>
              <button
                onClick={() => setSelectedMap(null)}
                className="fantasy-button-secondary"
                style={{ padding: '0.5rem 1rem' }}
              >
                ✕
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto flex-grow">
              <img 
                src={selectedMap.dataUrl} 
                alt={selectedMap.name}
                className="max-w-full h-auto mx-auto rounded-lg"
                style={{ border: '2px solid var(--fantasy-gold)' }}
              />
              {selectedMap.description && (
                <div className="mt-4">
                  <h4 className="fantasy-label">Description</h4>
                  <p className="fantasy-result">{selectedMap.description}</p>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-fantasy-gold flex justify-end">
              <button
                onClick={() => setSelectedMap(null)}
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
