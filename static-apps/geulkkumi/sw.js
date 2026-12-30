// 글꾸미 — 공유 문구는 브라우저에서만 처리하고 정적 앱 셸만 저장한다.
const PREFIX = 'geulkkumi-v';
const VERSION = 15;
const CACHE = PREFIX + VERSION;
const ASSETS = [
  "./index.html", "./privacy.html", "./manifest.webmanifest", "./icon.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./mascot.svg", "./og.svg", "./og.png",
  "./css/styles.css",
  "./js/main.js", "./js/ui.js", "./js/store.js", "./js/png.js", "./js/preview.js", "./js/ads.js",
  "./js/engine/unicode-fonts.js", "./js/engine/decorate.js", "./js/engine/hangul.js", "./js/engine/ascii-art.js", "./js/engine/kaomoji-gen.js", "./js/engine/channel.js", "./js/engine/targets.js", "./js/engine/daily.js",
  "./js/data/ramps.js", "./js/data/symbols.js", "./js/data/symbols-unicode.js", "./js/data/kaomoji.js", "./js/data/kaomoji-parts.js", "./js/data/templates.js", "./js/data/asciiart.js", "./js/data/memes.js", "./js/data/presets.js",
  "./js/views/fonts.js", "./js/views/photo.js", "./js/views/draw.js", "./js/views/library.js", "./js/views/saved.js",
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
  if (key === new URL('privacy.html', scope).href) {
    event.respondWith(currentNotice(key));
    return;
  }
  if (!shell.has(key)) return;
  event.respondWith(caches.match(key, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
});
