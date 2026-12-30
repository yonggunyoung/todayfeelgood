// 냉비서 서비스워커 — 앱 셸 캐시 (오프라인에서도 냉장고 확인 가능) + 만료 임박 푸시 알림(FCM)
// ── 푸시(FCM): 백그라운드 메시지 수신 → 알림 표시. 스크립트 로드 실패해도 아래 캐시 SW는 정상 동작 ──
try {
  importScripts(
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js'
  );
  firebase.initializeApp({
    apiKey: 'AIzaSyB-y7AXH7xBScwycGywRztpRohxZ87-qDI',
    authDomain: 'icebi-308e0.firebaseapp.com',
    projectId: 'icebi-308e0',
    messagingSenderId: '63517169912',
    appId: '1:63517169912:web:c1ac9ec44c27c34f58c30d',
  });
  firebase.messaging().onBackgroundMessage((payload) => {
    const d = (payload && payload.data) || {};
    self.registration.showNotification(d.title || '냉비서', {
      body: d.body || '', icon: './icon.svg', badge: './icon.svg',
      tag: 'nb-expiry', renotify: true, data: { url: d.url || './' },
    });
  });
} catch (e) { /* 푸시 스크립트 로드 실패 — 캐시 기능엔 영향 없음 */ }

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  }));
});

const PREFIX = 'naengbiseo-v';
const VERSION = 91;
const CACHE = PREFIX + VERSION;
const ASSETS = [
  './index.html', './arcade.html', './js/arcade.js', './css/styles.css', './manifest.webmanifest', './icon.svg',
  './icon-180.png', './icon-192.png', './icon-512.png',
  './js/main.js', './js/store.js', './js/engine.js', './js/units.js', './js/ai.js', './js/sync.js', './js/voice.js', './js/config.js', './js/analytics.js', './js/push.js',
  './js/points.js', './js/slime.js', './js/pixel.js', './js/games.js', './js/game-defense.js', './js/game-puzzle.js', './js/game-quiz.js', './js/game-gomoku.js', './js/toss.js',
  './js/data/ingredients.js', './js/data/recipes.js',
];
const scope = self.registration.scope;
const shell = new Set(ASSETS.map((path) => new URL(path, scope).href));

self.addEventListener('install', (event) => {
  // 버전이 바뀌면 이전 HTTP 캐시 대신 같은 배포본의 셸을 한꺼번에 받는다.
  const requests = [...shell].map((url) => new Request(url, { cache: 'reload', redirect: 'error' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  // 같은 출처의 다른 앱, 사용자 캐시, 동시에 설치 중인 새 버전은 그대로 둔다.
  event.waitUntil(caches.keys().then((names) => Promise.all(names.map((name) => {
    if (!name.startsWith(PREFIX)) return;
    const version = name.slice(PREFIX.length);
    if (/^\d+$/.test(version) && Number(version) < VERSION) return caches.delete(name);
  }))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope) || request.headers.has('range')) return;

  // 공유 문구 등 쿼리는 저장하지 않는다. 각 문서는 자기 경로에서만 열고 API는 통과시킨다.
  const url = new URL(request.url);
  if (request.mode === 'navigate') url.search = '';
  const key = url.href === scope ? new URL('index.html', scope).href : url.href;
  if (!shell.has(key)) return;
  event.respondWith(caches.match(key, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
});
