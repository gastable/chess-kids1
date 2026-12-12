var CACHE='kids-chess-v1.0.0';var ASSETS=['./','./index.html','./css/app.css','./js/app.js','./vendor/chess.min.js','./manifest.json'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}))});
self.addEventListener('fetch',function(e){e.respondWith(caches.match(e.request).then(function(r){return r||fetch(e.request)}))});
