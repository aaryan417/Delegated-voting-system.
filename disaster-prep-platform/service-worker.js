// Service Worker for Disaster Preparedness Platform
// Provides offline support and caching

const CACHE_NAME = 'disaster-prep-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/modules.html',
  '/alerts.html',
  '/drills.html',
  '/emergency.html',
  '/games.html',
  '/styles.css',
  '/script.js',
  '/data/modules.json',
  '/data/alerts.json',
  '/data/games.json',
  '/data/translations.json'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Caching files');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        
        // Clone the request
        const fetchRequest = event.request.clone();
        
        return fetch(fetchRequest).then((response) => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Clone the response
          const responseToCache = response.clone();
          
          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        }).catch(() => {
          // Return offline page if available
          return caches.match('/index.html');
        });
      })
  );
});

// Background sync for alerts
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-alerts') {
    event.waitUntil(syncAlerts());
  }
});

async function syncAlerts() {
  try {
    const response = await fetch('/data/alerts.json');
    const alerts = await response.json();
    
    // Send notification for new critical alerts
    const criticalAlerts = alerts.filter(alert => 
      alert.active && (alert.severity === 'critical' || alert.severity === 'high')
    );
    
    if (criticalAlerts.length > 0 && Notification.permission === 'granted') {
      criticalAlerts.forEach(alert => {
        self.registration.showNotification('Disaster Alert!', {
          body: `${alert.type.toUpperCase()}: ${alert.message}`,
          icon: '🚨',
          badge: '🚨',
          vibrate: [200, 100, 200],
          tag: alert.id,
          requireInteraction: true
        });
      });
    }
  } catch (error) {
    console.error('Error syncing alerts:', error);
  }
}

// Push notification handler
self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {};
  
  const options = {
    body: data.body || 'New disaster alert',
    icon: '🚨',
    badge: '🚨',
    vibrate: [200, 100, 200],
    data: data,
    requireInteraction: true
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'Disaster Alert', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow('/alerts.html')
  );
});
