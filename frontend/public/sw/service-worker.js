const CACHE_NAME = 'authenticity-validator-v1';
const urlsToCache = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        
        return fetch(event.request).catch(() => {
          // If network request fails and it's an API call, queue it
          if (event.request.url.includes('/api/verify')) {
            return queueRequest(event.request);
          }
          
          // For other requests, return a generic offline page
          return caches.match('/offline.html');
        });
      })
  );
});

// Queue API requests when offline
async function queueRequest(request) {
  try {
    const requestData = {
      url: request.url,
      method: request.method,
      headers: [...request.headers.entries()],
      body: request.method !== 'GET' ? await request.text() : null,
      timestamp: Date.now()
    };
    
    // Store in IndexedDB for later processing
    const db = await openDB();
    const transaction = db.transaction(['queued_requests'], 'readwrite');
    const store = transaction.objectStore('queued_requests');
    await store.add(requestData);
    
    // Return a response indicating the request was queued
    return new Response(JSON.stringify({
      status: 'queued',
      message: 'Request queued for processing when online'
    }), {
      status: 202,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error queuing request:', error);
    return new Response(JSON.stringify({
      status: 'error',
      message: 'Failed to queue request'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Open IndexedDB
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('AuthenticityValidatorDB', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Create object stores
      if (!db.objectStoreNames.contains('queued_requests')) {
        const store = db.createObjectStore('queued_requests', { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
      
      if (!db.objectStoreNames.contains('verification_history')) {
        const store = db.createObjectStore('verification_history', { 
          keyPath: 'id', 
          autoIncrement: true 
        });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

// Process queued requests when back online
self.addEventListener('online', async () => {
  console.log('Back online - processing queued requests');
  
  try {
    const db = await openDB();
    const transaction = db.transaction(['queued_requests'], 'readwrite');
    const store = transaction.objectStore('queued_requests');
    const requests = await store.getAll();
    
    for (const requestData of requests) {
      try {
        const response = await fetch(requestData.url, {
          method: requestData.method,
          headers: new Headers(requestData.headers),
          body: requestData.body
        });
        
        if (response.ok) {
          // Request successful, remove from queue
          await store.delete(requestData.id);
          
          // Notify the client about successful processing
          self.clients.matchAll().then(clients => {
            clients.forEach(client => {
              client.postMessage({
                type: 'QUEUED_REQUEST_PROCESSED',
                data: { id: requestData.id, success: true }
              });
            });
          });
        }
      } catch (error) {
        console.error('Error processing queued request:', error);
      }
    }
  } catch (error) {
    console.error('Error processing queued requests:', error);
  }
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});