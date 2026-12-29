// Build with Node 22 and esbuild 0.25.12. Use FRIDGE_ESBUILD to point at a
// separate build-tools install. No network access, copied web shell or env files.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const esbuild = createRequire(import.meta.url)(process.env.FRIDGE_ESBUILD || 'esbuild');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const app = join(root, 'static-apps/naengbiseo');
const dest = resolve(process.argv[2] || join(root, '../ddukkit-free-artifacts/fridge'));
const read = name => readFile(join(app, name), 'utf8');
const modules = new Set(['data/ingredients', 'data/recipes', 'units', 'engine', 'pixel', 'slime',
  'games', 'game-defense', 'game-puzzle', 'game-gomoku']);

// Only the selected local game mechanics are used. All changes occur in memory.
// Fail closed on upstream changes to the module structure or action markup.
function cut(s, from, to) {
  const a = s.indexOf(from), b = s.indexOf(to, a + 1);
  if (a < 0 || b < 0) throw Error('Offline build: source changed near ' + from);
  return s.slice(a, b);
}
function patch(s, before, after) {
  if (!s.includes(before)) throw Error('Offline build: pattern missing: ' + before);
  return s.replace(before, after);
}
async function loadLocal(id) {
  if (id === 'store') return 'export ' + daysLeft.toString();
  if (!modules.has(id)) throw Error('Not on the offline allowlist: ' + id);
  let s = (await read('js/' + id + '.js')).replace(/\r\n/g,'\n');
  if (id === 'data/ingredients') {
    // A custom item must never consume a similarly named ingredient.
    s = patch(s, cut(s, '  for (const [key, val] of byName)', '  return null;'), '');
  }
  if (id === 'games') {
    s = [
      "import { ING } from './data/ingredients.js';",
      cut(s, 'let ui = null', 'export const GAMES'),
      cut(s, 'let gameDiff =', 'export function openGames'),
      'export function finishGame(...args) { ui.finish(...args); }',
      'export function inStageAd(stage, label, resume) { if (stage?.isConnected) resume(); }',
      cut(s, 'const FRESH_POOL', 'const CHO =')
    ].join('\n');
    s = patch(s, 'fg = { pos:', 'cancelAnimationFrame(fg?.raf); fg = { pos:');
    s = patch(s, "'pointerdown', freshTap,", "'pointerdown', e => { if (!e.target.closest('.g-diffbar,.draft-overlay')) freshTap(); },");
  }
  if (id === 'game-defense') {
    s = patch(s, cut(s, 'function stageAd(', 'function offerRevive()'), [
      'function stageAd(label, resume) {',
      '  D.running = false; cancelAnimationFrame(D.raf); resume();',
      '  if (!D.draft && !D.running) { D.running = true; D.last = performance.now(); D.raf = requestAnimationFrame(loop); }',
      '}', ''
    ].join('\n'));
    s = patch(s, cut(s, '  // 큰 화면 게임은', '\n}\nlet defRO'), '');
    s = patch(s, "const DEF_SAVE_KEY = 'nb_def_save'", "const DEF_SAVE_KEY = 'ddukkit.fridge.defense.v1'");
    s = patch(s, 'if (!D || D.over || D.wave < 1)', 'if (!D || D.wave < 1) return; if (D.over)');
    s = patch(s, 'savedRun && !savedRun.over', 'savedRun && Number.isSafeInteger(savedRun.wave) && Object.hasOwn(DIFF,savedRun.diffKey) && !savedRun.over');
    s = patch(s, '잠깐의 응원이면 ', '이번 판에 한 번 ');
  }
  if (id === 'game-puzzle') {
    // Old animation and cascade callbacks belong to the board that created them.
    s = patch(s, 'let P = null;', '');
    s = patch(s, '  P = {', '  let P = {');
  }
  if (id === 'game-gomoku') {
    s = patch(s, 'setTimeout(aiMove, 360)', '{ const board = G; setTimeout(() => { if (board === G && G.canvas.isConnected) aiMove(); }, 360); }');
    s = s.replaceAll('AI는 보라 슬라임', '상대는 보라 슬라임');
  }
  return s.replaceAll('onclick="UI.', 'data-game="UI.').replaceAll('📺 ', '')
    .replaceAll('광고 한 번이면 ', '').replaceAll('광고 보고 ', '');
}

function daysLeft(date) {
  if (!date) return 999999;
  const now = new Date();
  return (Date.parse(date) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000;
}

const imports = [
  "import { ING, findIng, defaultLocation } from './data/ingredients.js';",
  "import { RECIPES } from './data/recipes.js';",
  "import { recommend, deductionPlan } from './engine.js';",
  "import { baseUnit, unitOptions, toBase, recipeNeedBase } from './units.js';",
  "import { daysLeft } from './store.js';",
  "import { fridgeSprite, mascotSprite } from './pixel.js';",
  "import { initGames, gameFresh, setGameDiff } from './games.js';",
  "import { gamePuzzle } from './game-puzzle.js';",
  "import { gameGomoku, gomokuUndo, gomokuHintAd } from './game-gomoku.js';",
  "import { gameDefense, defStart, defResume, defSpeed, defElem, defWallMode, defAdSkill, defPick, defDraftAd, defGiveUp, defRevive } from './game-defense.js';",
].join('\n');

function kitchen() {
  const $ = selector => document.querySelector(selector);
  const esc = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const int = n => Number.isSafeInteger(n) && n >= 0;
  const round = n => Math.round(n * 100) / 100;
  const nameOf = n => findIng(n)?.name || n.trim();
  const emoji = n => findIng(n)?.emoji || '🥣';
  const unitOf = n => baseUnit(findIng(n));
  const locations = {fridge:'냉장', freezer:'냉동', room:'실온'};
  const recipe = id => RECIPES.find(r => r.id === id);
  const key = 'ddukkit.fridge.offline.v1';
  const games = [
    ['defense', '냉장고 지키기', '🧊', '몰려오는 세균을 막고 냉장고를 강화하세요.', gameDefense],
    ['puzzle', '재료 매치', '🍎', '이웃한 두 칸을 바꿔 같은 재료를 셋 이상 모으세요.', gamePuzzle],
    ['fresh', '프레시 캐치', '🥬', '바늘이 초록 구간을 지날 때 잡기 버튼을 누르세요.', gameFresh],
    ['gomoku', '냉장고 오목', '⚫', '보라 슬라임보다 먼저 다섯 칸을 이으세요.', gameGomoku]
  ];
  let state = {format:key,pantry:[],shopping:[],favs:[],best:{}};
  let tab='pantry', mode='none', query='', place='', lastChange, noticeTimer, canSave=true;
  const app = $('#kitchen'), body = $('#view'), modal = $('#editor'), stage = $('#modal-root');
  function validate(data) {
    const validName = x => typeof x === 'string' && x.trim() && x.length <= 50;
    const validDate = x => x === '' || (typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().startsWith(x));
    if (data?.format !== key || !['pantry','shopping','favs'].every(k=>Array.isArray(data[k]) && data[k].length <= 3000)
        || !data.pantry.every(p=>validName(p.name) && Number.isFinite(p.qty) && p.qty>0 && p.qty<=1e9 && Object.hasOwn(locations,p.location) && validDate(p.expiresAt))
        || !data.shopping.every(i=>validName(i.name) && typeof i.done==='boolean' && Number.isFinite(i.qty) && i.qty>=0 && i.qty<=1e9)
        || !data.favs.every(id=>recipe(id)) || !data.best || typeof data.best!=='object') throw Error('bad backup');
    return {
      format:key,pantry:data.pantry.map(({name,qty,location,expiresAt})=>({name,qty,location,expiresAt})),
      shopping:data.shopping.map(({name,qty,done})=>({name,qty,done})), favs:[...new Set(data.favs)],
      best:Object.fromEntries(games.map(([id])=>[id,int(data.best[id]) ? data.best[id] : 0]))
    };
  }
  function storageWarning(){
    $('#warning').hidden = false;
    $('#warning').textContent = '자동 저장을 사용할 수 없어요. 닫기 전에 백업을 내려받으세요.';
  }
  try { const stored=localStorage.getItem(key); if (stored) state=validate(JSON.parse(stored)); }
  catch { canSave=false; storageWarning(); }
  function save(){
    if (!canSave) return;
    try { localStorage.setItem(key,JSON.stringify(state)); $('#warning').hidden=true; }
    catch { storageWarning(); }
  }
  function notice(text,undo=false){
    const box=$('#snack'); clearTimeout(noticeTimer); box.hidden=false;
    box.innerHTML=esc(text)+(undo?'<button data-act="undo">되돌리기</button>':'');
    noticeTimer=setTimeout(()=>box.hidden=true,6500);
  }
  function change(text,mutate){
    lastChange=structuredClone(state);
    mutate(); save(); render(); notice(text,true);
  }
  function go(next){
    tab=next; query=''; place=''; mode='none'; render();
    window.scrollTo(0,0);
  }
  const action=(act,text,i='',cls='')=>`<button type="button" data-act="${act}" data-id="${esc(i)}" class="nb-btn ${cls}">${text}</button>`;
  const title=(heading,detail)=>`<div class="nb-head"><h2>${heading}</h2><p>${detail}</p></div>`;
  const empty=text=>`<div class="nb-empty">${text}</div>`;
  const options=(list,selected)=>Object.entries(list).map(([k,l])=>`<option value="${esc(k)}" ${selected===k?'selected':''}>${esc(l)}</option>`).join('');
  function dateLabel(n){
    return n<0?`${-n}일 지남`:n===0?'오늘까지':n===1?'내일까지':n===999999?'기한 없음':`${n}일 남음`;
  }
  function render(){
    for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-pressed', b.dataset.tab===tab);
    $('#badge').textContent=state.shopping.filter(i=>!i.done).length || '';
    $('#storage').textContent=state.pantry.length+'건 보관 중';
    if (tab==='pantry'){
      const due=state.pantry.filter(p=>daysLeft(p.expiresAt)<=3).length;
      body.innerHTML=`<div class="nb-heading">${title('내 냉장고',due?`기한이 가까워졌거나 지난 재료가 ${due}건 있어요.`:'표시한 기한이 빠른 재료부터 보여드려요.')}
        ${action('new','＋ 재료 넣기','','primary')}</div>
        <div class="nb-filters"><input id="query" type="search" placeholder="재료 찾기" aria-label="재료 찾기" value="${esc(query)}"><select id="place" aria-label="보관 위치">${options({'':'모든 위치',...locations},place)}</select></div>
        <div id="rows"></div>`;
      $('#place').onchange=e=>{place=e.target.value;pantry();};
      $('#query').oninput=e=>{query=e.target.value;pantry();};pantry();
    }
    if (tab==='recipes'){
      body.innerHTML=title('오늘 뭐 먹지?',`한 사람 기준 ${RECIPES.length}가지 요리예요. 기한이 지난 재료는 보유량에서 빼고 양념은 따로 표시해요.`)+
        `<div class="nb-filters"><input id="query" type="search" placeholder="요리나 재료 찾기" aria-label="요리나 재료 찾기" value="${esc(query)}"><select id="mode" aria-label="추천 기준">${options({none:'추천순',ready:'지금 가능한 요리',frugal:'기한 임박 우선',fitness:'단백질 우선',banchan:'반찬 우선',fav:'즐겨찾기'},mode)}</select></div><div class="nb-grid" id="rows"></div>`;
      $('#mode').onchange=e=>{mode=e.target.value;recipes();};$('#query').oninput=e=>{query=e.target.value;recipes();};recipes();
    }
    if (tab==='shopping'){
      const done=state.shopping.filter(i=>i.done).length;
      body.innerHTML=title('장보기',`살 것 ${state.shopping.length-done}개 · 담은 것 ${done}개`)+
        `<form id="buy"><input id="item" maxlength="50" required list="known" placeholder="장볼 재료를 입력하세요" aria-label="장볼 재료"><button class="nb-btn primary">추가</button></form>
        ${state.shopping.map(({name,qty,done},i)=>`<div class="nb-row"><label class="nb-name"><input type="checkbox" ${done?'checked':''} data-check="${i}"><span class="${done?'nb-done':''}">${esc(name)} ${qty?qty+esc(unitOf(name)):''}</span></label>
          ${action('move','냉장고에 넣기',i)}${action('unshop','삭제',i,'quiet')}</div>`).join('') || empty('장볼 재료를 입력하거나 레시피에서 부족한 재료를 담아 보세요.')}
        ${done?action('clear','체크한 항목 지우기'):''}`;
      $('#buy').onsubmit=e=>{
        e.preventDefault(); const n=nameOf($('#item').value); if(!n)return;
        if(state.shopping.some(i=>i.name===n&&!i.done)){notice('이미 목록에 있어요.');return;}
        change('장보기 목록에 담았어요.',()=>addShop(n,0));$('#item').focus();
      };
      for(const c of body.querySelectorAll('[data-check]')) c.onchange=()=>{state.shopping[+c.dataset.check].done=c.checked;save();render();$('#snack').hidden=true;};
    }
    if(tab==='games')body.innerHTML=title('한 판 쉬어가기','게임 기록은 이 브라우저에만 남아요.')+
      `<div class="nb-grid">${games.map(([id,label,icon,desc],i)=>`<button class="nb-card" data-act="play" data-id="${i}"><span class="nb-em">${icon}</span><b>${label}</b><span>${desc}</span><strong>최고 ${state.best[id]||0}점　▶</strong></button>`).join('')}</div>`;
  }
  function pantry(){
    const filtered=state.pantry.map((p,i)=>({...p,i})).filter(p=>(!place||place===p.location)&&p.name.includes(query.trim()))
      .sort((a,b)=>daysLeft(a.expiresAt)-daysLeft(b.expiresAt));
    $('#rows').innerHTML=filtered.map(({name,i,qty,location,expiresAt})=>{
      const d=daysLeft(expiresAt);
      return `<div class="nb-row"><span class="nb-em">${emoji(name)}</span><div class="nb-name"><div><b>${esc(name)} · ${qty}${esc(unitOf(name))}</b><small>${locations[location]}　${expiresAt}</small></div></div><strong class="${d<=3?'nb-soon':''}">${dateLabel(d)}</strong>${action('edit','수정',i)}${action('remove','삭제',i,'quiet')}</div>`;
    }).join('') || empty(state.pantry.length?'검색 결과가 없어요.':'아직 냉장고가 비어 있어요. 계란과 밥을 넣고 간장계란밥을 찾아보세요.');
  }
  function edit(i,shopIndex){
    const stock=state.pantry[i], from=state.shopping[shopIndex], p=stock||from;
    const name=p?.name||'', ing=findIng(name);
    modal.innerHTML=`<form id="stock"><h2>${stock?'재료 수정':'재료 넣기'}</h2>
      <label>재료 이름<input id="food" list="known" value="${esc(name)}" maxlength="50" required placeholder="예) 계란"></label>
      <div class="nb-two"><label>수량<input id="qty" type="number" step=".01" min=".01" max="1000000" value="${p?.qty||1}" required></label><label>단위<select id="unit"></select></label></div>
      <label>보관 위치<select id="where">${options(locations,stock?.location||defaultLocation(ing))}</select></label>
      <label>포장에 표시된 기한 (선택)<input id="by" type="date" value="${stock?.expiresAt||''}" max="9999-12-31"></label>
      <div class="nb-actions">${action('cancel','취소')}<button type="submit" class="nb-btn primary">${stock?'변경 저장':'냉장고에 넣기'}</button></div></form>`;
    function units(){
      const meta=findIng($('#food').value), choices=unitOptions(meta).map(o=>o.u);
      $('#unit').innerHTML=options(Object.fromEntries((choices.length ? choices:[baseUnit(meta)]).map(x=>[x,x])));
      if(!stock)$('#where').value=defaultLocation(meta);
    }
    units();$('#food').oninput=units;
    $('#stock').onsubmit=e=>{
      e.preventDefault();
      const name=nameOf($('#food').value);
      if(!name){$('#food').focus();return;}
      const qty=toBase(findIng(name),$('#qty').value,$('#unit').value);
      if(!(qty>0)){ $('#qty').setCustomValidity('기본 단위로 환산한 수량이 너무 작아요.');$('#qty').reportValidity();return; }
      const row={name,qty,location:$('#where').value,expiresAt:$('#by').value};
      modal.close();
      change(stock?'변경한 내용을 저장했어요.':'냉장고에 넣었어요.',()=>{
        if(stock)state.pantry[i]=row;else state.pantry.push(row);
        if(from)state.shopping.splice(shopIndex,1);
        query=place='';
      });
    };
    $('#stock').oninput=()=>$('#qty').setCustomValidity('');
    modal.showModal();
  }
  const available=()=>({...state,pantry:state.pantry.filter(p=>daysLeft(p.expiresAt)>=0).sort((a,b)=>daysLeft(a.expiresAt)-daysLeft(b.expiresAt))});
  function needs(r,data){
    return r.ingredients.filter(g=>!g.st).map(g=>{
      const name=nameOf(g.n);
      const qty=recipeNeedBase(findIng(name),g.a,g.u);
      const have=round(data.pantry.reduce((sum,p)=>sum+(p.name===name?p.qty:0),0));
      return {name,qty,missing:round(Math.max(0,qty-have))};
    });
  }
  function recipes(){
    const data=available();
    const list=recommend(data,mode).map(({recipe:r,fav})=>({r,fav,short:needs(r,data).filter(n=>n.missing)}))
      .filter(({r,fav,short})=>(mode!=='ready'||!short.length)&&(mode!=='fav'||fav)&&[r.title,...r.ingredients.map(g=>g.n)].some(t=>t.includes(query.trim())))
      .sort((a,b)=>Number(!!a.short.length)-Number(!!b.short.length));
    $('#rows').innerHTML=list.map(({r,fav,short})=>`<button class="nb-card" data-act="detail" data-id="${r.id}"><span class="nb-em">${r.emoji}</span><b>${fav?'★ ':''}${esc(r.title)}</b><span>${r.time}분 · ${r.tags.map(esc).join(' · ')}</span><strong>${short.length?`부족한 재료 ${short.length}개`: '주재료 준비 완료'}</strong></button>`).join('')||empty('조건에 맞는 요리가 없어요.');
  }
  function detail(id){
    const r=recipe(id), list=needs(r,available()), short=list.filter(g=>g.missing), season=r.ingredients.filter(g=>g.st).map(g=>esc(g.n));
    modal.innerHTML=`<div class="nb-heading"><h2>${r.emoji} ${esc(r.title)}</h2>${action('fav',state.favs.includes(id)?'★ 저장됨':'☆ 즐겨찾기',id)}</div>
      <p>1인분 · ${r.time}분</p>
      ${list.map(g=>`<div class="nb-row"><b class="nb-name">${esc(g.name)} ${g.qty}${esc(unitOf(g.name))}</b><strong class="${g.missing?'nb-soon':''}">${g.missing?g.missing+esc(unitOf(g.name))+' 부족':'준비됨'}</strong></div>`).join('')}
      ${season.length?`<p>따로 준비할 양념 · ${season.join(', ')}</p>`:''}
      <ol>${r.steps.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>
      <p>${short.length?'부족한 수량만 장보기에 담아요.':'완료를 누르면 기한이 가까운 주재료부터 차감해요.'}</p>
      <div class="nb-actions">${action('cancel','닫기')}${short.length?action('need','부족분 담기',id,'primary'):action('cook','요리 완료',id,'primary')}</div>`;
    if(!modal.open)modal.showModal();
  }
  function addShop(name,qty){
    const existing=state.shopping.find(i=>i.name===name&&!i.done);
    if(existing)existing.qty=Math.max(existing.qty,qty);else state.shopping.push({name,qty,done:false});
  }
  function run(act,id) {
    switch(act){
      case 'new':edit();break;
      case 'edit':edit(+id);break;
      case 'move':edit(undefined,+id);break;
      case 'remove':change('재료를 지웠어요.',()=>state.pantry.splice(+id,1));break;
      case 'unshop':change('목록에서 지웠어요.',()=>state.shopping.splice(+id,1));break;
      case 'clear':change('체크한 항목을 지웠어요.',()=>state.shopping=state.shopping.filter(i=>!i.done));break;
      case 'detail':detail(id);break;
      case 'fav':
        state.favs=state.favs.includes(id)?state.favs.filter(k=>k!==id):[...state.favs,id];
        save();recipes();detail(id);break;
      case 'need':
        modal.close();change('부족한 재료를 장보기에 담았어요.',()=>{
          for(const g of needs(recipe(id),available()))if(g.missing)addShop(g.name,g.missing);
        });go('shopping');break;
      case 'cook':{
        const r=recipe(id), data=available();
        if(needs(r,data).some(n=>n.missing)){detail(id);return;}
        const plan=deductionPlan(r,data);
        modal.close();change('사용한 재료를 차감했어요.',()=>{
          for(const part of plan)part.item.qty=part.after;
          state.pantry=state.pantry.filter(p=>p.qty>0);
        });break;
      }
      case 'cancel':modal.close();break;
      case 'undo':
        if (lastChange) { state=lastChange;lastChange=null;save();render();notice('되돌렸어요.'); }
        break;
      case 'play':$('#snack').hidden=true;games[+id][4]();break;
      case 'backup':{
        const link=document.createElement('a');
        link.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
        link.download='냉비서-백업.json'; link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);break;
      }
      case 'restore':$('#file').click();break;
    }
  }
  $('#file').onchange=async e=>{
    const file=e.target.files[0];e.target.value=''; if(!file)return;
    try{
      if(file.size>3000000)throw Error('too large');
      const data=validate(JSON.parse(await file.text()));
      if(!confirm(`재고 ${data.pantry.length}건과 장보기 ${data.shopping.length}건이 있어요. 현재 데이터와 기록을 백업 내용으로 바꿀까요?`))return;
      canSave=true;change('백업을 불러왔어요.',()=>state=data);
    }catch{ notice('냉비서 오프라인판에서 저장한 JSON 백업인지 확인하세요.'); }
  };
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button)return;
    if(button.dataset.tab)go(button.dataset.tab);
    if(button.dataset.act)run(button.dataset.act,button.dataset.id);
  });
  function closeSheet(){
    stage.replaceChildren();app.inert=false;document.body.style.overflow='';render();
  }
  function openSheet(content){
    app.inert=true;document.body.style.overflow='hidden';
    const close=content.includes('id="gf-stage"')?'<button class="nb-btn" data-game="UI.closeSheet()">닫기</button>':'';
    stage.innerHTML=`<div class="overlay"><section class="sheet" role="dialog" aria-label="미니게임" aria-modal="true">${close}${content}</section></div>`;
    stage.querySelector('button')?.focus({preventScroll:true});
  }
  const controls={
    closeSheet, gomokuUndo,gomokuHintAd,defStart,defResume,defSpeed,defElem,defWallMode,defAdSkill,defPick,defDraftAd,defGiveUp,defRevive,
    gameFull(){ if(document.fullscreenElement)document.exitFullscreen(); else $('.gx').requestFullscreen?.().catch(()=>{}); },
    gameSetDiff(d,key){setGameDiff(d);({gameFresh,gamePuzzle,gameGomoku})[key]();}
  };
  stage.addEventListener('click',e=>{
    const attr=e.target.closest('[data-game]')?.dataset.game;
    if(!attr)return;
    const [,key,params]=attr.match(/^UI\.(\w+)\((['\w,]*)\)$/)||[];
    if(Object.hasOwn(controls,key))controls[key](...(params?params.split(',').map(x=>x.replaceAll("'","")):[]));
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.firstChild)closeSheet();});
  initGames({openSheet,closeSheet,finish(id,title,score,label,replay,{extra=''}={}){
    state.best[id]=Math.max(state.best[id]||0,score);save();
    const game=games.findIndex(g=>g[0]===id);
    openSheet(`<h2>${esc(title)}</h2><div class="nb-empty">${esc(label)} · 최고 ${state.best[id]}점<br>${esc(extra)}</div><div class="nb-actions"><button class="nb-btn" data-game="UI.closeSheet()">끝내기</button>${action('play','한 판 더',game,'primary')}</div>`);
  }});
  $('#known').innerHTML=ING.map(i=>`<option value="${esc(i.name)}"></option>`).join('');
  const ctx=$('#mark').getContext('2d');ctx.imageSmoothingEnabled=false;
  const fridge=fridgeSprite().base, mascot=mascotSprite().base;
  ctx.drawImage(fridge,8,2,fridge.width*4,fridge.height*4);
  ctx.drawImage(mascot,62,39,60,60);
  render();
}


const css = `
body{background:#f5f5ed;color:#17362e;font-family:"Malgun Gothic",system-ui,sans-serif}
#kitchen{margin:auto;width:min(96%,900px);padding:24px 12px 76px;letter-spacing:-.025em}
#kitchen header{display:flex;gap:20px;align-items:center;background:#104f43;border-radius:24px;color:white;padding:18px 28px}
#mark{image-rendering:pixelated;width:108px}
#kitchen h1{font-size:34px;line-height:1.3;letter-spacing:-.07em}
#kitchen header small{font-weight:700;font-size:12px;letter-spacing:.12em;color:#aeefb6}
#storage{display:block;margin-top:6px;font-size:14px;color:#d3f4e7}
.nb-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;align-items:center;margin-left:auto}
.nb-btn,#kitchen nav button{font-weight:700;padding:10px 14px;min-height:44px;background:#e5f4eb;color:#164839;border-radius:12px;font-size:14px}
#kitchen button:hover,#editor button:hover{filter:brightness(.94)}
.nb-btn.primary,#kitchen nav [aria-pressed="true"]{background:#137451;color:white}
#kitchen header .nb-btn{background:#26685a;color:white}
.nb-btn.quiet{background:#f5f5ed;color:#7f3930}
#kitchen nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:16px 0}
#kitchen nav button{font-size:16px;background:#e5e9df;white-space:nowrap;padding:9px 4px}
#view,#editor{background:#fff;padding:clamp(14px,4vw,32px);border:1px solid #dde6d9;border-radius:22px;color:#123c30}
.nb-heading,.nb-row,.nb-name{display:flex;align-items:center;gap:10px;justify-content:space-between}
.nb-heading{flex-wrap:wrap}
.nb-row{border-bottom:1px solid #e7eee9;padding:14px 0;flex-wrap:wrap}
.nb-row:last-of-type{border-bottom:0}
.nb-row strong,.nb-card strong{color:#157044;font-size:14px}
.nb-row .nb-soon,#warning{color:#a34419}
.nb-name{justify-content:flex-start;overflow-wrap:anywhere;flex:1 1 100px;font-weight:bold;min-width:0}
.nb-name small{display:block;font-size:13px;font-weight:500;margin-top:5px}
.nb-name input{width:21px;height:21px;accent-color:#137451}
.nb-done{color:#6c736c;text-decoration:line-through}
.nb-filters,#buy,.nb-two{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;margin:20px 0 10px}
.nb-two{grid-template-columns:1fr 1fr;margin:0}
#editor input,#editor select,#kitchen input,#kitchen select{min-width:0;max-width:100%;font-size:16px;color:#213c32;background:#f3f6f1}
.nb-empty{text-align:center;padding:40px 10px;background:#fafaf5;border-radius:14px;margin-top:16px;line-height:1.75}
#editor{margin:auto;width:min(95vw,475px);max-height:92dvh;overflow:auto}
#editor::backdrop{background:#092c2580}
#editor label{display:block;font-size:14px;margin-top:14px;font-weight:bold;min-width:0}
#editor input,#editor select{margin-top:6px}
#editor ol{padding-left:22px;margin:18px 0;line-height:1.7}
#editor .nb-actions,.sheet .nb-actions{margin-top:18px}
.nb-head p,#editor p,#warning,#kitchen footer{margin-top:8px;font-size:14px;line-height:1.6}
.nb-head p,#editor p,.nb-name small,#kitchen footer{color:#52675e}
#kitchen footer{text-align:center;padding-top:10px}
.nb-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:10px;margin-top:18px}
.nb-card{display:flex;flex-direction:column;gap:9px;border:1px solid #deeadf;padding:20px;border-radius:18px;text-align:left;background:#fafbf6}
.nb-card b{font-size:17px}
.nb-card span:not(.nb-em){font-size:14px;line-height:1.6}
.nb-card strong{margin-top:auto}
.nb-em{font-size:32px}
#snack{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#143f32;color:#fff;width:max-content;max-width:94%;border-radius:16px;padding:15px 22px;z-index:9;font-size:14px}
#snack button{color:#ffe976;font-weight:bold;padding:4px 8px;margin-left:8px}
#modal-root .overlay{align-items:center;touch-action:auto}
#modal-root .sheet{padding:20px;max-height:96dvh;border-radius:22px;animation:none}
#modal-root .sheet:has(.gx){padding:0;max-width:570px;background:#160b22}
#modal-root .gx{margin:0}
#modal-root .gx-x{width:40px;height:40px}
@media(max-width:560px){
 #kitchen{padding:10px 4px 58px}
 #kitchen header{padding:12px 16px;gap:12px;flex-wrap:wrap}
 #mark{width:72px}
 #kitchen h1{font-size:26px}
 #kitchen header .nb-actions{flex-direction:column;gap:4px}
 #kitchen header .nb-btn{font-size:12px;min-height:35px;padding:7px}
 #kitchen nav button,.nb-btn{font-size:13px;padding:8px}
 .nb-row{gap:6px}
 .nb-row .nb-em{display:none}
 .nb-row .nb-name{flex-basis:38%;font-size:14px}
 .nb-row strong{font-size:12px}
 .nb-filters select{max-width:128px!important}
 #modal-root .sheet:has(.gx){max-height:100dvh;border-radius:0}
}
`;
const output = await esbuild.build({
  stdin:{ contents: imports + '\n(' + kitchen.toString() + ')();', sourcefile:'offline.js' },
  bundle:true, write:false, format:'iife', target:'es2021', charset:'utf8', minify:true,
  plugins:[{ name:'local-only', setup(build){
    build.onResolve({filter:/.*/},({path})=>{
      const id=path.match(/^\.\/([\w/-]+)\.js$/)?.[1];
      if (!id) throw Error('Unexpected import: '+path);
      return {path:id,namespace:'local'};
    });
    build.onLoad({filter:/.*/,namespace:'local'},async({path})=>({contents:await loadLocal(path)}));
  }}]
});
const script=output.outputFiles[0].text;
const hash=createHash('sha256').update(script).digest('base64');
const theme=(await read('css/styles.css')).replace(/\/\*[\s\S]*?\*\//g,'');
const documentText=`
<!doctype html><html lang="ko"><head>
<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>냉비서 · 오프라인</title>
<style>${theme}${css}</style></head><body>
<main id="kitchen"><header><canvas id="mark" width="130" height="116" aria-hidden="true"></canvas>
<div><small>내 기기 · 오프라인</small><h1>냉비서</h1><span id="storage"></span></div>
<div class="nb-actions"><button class="nb-btn" data-act="backup">백업 저장</button><button class="nb-btn" data-act="restore">불러오기</button>
<input type="file" id="file" accept=".json" hidden></div></header>
<p hidden id="warning" role="alert"></p>
<nav aria-label="서비스"><button data-tab="pantry">냉장고</button><button data-tab="recipes">레시피</button><button data-tab="shopping">장보기 <span id="badge"></span></button><button data-tab="games">오락실</button></nav>
<section id="view"></section>
<footer>기록은 이 브라우저에 저장돼요. 파일을 옮기거나 브라우저 데이터를 지우기 전에 백업하세요.</footer></main>
<dialog id="editor"></dialog><datalist id="known"></datalist>
<div hidden id="snack" role="status"></div><div id="modal-root"></div>
<script>${script}</script></body></html>`.trimStart();
const forbidden=/https?:\/\/|wss?:\/\/|fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|serviceWorker|\.firebase|firebaseConfig|apiKey|authDomain|AIza[\w-]{20}|ytKey|COUPANG|anthropic|AI_ENDPOINT|analytics|광고|로그인|프리미엄|<iframe|onclick\s*=\s*["']|@import|\burl\s*\(/i;
const leaks=documentText.match(forbidden);
if (leaks) throw Error('Unexpected network or online feature marker in offline output: '+leaks[0].slice(0,10));
const guide = `
냉비서 오프라인판

압축을 풀고 Naengbiseo-Offline.html을 더블클릭하세요. 최신 Chrome 또는 Edge를 권장합니다.
별도 설치나 인터넷 연결이 필요 없습니다.

1. 냉장고에서 재료 넣기를 누르고 수량, 단위, 보관 위치와 포장에 표시된 기한을 입력하세요.
2. 레시피에서 1인분 요리를 고르세요. 부족한 주재료를 장보기에 담거나 요리를 마친 뒤 사용한 양을 차감할 수 있습니다. 양념은 별도로 확인하세요.
3. 장보기에서 산 재료를 냉장고에 넣으면 장보기 목록에서 빠집니다.
4. 오락실에서 냉장고 지키기, 재료 매치, 프레시 캐치, 냉장고 오목을 즐기세요. 닫기 또는 Esc로 나갑니다.

기록과 백업
같은 파일을 같은 브라우저에서 다시 열어 주세요. 브라우저의 로컬 파일 저장 정책에 따라 기록이 유지되지 않을 수 있습니다.
파일 이동, 브라우저 변경, 업데이트, 데이터 삭제 전에는 백업 저장을 누르세요.
저장한 JSON 파일은 오프라인판의 불러오기로 복원합니다. 재고, 장보기, 즐겨찾기, 미니게임 최고 점수가 포함됩니다.
진행 중인 게임은 백업에 포함되지 않습니다. 복원 시 현재 기록을 교체하므로 먼저 기존 기록을 백업하세요.
웹 서비스의 계정이나 온라인 데이터와 연결되지 않습니다. 재료는 직접 입력합니다.
`.trim();
await mkdir(dest,{recursive:true});
await writeFile(join(dest,'Naengbiseo-Offline.html'),documentText);
await writeFile(join(dest,'사용안내.txt'),'\uFEFF'+guide.replace(/\r?\n/g,'\r\n'));
console.log('Offline fridge built',dest,Buffer.byteLength(documentText),'bytes');
