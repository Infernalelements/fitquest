/* =============================================================================
 * FitQuest — service-worker.js
 * -----------------------------------------------------------------------------
 * Makes the app work OFFLINE once installed (gyms often have bad signal).
 *
 * Strategy: "network first, cache fallback".
 *   - Online:  always fetch the newest files (so your edits show up right
 *              away while testing) and refresh the cache copy.
 *   - Offline: serve the cached copy.
 *
 * This file must live in the project ROOT (next to index.html): a service
 * worker can only control pages in its own folder and below.
 *
 * When you add new files the app needs offline, add them to CORE_FILES.
 * Files not listed still get cached the first time they are loaded online.
 * Bump CACHE_VERSION to throw away old cached files.
 * ========================================================================== */
'use strict';

var CACHE_VERSION = 'fitquest-v1';

var CORE_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/config.js',
  './js/data/exercises.js',
  './js/core/utils.js',
  './js/core/storage.js',
  './js/core/progression.js',
  './js/core/questGenerator.js',
  './js/core/game.js',
  './js/ui/sound.js',
  './js/ui/celebrate.js',
  './js/ui/render.js',
  './js/app.js',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/apple-touch-icon.png',
];

/* Install: pre-cache the core files so the app opens offline right away. */
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(function (cache) { return cache.addAll(CORE_FILES); })
      .then(function () { return self.skipWaiting(); }) // activate the new version immediately
  );
});

/* Activate: delete caches from older versions. */
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys
          .filter(function (key) { return key !== CACHE_VERSION; })
          .map(function (key) { return caches.delete(key); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

/* Fetch: network first, fall back to cache when offline. */
self.addEventListener('fetch', function (event) {
  var request = event.request;

  // Only handle simple GET requests for our own files.
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(function (response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(CACHE_VERSION).then(function (cache) { cache.put(request, copy); });
        }
        return response;
      })
      .catch(function () {
        return caches.match(request, { ignoreSearch: true }).then(function (cached) {
          if (cached) return cached;
          // Unknown page while offline -> show the app shell.
          if (request.mode === 'navigate') return caches.match('./index.html');
          return Response.error(); // not cached and offline: a normal network error
        });
      })
  );
});
