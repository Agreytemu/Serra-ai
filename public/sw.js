/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Serial asset caching index for PWA installability fallback
const CACHE_NAME = "serra-cognitive-cache-v1";
const OFFLINE_URL = "/index.html";

const ASSETS_TO_CACHE = [
  "/",
  "/index.html",
  "/src/main.tsx",
  "/src/index.css",
  "/public/manifest.json",
  "/favicon.ico"
];

// Perform install events and cache basic static layout index files
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate handler with old cache eviction
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((allKeys) => {
      return Promise.all(
        allKeys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch events: Network First falling back to offline states
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match(OFFLINE_URL) || Response.error();
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        // Cache visual images and styling scripts dynamically
        if (event.request.url.includes("/assets/")) {
          return caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, networkResponse.clone());
            return networkResponse;
          });
        }
        return networkResponse;
      });
    })
  );
});

// Setup simple client push notification receivers
self.addEventListener("push", (event) => {
  const dataPayload = event.data ? event.data.text() : "Serra Daily Quotas Restored.";
  const options = {
    body: dataPayload,
    icon: "/favicon.ico",
    badge: "/favicon.ico",
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: "1"
    }
  };

  event.waitUntil(
    self.registration.showNotification("Serra AI Co-Pilot", options)
  );
});
