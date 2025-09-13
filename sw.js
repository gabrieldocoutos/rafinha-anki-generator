const CACHE_NAME = 'anki-cloze-v1';
const STATIC_CACHE_URLS = [
  '/',
  '/index.html',
  '/script.js',
  '/manifest.json',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('🌸 Cacheando recursos...');
        return cache.addAll(STATIC_CACHE_URLS);
      })
      .then(() => {
        console.log('✨ Cache criado com sucesso!');
        return self.skipWaiting();
      })
      .catch((error) => {
        console.error('💔 Erro ao criar cache:', error);
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('🧹 Limpando cache antigo:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('💖 Service Worker ativado!');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  // Skip cross-origin requests
  if (!event.request.url.startsWith(self.location.origin) &&
      !event.request.url.includes('cdn.tailwindcss.com') &&
      !event.request.url.includes('fonts.googleapis.com')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          console.log('🎯 Servindo do cache:', event.request.url);
          return cachedResponse;
        }

        console.log('🌐 Buscando da rede:', event.request.url);
        return fetch(event.request)
          .then((response) => {
            // Check if we received a valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response as it can only be consumed once
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then((cache) => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(() => {
            // If both cache and network fail, return a basic offline page
            if (event.request.destination === 'document') {
              return new Response(`
                <html>
                  <head>
                    <title>Offline - Gerador de Cloze Anki</title>
                    <meta name="viewport" content="width=device-width, initial-scale=1">
                    <style>
                      body {
                        font-family: -apple-system, BlinkMacSystemFont, sans-serif;
                        text-align: center;
                        padding: 50px;
                        background: linear-gradient(135deg, #fdf2f8 0%, #faf5ff 50%, #ffe4e6 100%);
                        min-height: 100vh;
                        margin: 0;
                        display: flex;
                        flex-direction: column;
                        justify-content: center;
                        align-items: center;
                      }
                      .offline-content {
                        background: rgba(255, 255, 255, 0.8);
                        padding: 2rem;
                        border-radius: 1rem;
                        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
                      }
                      h1 { color: #ec4899; margin-bottom: 1rem; }
                      p { color: #6b7280; line-height: 1.6; }
                    </style>
                  </head>
                  <body>
                    <div class="offline-content">
                      <h1>🌸 Offline</h1>
                      <p>Você está offline! 💔</p>
                      <p>Verifique sua conexão e tente novamente.</p>
                      <p><strong>✨ Gerador de Cloze Anki ✨</strong></p>
                    </div>
                  </body>
                </html>
              `, {
                headers: { 'Content-Type': 'text/html' }
              });
            }
          });
      })
  );
});

// Handle background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('🔄 Background sync:', event.tag);
});

// Handle push notifications (for future features)
self.addEventListener('push', (event) => {
  if (event.data) {
    const options = {
      body: event.data.text(),
      icon: '/icon-192.png',
      badge: '/icon-72.png',
      vibrate: [100, 50, 100],
      data: {
        dateOfArrival: Date.now()
      }
    };

    event.waitUntil(
      self.registration.showNotification('✨ Gerador de Cloze Anki', options)
    );
  }
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  console.log('🔔 Notification click:', event);
  event.notification.close();

  event.waitUntil(
    clients.openWindow('/')
  );
});