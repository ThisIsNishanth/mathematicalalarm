const CACHE_NAME = 'smart-alarm-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/app.js',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }
        
        return fetch(event.request).then(
          response => {
            // Check if valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }
            
            // Clone the response
            const responseToCache = response.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });
            
            return response;
          }
        );
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Handle notifications
self.addEventListener('notificationclick', event => {
  const notification = event.notification;
  const action = event.action;
  
  event.notification.close();
  
  if (action === 'solve') {
    // Open the app to solve puzzle
    event.waitUntil(
      clients.openWindow('/')
    );
  } else if (action === 'snooze') {
    // Snooze for 5 minutes
    const alarmData = notification.data;
    setTimeout(() => {
      self.registration.showNotification('⏰ ' + (alarmData.label || 'Alarm'), {
        body: 'Snooze ended. Tap to solve puzzle.',
        icon: '/icon-192.png',
        badge: '/icon-192.png',
        vibrate: [500, 200, 500, 200, 500],
        tag: 'alarm-snooze-' + alarmData.alarmId,
        requireInteraction: true,
        actions: [
          { action: 'solve', title: 'Turn Off' }
        ],
        data: alarmData
      });
    }, 5 * 60 * 1000); // 5 minutes
  } else {
    // Default action - open app
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Handle notification action events
self.addEventListener('notificationclose', event => {
  // Notification was dismissed without action
  console.log('Notification closed without action');
});

// Handle alarm triggers
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'ALARM_TRIGGER') {
    // Show notification
    self.registration.showNotification('⏰ ' + (event.data.label || 'Alarm'), {
      body: event.data.label || 'Time to wake up!',
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      vibrate: [200, 100, 200],
      tag: 'alarm-' + event.data.id,
      requireInteraction: true
    });
  }
});
