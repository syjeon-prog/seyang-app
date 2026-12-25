/* 세양 그룹웨어 앱 껍데기용 서비스 워커: 껍데기 화면(로고 · 안내)만 보관해 인터넷이 끊겨도 안내 화면이 뜨게 함.
   그룹웨어 자체는 보관하지 않음(항상 서버의 최신 화면). 껍데기 파일을 바꾸면 CACHE 이름의 숫자를 올림 */
var CACHE = 'seyang-app-v4';
var FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/favicon-48.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return; /* 그룹웨어(다른 주소)는 건드리지 않음 */
  e.respondWith(fetch(e.request).then(function (r) { if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); } return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('./index.html'); }); }));
});
