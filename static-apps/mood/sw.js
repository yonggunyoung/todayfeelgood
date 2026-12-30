// 오늘 기분 — 정적 앱 셸. 파일이 바뀌면 VERSION을 올린다.
const PREFIX = 'oneulgibun-v';
const VERSION = 26;
const CACHE = PREFIX + VERSION;
const ASSETS = [
  './index.html', './privacy.html', './admin.html',
  './css/styles.css',
  './js/theme-init.js',
  './js/app.js?v=3104d6b', './js/store.js', './js/recommend.js', './js/mascot.js', './js/share.js', './js/views.js', './js/quiz.js', './js/catalog.js', './js/a11y.js', './js/admin.js',
  './js/nation-remote.js', './js/firebase-config.js', './js/mymusic.js',
  './js/data/moods.js', './js/data/songs.js', './js/data/nation.js',
  './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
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

// 고지는 온라인에서 최신 문서부터 확인한다. 공유 주소나 계정 정보는 보내지 않는다.
async function currentNotice(key) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const response = await fetch(key, {
      cache: 'no-store', credentials: 'omit', redirect: 'error',
      referrerPolicy: 'no-referrer', signal: controller.signal,
    });
    if (response.ok && /text\/html/i.test(response.headers.get('content-type') || '')) return response;
    return (await caches.match(key, { cacheName: CACHE })) || response;
  } catch (error) {
    const copy = await caches.match(key, { cacheName: CACHE });
    if (copy) return copy;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(scope) || request.headers.has('range')) return;

  // 공유 문구 등 쿼리는 저장하지 않는다. 각 문서는 자기 경로에서만 열고 API는 통과시킨다.
  const url = new URL(request.url);
  if (request.mode === 'navigate') url.search = '';
  const key = url.href === scope ? new URL('index.html', scope).href : url.href;
  // 이전 HTML도 새 안내와 동일한 오프라인 진입 파일을 쓴다.
  if (key === new URL('js/app.js', scope).href) {
    const entry = new URL('js/app.js?v=3104d6b', scope).href;
    event.respondWith(caches.match(entry, { cacheName: CACHE }).then((hit) => hit || fetch(entry)));
    return;
  }
  if (key === new URL('privacy.html', scope).href) {
    event.respondWith(currentNotice(key));
    return;
  }
  if (!shell.has(key)) return;
  event.respondWith(caches.match(key, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
});
