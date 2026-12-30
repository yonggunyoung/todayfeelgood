// 광클대전 — 기본 플레이에 필요한 파일만 설치 시 내려받는다.
const PREFIX = 'gwangclick-v';
const VERSION = 36;
const CACHE = PREFIX + VERSION;
const ASSETS = [
  './index.html', './privacy.html', './offline.html', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png', './icon-512-rounded.png',
  './toss.js', './fb-config.js', './net.js', './gc-bots.js', './gc-round.js', './gc-util.js',
  './gc-cosmetics.js', './gc-proposals.js', './i18n.js', './geo.js', './topics.js',
  './gc-globe.js', './vendor/pretendard/pretendard.css',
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

// 지구본과 분할 폰트는 실제로 사용한 파일만 캐시한다.
const optionalAsset = /^vendor\/(?:globe\.gl\.min\.js|world-110m\.geo\.json|pretendard\/woff2-dynamic-subset\/PretendardVariable\.subset\.\d+\.woff2)$/;

async function loadOptional(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.status === 200 && !response.redirected && !/text\/html/i.test(response.headers.get('content-type'))) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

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
  if (shell.has(key)) {
    event.respondWith(caches.match(key, { cacheName: CACHE }).then((hit) => hit || fetch(request)));
  } else if (optionalAsset.test(request.url.slice(scope.length))) {
    event.respondWith(loadOptional(request));
  }
});
