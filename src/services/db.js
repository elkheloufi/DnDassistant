// Database service using localStorage
const DB = {
  // Generic get/set methods
  get: (key) => {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },
  
  set: (key, data) => {
    localStorage.setItem(key, JSON.stringify(data));
  },

  // Entity-specific methods
  getAll: (entity) => DB.get(entity),
  
  getById: (entity, id) => {
    const items = DB.getAll(entity);
    return items.find(item => item.id === id);
  },

  create: (entity, data) => {
    const items = DB.getAll(entity);
    const newItem = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    items.push(newItem);
    DB.set(entity, items);
    return newItem;
  },

  update: (entity, id, data) => {
    const items = DB.getAll(entity);
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...data };
      DB.set(entity, items);
      return items[index];
    }
    return null;
  },

  delete: (entity, id) => {
    const items = DB.getAll(entity);
    const filtered = items.filter(item => item.id !== id);
    DB.set(entity, filtered);
    return true;
  },

  // Initialize database structure
  init: () => {
    const entities = ['chapters', 'npcs', 'stories', 'loot_tables', 'encounters', 'maps'];
    entities.forEach(entity => {
      if (!localStorage.getItem(entity)) {
        localStorage.setItem(entity, JSON.stringify([]));
      }
    });
  },

  // Export all data as JSON
  exportData: () => {
    const entities = ['chapters', 'npcs', 'stories', 'loot_tables', 'encounters', 'maps'];
    const data = {};
    
    entities.forEach(entity => {
      data[entity] = DB.getAll(entity);
    });
    
    return JSON.stringify(data, null, 2);
  },

  // Import data from JSON
  importData: (jsonData) => {
    try {
      const data = JSON.parse(jsonData);
      const entities = ['chapters', 'npcs', 'stories', 'loot_tables', 'encounters', 'maps'];
      
      entities.forEach(entity => {
        if (data[entity] && Array.isArray(data[entity])) {
          DB.set(entity, data[entity]);
        }
      });
      
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  },

  // Clear all data
  clearAll: () => {
    const entities = ['chapters', 'npcs', 'stories', 'loot_tables', 'encounters', 'maps'];
    entities.forEach(entity => {
      localStorage.removeItem(entity);
    });
  }
};

// Initialize database on first load
DB.init();

export default DB;
