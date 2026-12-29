/**
 * Build with Node 20+ and an isolated esbuild install. No project dependency changes.
 * npm install --prefix "$env:TEMP/geulkkumi-build-tools" --no-save --no-package-lock --ignore-scripts esbuild@0.25.12
 * node infra/scripts/build-geulkkumi-offline.mjs [output-directory]
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const esbuild = require(require.resolve('esbuild', {
  paths: [join(tmpdir(), 'geulkkumi-build-tools'), process.cwd()],
}));
const root = fileURLToPath(new URL('../../', import.meta.url));
const app = join(root, 'static-apps', 'geulkkumi');
const out = process.argv[2] ? resolve(process.argv[2]) : resolve(root, '../ddukkit-free-artifacts/geulkkumi');
const filename = 'geulkkumi-offline.html';
const svg = async name => 'data:image/svg+xml;base64,' + (await readFile(join(app, name))).toString('base64');
const [icon, mascot, styles] = await Promise.all([
  svg('icon.svg'), svg('mascot.svg'), readFile(join(app, 'css/styles.css'), 'utf8'),
]);

// Fail loudly if the web entry points change. All transforms run in memory.
function replaceOnce(source, pattern, value) {
  const matches = [...source.matchAll(new RegExp(pattern.source, 'g'))];
  if (matches.length !== 1) throw Error(`Check offline adapter for ${pattern} (${matches.length} matches)`);
  return source.replace(pattern, () => value);
}

function saveText(text) {
  if (!text) return toast('먼저 내용을 만들어 주세요', 'warn');
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
  const link = el('a', { href: url, download: 'geulkkumi.txt' });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function offlineSource(name, source) {
  switch (name) {
    case 'main.js':
      // Preserve the source router and views, excluding the standalone app guard,
      // installation prompts, support links, advertising and service worker.
      source = replaceOnce(source, /function isStandalone\(\)[\s\S]*?(?=function boot\(\))/, '');
      source = replaceOnce(source, /setupBackGuard\(initial\);/, '');
      source = replaceOnce(source, /let deferred = null;[\s\S]*?\n}\s*boot\(\);\s*$/, '}\nboot();');
      return replaceOnce(source, /" · 글꾸미"/, '" · 글꾸미 오프라인"');
    case 'ui.js':
      // Offer plain-text export instead of sending a web link to another app.
      return replaceOnce(source, /const SHARE_URL =[\s\S]*?export async function share\(text\)[\s\S]*?\n}/,
        `export const share = ${saveText.toString()};`);
    case 'library.js':
      source = replaceOnce(source, /import { adSlot } from "\.\.\/ads\.js";/, '');
      source = replaceOnce(source, /const ad = adSlot\(\);\s*if \(ad\) wrap\.append\(ad\);/, '');
      break;
    case 'saved.js':
      source = replaceOnce(source, /"\.\/mascot\.svg"/, JSON.stringify(mascot));
      source = source.replaceAll('title: "공유", text: "🔗"', 'title: "TXT 저장", text: "⬇"');
      break;
  }
  return source.replaceAll('"🔗 공유"', '"TXT 저장"').replaceAll('"공유"', '"TXT 저장"');
}

const build = await esbuild.build({
  absWorkingDir: app,
  entryPoints: ['js/main.js'],
  bundle: true, format: 'iife', platform: 'browser', target: 'es2022',
  minify: true, charset: 'utf8', write: false, legalComments: 'none', metafile: true,
  plugins: [{
    name: 'geulkkumi-offline',
    setup(builder) {
      builder.onLoad({ filter: /[\\/](main|ui|library|saved|draw|photo)\.js$/ }, async ({ path }) => ({
        contents: offlineSource(basename(path), await readFile(path, 'utf8')),
        loader: 'js',
      }));
    },
  }],
});
if (build.outputFiles.length !== 1 || Object.keys(build.metafile.inputs).some(p => !p.startsWith('js/') || p === 'js/ads.js')) {
  throw Error('Unexpected module or output in offline bundle');
}
const js = build.outputFiles[0].text.replaceAll('\r\n', '\n');
const css = (await esbuild.transform(styles.replace(/\.ad-slot\s*\{[^}]+\}/g, ''), {
  loader: 'css', charset: 'utf8', minify: true, legalComments: 'none',
})).code;
if (/<\/script|serviceWorker|beforeinstallprompt|adsbygoogle|navigator\.share|\b(fetch|import|sendBeacon|WebSocket|XMLHttpRequest)\s*\(/i.test(js)
    || /<\/style|@import|url\(/i.test(css) || /https?:\/\//i.test(js + css)) {
  throw Error('Found an external resource, web integration or unsafe inline tag');
}
const hash = createHash('sha256').update(js).digest('base64');
const html = `<!doctype html>
<html lang="ko" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#ff7eb6">
  <title>글꾸미 오프라인</title>
  <link rel="icon" href="${icon}">
  <style>${css}</style>
</head>
<body>
  <div id="shell">
    <header id="topbar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">✦</span>
        <div class="brand-text"><strong>글꾸미</strong><small>뚝딱 · 무료 오프라인판</small></div>
      </div>
      <div class="top-actions">
        <button id="quick-btn" class="icon-btn" type="button" title="빠른 불러오기" aria-label="빠른 불러오기">⚡</button>
        <button id="theme-btn" class="icon-btn" type="button" title="테마 전환" aria-label="테마 전환">🌗</button>
      </div>
    </header>
    <main id="view" aria-live="polite"><noscript>이 파일을 최신 Chrome 또는 Edge에서 열어 주세요.</noscript></main>
    <footer id="appfoot">
      <span>이 기기에서만 변환해요. 사진과 그림은 탭을 떠나기 전에 저장해 주세요.</span>
      <span>보관함은 이 브라우저에 남아요. 중요한 결과는 TXT로 따로 보관하세요.</span>
    </footer>
    <nav id="tabbar" aria-label="주요 메뉴"></nav>
  </div>
  <div id="modal-root"></div>
  <div id="toast-root" aria-live="assertive"></div>
  <script>${js}</script>
</body>
</html>
`;

const readme = `글꾸미 오프라인판  |  뚝딱

압축을 풀고 ${filename} 파일을 최신 Chrome이나 Edge에서 여세요.
이 HTML 파일 하나만 있으면 인터넷 연결이나 설치 없이 무료로 사용할 수 있습니다.

1. 멋글씨에 문구를 입력하고 원하는 결과를 누르면 복사됩니다.
   눈 모양의 미리보기에서 닉네임 카드를 PNG로 저장할 수 있습니다.
2. 사진아트에서 사진을 고르거나 그리기에서 직접 그려 보세요.
   도트나 문자로 바꾼 다음 다른 탭을 열기 전에 TXT 또는 이미지로 저장하세요.
3. 꾸미기에서 하트, 별 등을 검색하세요. 별표를 누르면 보관함에 담깁니다.
4. 보관함에서 최근 복사한 글과 즐겨찾기를 TXT 파일로 내보낼 수 있습니다.
   복사가 막힐 때는 TXT 파일을 열고 필요한 문구를 직접 복사하세요.

사진과 문구는 기기에서 처리됩니다. 보관함과 테마는 브라우저의 로컬 저장소를
사용하므로 파일 위치를 바꾸거나 방문 데이터를 지우면 사라질 수 있습니다.
공용 PC에서는 사용 후 보관함의 최근 기록과 즐겨찾기를 확인하세요.
글꼴과 기기에 따라 일부 기호의 모양이나 줄바꿈이 달라질 수 있습니다.
`;
await mkdir(out, { recursive: true });
await writeFile(join(out, filename), html);
await writeFile(join(out, 'README.txt'), '\uFEFF' + readme.replaceAll('\n', '\r\n'));
console.log(`${join(out, filename)} (${Buffer.byteLength(html)} bytes, esbuild ${esbuild.version})`);
