const CACHE_NAME = 'dnd-campaign-assistant-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/src/main.jsx',
  '/src/App.jsx',
  '/src/components/App.jsx',
  '/src/components/Chapters.jsx',
  '/src/components/NPCs.jsx',
  '/src/components/Stories.jsx',
  '/src/components/LootTables.jsx',
  '/src/components/Encounters.jsx',
  '/src/components/Maps.jsx',
  '/src/components/DiceRoller.jsx',
  '/src/components/HealthManager.jsx',
  '/src/services/db.js',
  '/src/fantasy-theme.css',
  '/src/index.css',
  '/src/App.css',
  '/vite.svg'
];

// Install event - cache the app shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache if available
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version or fetch from network
        return response || fetch(event.request);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
