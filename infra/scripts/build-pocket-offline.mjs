// Standalone editions of the existing local journal and tap practice game.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";

const root = fileURLToPath(new URL("../../", import.meta.url));
const require = createRequire(import.meta.url);
const esbuild = require(require.resolve("esbuild", { paths: [process.cwd(), join(tmpdir(),"geulkkumi-build-tools")] }));
const dest = resolve(process.argv[2] || join(root, "../ddukkit-free-artifacts"));
const read = path => readFileSync(join(root, "static-apps", path), "utf8").replaceAll("\r\n","\n");
const offline = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data: blob:; font-src data:; base-uri \'none\'; form-action \'none\'">';
function pack(id, html, about) {
  if (/firebase|googleapis\.com|ytimg\.com|<iframe|<script[^>]+src=|navigator\.serviceWorker|location\.href|cdn\.jsdelivr/i.test(html)) throw Error(id+" contains online features");
  const folder = join(dest,id);
  mkdirSync(folder,{recursive:true});
  writeFileSync(join(folder,id+"-offline.html"),html);
  writeFileSync(join(folder,"README.txt"),"\ufeff"+about+"\n\n압축을 풀고 HTML 파일을 브라우저로 여세요. 앱은 연결 없이 실행됩니다. 파일을 이동하거나 브라우저 데이터를 지우면 기록이 사라질 수 있습니다. 웹판과 기록을 공유하지 않습니다.\n");
}

// Keep the practice build separate from the live game and never share a local path.
const game = read("gwangclick/offline.html")
  .replace(/<link [^>]+cdn\.jsdelivr[^>]+>/g,"")
  .replace(/<script>\s*\/\* 토스 미니앱[\s\S]*?<\/script>/,"")
  .replace("<head>","<head>"+offline)
  .replace("광클대전 (단일 파일)","광클대전 · 오프라인 연습")
  .replace("location.href.split('?')[0]","'https://ddukkit.com/gwangclick/'")
  .replace(/var AD=\{[\s\S]+?(?=var R=null;)/, "")
  .replace("adRewarded({onReward:applyDouble});","applyDouble();")
  .replaceAll("광고 보상","연습 보너스").replace("📺 광고 보고 기여","연습 보너스")
  .replaceAll("LIVE · 전국 동시","오프라인 연습").replaceAll("전국 동시","모의 대결")
  .replaceAll("전국 실시간","모의 대결").replaceAll("전국 흐름","모의 점수")
  .replaceAll("예상 전국","모의 순위").replaceAll("전국에서 광클 시작","연습 시작")
  .replaceAll("전국을 먹었다","연습에서 이겼다").replaceAll("LIVE","연습")
  .replace("⚡광클대전⚡ 나는","⚡광클대전 연습⚡ 나는");
pack("gwangclick",game,"광클대전 · 오프라인 연습판\n점수와 순위는 기기에서 만든 모의 기록입니다. 온라인 대전에 반영되지 않습니다.");

const localWeather = [
  "import { store } from './store.js';",
  "import { MOODS } from './data/moods.js';",
  "export const nationEnabled=()=>false, reportMood=()=>{}, fetchNation=()=>{}, isNationLive=()=>false;",
  "export function getNation(){",
  " const days=Object.values(store.load().days);",
  " return MOODS.map(m=>[m.id, Math.round(100*days.filter(d=>d.mood===m.id).length/(days.length||1))]).sort((a,b)=>b[1]-a[1]);",
  "}"
].join("\n");

function adapt(file, src) {
  if (file.endsWith("nation-remote.js")) return localWeather;
  if (file.endsWith("songs.js")) return src.replace(/const yt = .*;/, "const yt = () => '';");
  if (file.endsWith("share.js")) return src.replace(/오늘 전국 맑음 \$\{NATION_SUNNY\}%/g,"오늘의 날씨");
  if (file.endsWith("views.js")) return src
    .replace('<a class="pl-row"', '<div class="pl-row"')
    .replace(/href="[^"]*song.url[^"]*"[^>]+>/, ">")
    .replace("$"+"{playGo}</a>", "</div>")
    .replace("전국 기분 날씨","나의 기분 날씨")
    .replace(/지금 전국은<br>대체로 [^<]+/,"DDUK_WEATHER")
    .replace("DDUK_WEATHER","$"+"{nat[0][1] ? '가장 잦은 날씨는 '+WEATHER[top] : '첫 기분을 기록해 보세요'}")
    .replace("내 기분 한 톨이 전국 날씨를 만들어요","이 브라우저에 기록한 날 기준입니다")
    .replace(/\$\{live \? '실시간 전국[^}]+\}/,"다시 고르면 오늘 기록이 바뀌어요");
  if (!file.endsWith("app.js")) return src;
  return src
    .replace(/function ytEmbed[\s\S]+?(?=function renderResult)/,"")
    .replace(/function ytOpenLink[\s\S]+?(?=function renderMore)/,"")
    .replace(/import .*from '\.\/mymusic.js';/,"")
    .replace(/.*(?:result\.appendChild\(yt|myMusicEnabled\(|maybeIosHint\(\$).*\n/g,"")
    .replace(/function maybeIosHint[\s\S]*?\n\}/,"")
    .replace(/if \('serviceWorker' in navigator\)[\s\S]+?\n\}\);/,"")
    .replace("지금 전국은 대체로 $"+"{WEATHER[topMood] || '맑음'}","나의 기분 기록")
    .replace("$"+"{topKo} 기분이 가장 많아요","$"+"{nat[0][1] ? topKo+' 기분이 가장 많아요' : '첫 기분을 골라 보세요'}")
    .replace("내 한 톨이 모여 전국 기분 날씨가 돼요.","내 기록으로 기분 날씨를 살펴봐요.")
    .replace("전국 통계는 익명으로만 모아요.","웹판과 동기화하지 않아요.")
    .replace("'개인정보처리방침', '내 기분은 내 폰에 · 익명 집계', null, './privacy.html'","'오프라인판', '기록은 이 브라우저에만 저장합니다', () => toast('웹판과 기록을 공유하지 않아요')")
    .replace("구름이가 골라준 한 곡","구름이가 골라준 곡 · 제목만 표시")
    .replaceAll("구름이가 골라준 한 곡","구름이가 골라준 곡 · 제목만 표시")
    .replace("listenUrl = song.url || '';","listenUrl = '';")
    .replace(/const a = document.createElement\('a'\); a.className = 'song[^;]*;.*$/gm,"const a = document.createElement('span'); a.className = 'song';")
    .replace(/.*a\.setAttribute\('aria-label', .*유튜브 뮤직에서 듣기.*\n/, '')
    .replace(/<div class="song__play">.*?<\/div>/g,'')
    .replace(/  if \(listenUrl\) \{[\s\S]*?\n  \}/, '')
    .replaceAll('유튜브에서 듣기','추천 곡');
}
const result = await esbuild.build({
  entryPoints:[join(root,"static-apps/mood/js/app.js")],bundle:true,platform:"browser",
  minify:true,charset:"utf8",write:false,format:"iife",target:"es2022",
  plugins:[{name:"local-only",setup(build){
    build.onLoad({filter:/\.js$/},args=>({contents:adapt(args.path,readFileSync(args.path,"utf8").replaceAll("\r\n","\n")),loader:"js"}));
  }}],
});
const html = read("mood/index.html")
  .replace(/<head>[\s\S]*?<\/head>/,()=>'<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+offline+'<title>오늘 기분 · 오프라인</title><style>'+read('mood/css/styles.css')+'</style><script>'+read('mood/js/theme-init.js')+'</script></head>')
  .replace(/<script type="module"[^>]*><\/script>/,()=>'<script>'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>');
pack("mood",html,"오늘 기분 · 오프라인 기록장\n기분과 날짜별 기록으로 내 마음의 날씨를 확인하세요. 노래 제목과 가수만 추천하며 음악 파일이나 재생 기능은 포함되지 않습니다. 내보내기에서 기록을 별도로 저장할 수 있습니다.");
