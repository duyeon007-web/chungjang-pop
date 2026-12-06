// 홈 화면에 추가한 앱이 인터넷이 약할 때도 열리게 해주는 도우미
// 앱 파일을 바꾸면 아래 버전 숫자를 하나 올려주세요 (예: v2 → v3)
const CACHE = 'chungjang-pop-v8';
const FILES = [
  './', './index.html', './css/style.css',
  './js/icons.js', './js/data.js', './js/logos.js', './js/app.js', './js/place.js',
  './js/screens/login.js', './js/screens/start.js', './js/screens/street.js', './js/screens/report.js',
  './js/screens/match.js', './js/screens/perf.js', './js/screens/promo.js', './js/screens/apply.js',
  './js/screens/mypop.js', './js/screens/myshop.js', './js/screens/lease.js', './js/screens/visit.js', './js/screens/stamp.js',
  './manifest.webmanifest', './assets/icon.svg', './assets/icon-180.png', './assets/icon-192.png', './assets/icon-512.png',
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});

// 인터넷 먼저 시도하고, 안 되면 저장해 둔 파일을 보여줘요 (항상 최신 화면 우선)
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return caches.match(e.request); })
  );
});
