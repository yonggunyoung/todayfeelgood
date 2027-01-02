"use client";

import { useEffect, useRef, useState } from "react";
import type { AppEntry } from "../lib/appsRegistry";
import { APPS } from "../lib/appsRegistry";
import { HubBadge, HubLogo } from "./HubIcons";
import { AppThumb } from "./AppMarks";
import { SafeEmail } from "./SafeEmail";
import { info } from "./StoreData";
import styles from "./Store.module.css";

const products=APPS.filter(a=>a.status==="live");
const showcase=["onebite","startrawl","summonpet","gwangclick"];
const covers:Record<string,string>={onebite:"/showcase/onebite.jpg",startrawl:"/showcase/02-cat-deck.jpg",summonpet:"/showcase/room-2.png"};
const galleries:Record<string,string[]>={onebite:["shot1.jpg","shot2.jpg"],startrawl:["01-worlds.jpg","02-cat-deck.jpg","03-duel.jpg","08-journal.jpg"],summonpet:["room-1.png","room-2.png","room-3.png"]};
const movies:Record<string,string>={onebite:"onebite.mp4",summonpet:"summonpet.mp4",startrawl:"startrawl.mp4"};
const lines:Record<string,string>={
 search:"M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0",play:"M6 4l13 8-13 8Z",heart:"M12 21S2 15 2 8.5C2 3 9 1.6 12 6c3-4.4 10-3 10 2.5C22 15 12 21 12 21Z",
 close:"M6 6l12 12M6 18L18 6",back:"M14 5l-7 7 7 7",next:"M9 5l7 7-7 7",menu:"M4 6h16M4 12h16M4 18h16",
 pc:"M3 4h18v12H3zM12 16v4m-5 0h10",phone:"M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM11 18h2",
 globe:"M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM3 12h18m-9 9c-6-5-6-13 0-18 6 5 6 13 0 18Z",
 out:"M14 4h6v6m-1-5-9 9M9 5H4v15h15v-5",share:"M8 7l4-4 4 4m-4-4v12M7 10H4v11h16V10h-3",
 games:"M7 6h10q3 0 4 6l1 5q-1 5-5 0l-2-2H9l-2 2q-4 5-5 0l1-5q1-6 4-6Zm-1 5h4m-2-2v4m7-1h.2M18 10h.2",
 more:"M5 12h.01M12 12h.01M19 12h.01",check:"M4 13l5 5L20 6",chart:"M4 20v-6h4v6m2 0V5h4v15m2 0V10h4v10",
};
function I({n,size=20,filled=false}:{n:string;size?:number;filled?:boolean}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled?"currentColor":"none"} stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={lines[n]}/></svg>
}
const find=(id:string)=>products.find(a=>a.id===id);
const keyOf=(s:string)=>s.toLowerCase().replace(/\s+/g,"");
function productClass(a:AppEntry){return a.category==="game"?"games":a.category==="utility"?"utility":"apps"}
function hasWeb(a:AppEntry){return a.type!=="external"||!!info[a.id]?.actions.some(x=>x.type==="web")}
function mobile(a:AppEntry){return a.id!=="vaultfile-mcp"&&(hasWeb(a)||!!info[a.id]?.actions.some(x=>x.type==="play"||x.type==="ios")||!!a.platforms?.some(x=>/phone|android|ios|mobile/i.test(x)))}
function record(id:string){
 try{
 let v=localStorage.getItem("dd-visitor");
 if(!v){v=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,"0")).join("");localStorage.setItem("dd-visitor",v)}
 void fetch("/api/onebite/open",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({id,visitor:v})}).catch(()=>{})
 }catch{}
}

export function Store({locale}:{locale:"ko"|"en"}){
 const ko=locale==="ko",tr=(k:string,e:string)=>ko?k:e;
 const [selected,setSelected]=useState(""),[hero,setHero]=useState(0),[media,setMedia]=useState(-1),[tab,setTab]=useState("home"),[term,setTerm]=useState(""),[device,setDevice]=useState("all"),[genre,setGenre]=useState("all"),[price,setPrice]=useState("all"),[saved,setSaved]=useState<string[]>([]),[recent,setRecent]=useState<string[]>([]),[counts,setCounts]=useState<Record<string,number>>({}),[chart,setChart]=useState("loading"),[share,setShare]=useState("");
 const dlg=useRef<HTMLDialogElement>(null),search=useRef<HTMLInputElement>(null);
 const name=(a:AppEntry)=> (ko?a.nameKo:a.nameEn).split(" (")[0]||a.id;
 const details=(a:AppEntry)=>info[a.id];
 const genreOf=(a:AppEntry)=>(ko?details(a)?.genre:details(a)?.enGenre)||tr("도구","Tools");
 const desc=(a:AppEntry)=>ko?a.descKo:a.descEn;
 const cost=(a:AppEntry)=> a.id==="startrawl"?tr("Windows 5,900원 · Android 3,900원","Paid · Windows & Android"):(ko?a.priceKo:a.priceEn)||tr("무료","Free");
 const badge=(a:AppEntry)=>a.pricing==="paid"?tr("유료","Paid"):a.pricing==="freemium"?tr("기본 무료","Free tier"):tr("무료","Free");
 const current=find(selected);
 const top=find(showcase[hero]!)!;
 const isBrowse=tab!=="home"||!!term||genre!=="all"||price!=="all"||device!=="all";
 const openDetail=(a:AppEntry,film=false)=>{
  setSelected(a.id);setMedia(film&&movies[a.id]?-2:-1);setShare("");
  const u=new URL(location.href);u.searchParams.set("app",a.id);history.pushState({store:true},"",u);
 };
 const go=(section:string,topOfPage=true)=>{
   setTerm("");setGenre("all");setPrice("all");setDevice("all");setTab(section);
   if(topOfPage)window.scrollTo({top:0,behavior:"instant" as ScrollBehavior})
 };
 function remember(a:AppEntry){
   const next=[a.id,...recent.filter(id=>id!==a.id)].slice(0,8);setRecent(next);
   try{localStorage.setItem("dd-recent",JSON.stringify(next))}catch{}
   record(a.id)
 }
 function toggle(id:string){
  const next=saved.includes(id)?saved.filter(i=>i!==id):saved.concat(id);
  setSaved(next);try{localStorage.setItem("dd-saved",JSON.stringify(next))}catch{}
 }
 function closeDetail(){
   setSelected("");setShare("");
   const u=new URL(location.href);u.searchParams.delete("app");history.replaceState(null,"",u)
 }
 useEffect(()=>{
  function restore(){
   const id=new URL(location.href).searchParams.get("app")||"";
   setSelected(find(id)?id:"");setMedia(-1);setShare("")
  }
  restore();let active=true;
  function read(k:string){
   try{const x=JSON.parse(localStorage.getItem(k)||"[]");return Array.isArray(x)?x.filter(i=>find(i)):[]}catch{return []}
  }
  setSaved(read("dd-saved"));setRecent(read("dd-recent"));
  let fetching=false;
  const controller=new AbortController();
  async function update(){
   if(fetching||!active)return;
   fetching=true;
   const request=new AbortController();
   const abort=()=>request.abort();
   controller.signal.addEventListener("abort",abort,{once:true});
   const timeout=setTimeout(abort,9000);
   try{
    const response=await fetch("/api/onebite/chart",{cache:"no-store",signal:request.signal});
    if(!response.ok) throw Error("chart unavailable");
    const data=await response.json();
    if(!data?.counts || typeof data.counts!=="object" || Array.isArray(data.counts)) throw Error("missing chart");
    if(active){setCounts(data.counts);setChart("ok")}
   }catch{if(active)setChart("offline")}
   finally{clearTimeout(timeout);controller.signal.removeEventListener("abort",abort);fetching=false}
  }
  function refresh(){if(!document.hidden)void update()}
  void update();const timer=setInterval(refresh,60000);
  document.addEventListener("visibilitychange",refresh);
  window.addEventListener("pageshow",refresh);
  function shortcuts(e:KeyboardEvent){if(e.key==="/"&&!dlg.current?.open&&document.activeElement!==search.current){e.preventDefault();search.current?.focus()}}
  window.addEventListener("keydown",shortcuts);window.addEventListener("popstate",restore);
  return ()=>{active=false;controller.abort();clearInterval(timer);document.removeEventListener("visibilitychange",refresh);window.removeEventListener("pageshow",refresh);window.removeEventListener("keydown",shortcuts);window.removeEventListener("popstate",restore)}
 },[]);
 useEffect(()=>{
  const d=dlg.current;if(!d)return;
  if(!selected){d.close();return}
  d.showModal();d.scrollTop=0;const old=document.body.style.overflow;document.body.style.overflow="hidden";
  return ()=>{document.body.style.overflow=old}
 },[selected]);
 const favorites=tr("찜한 목록","Wishlist");
 const menus=[["home",tr("스토어","Store")],["games",tr("게임","Games")],["apps",tr("웹앱","Web apps")],["utility",tr("도구","Tools")],["chart",tr("인기 순위","Charts")]];
 const primary=(a:AppEntry)=>details(a)?.actions.find(x=>x.type==="web")??details(a)?.actions[0];
 const sorted=products.slice().sort((a,b)=>{
  const order=(s:string)=>showcase.includes(s)?showcase.indexOf(s):10;
  return order(a.id)-order(b.id)
 });
 const scope=sorted.filter(a=>tab==="saved"?saved.includes(a.id):tab==="chart"||tab==="home"||tab===productClass(a));
 const choices=Array.from(new Set(scope.map(genreOf)));
 const deviceNames=(a:AppEntry)=>[a.id==="startrawl"?"Windows":"PC",mobile(a)?a.id==="startrawl"?"Android":tr("모바일","Mobile"):"",hasWeb(a)?tr("웹","Browser"):""].filter(Boolean);
 const filtered=scope.filter(a=> (device==="all"||(device==="phone"&&mobile(a))||(device==="pc"&&a.platforms?.some(x=>/pc|web|windows|offline|cursor|edge|chrome/i.test(x)))||(device==="web"&&hasWeb(a))||(device==="install"&&details(a)?.actions.some(x=>["ms","apk","play","ios","download"].includes(x.type))))&&(genre==="all"||genre===genreOf(a))&&(price==="all"||(price==="free"&&a.pricing!=="paid")||(price==="paid"&&a.pricing==="paid")||(price==="pro"&&a.pricing==="freemium"))&&(!term.trim()||keyOf([a.nameKo,a.nameEn,a.descKo,a.descEn,genreOf(a),...deviceNames(a),...(a.keywords||[]),...(a.platforms||[])].join(" ")).includes(keyOf(term))));
 const byCount=(a:AppEntry,b:AppEntry)=>(counts[b.id]||0)-(counts[a.id]||0);
 const ranked=filtered.filter(a=>counts[a.id]).sort(byCount);
 const tabsTitle=tab==="saved"?favorites:term?tr("검색 결과","Search results"):menus.find(m=>m[0]===tab)?.[1];
 const rankNote=tr("최근 7일간 실행·설치·구매 링크를 선택한 횟수입니다. 같은 기기의 선택은 앱마다 하루 한 번만 집계합니다.","Launch, install and purchase link selections over seven days. Each device counts once per app per day.");
 function heart(a:AppEntry){
  return <button type="button" className={styles.heart} aria-pressed={saved.includes(a.id)} aria-label={name(a)+" "+tr("찜","Save")} onClick={()=>toggle(a.id)}><I n="heart" size={19} filled={saved.includes(a.id)}/></button>
 }
 function icon(a:AppEntry){return <span className={styles.icon}><HubBadge id={a.id}/></span>}
 function art(a:AppEntry){return covers[a.id]?<span role="img" aria-label={name(a)} className={styles.art} style={{backgroundImage:"url("+covers[a.id]+")"}}/>:<span className={styles.thumb}><AppThumb app={a} locale={locale} liveLabel={tr("사용 가능","Live")}/></span>}
 function card(a:AppEntry){
  return <article key={a.id} className={styles.item}>
    <button className={styles.itemOpen} onClick={()=>openDetail(a)} aria-label={name(a)+" "+tr("상세 정보","details")}>
    <span className={styles.cover}>{art(a)}{movies[a.id]&&<span className={styles.film}><I n="play" filled size={13}/>{tr("영상","Video")}</span>}</span>
    <span className={styles.summary}>{icon(a)}<span><b>{name(a)}</b><small>{genreOf(a)}</small></span><em>{badge(a)}</em></span></button>
    {heart(a)}</article>
 }
 function shelf(title:string,apps:AppEntry[],to:string){
  if(!apps.length)return null;
  return <section className={styles.shelf} id={to==="apps"?"webapps":to==="utility"?"utilities":to}><div className={styles.sectionHead}><h2>{title}</h2><button onClick={()=>go(to)}>{tr("전체 보기","View all")}<I n="next" size={15}/></button></div><div className={styles.tiles}>{apps.map(card)}</div></section>
 }
 function rankRow(a:AppEntry,i:number,all:AppEntry[]){
  const n=all.findIndex(x=>counts[x.id]===counts[a.id])+1;
  return <button key={a.id} onClick={()=>openDetail(a)} className={styles.rank}>
   <strong>{n<10?"0"+n:n}</strong>{icon(a)}<span><b>{name(a)}</b><small>{genreOf(a)} · {badge(a)}</small></span><em>{(counts[a.id]||0).toLocaleString(ko?"ko-KR":"en-US")}{tr("회"," hits")}</em><I n="next" size={17}/>
  </button>
 }
 async function shareDetail(){
  const url=location.href;
  try{if(navigator.share&&current){await navigator.share({url,title:name(current)});return}await navigator.clipboard.writeText(url);setShare(tr("주소 복사 완료","Link copied"))}catch(e){if((e as Error).name!=="AbortError")setShare(url)}
 }
 const showcaseText:Record<string,string>={
  onebite:tr("고양이가 깨어나기 전에 딸기를 훔쳐라!","Steal the berries before the cat wakes up!"),
  startrawl:tr("고양이 선단과 함께 떠나는 여섯 행성의 밤낚시","Fish across six planets with your very own cat crew."),
  summonpet:tr("내 화면 한구석, 나만 따라다니는 작은 친구","Meet the little companion that lives on your screen."),
  gwangclick:tr("우리 편을 승리로 이끌 60초의 손끝 대결","One minute. Two sides. Every tap counts.")};
 const detailsOf=current&&details(current);
 const pick=primary(top);
 return <div className={styles.store}>
  <header className={styles.header}>
   <div className={styles.bar}>
    <a href={ko?"/":"/en"} className={styles.logo} onClick={e=>{e.preventDefault();go("home")}}><HubLogo/>DDUKKIT</a>
    <nav>{menus.map(([v,title])=><button type="button" key={v} aria-pressed={v===tab} onClick={()=>go(v!)}>{title}</button>)}</nav>
    <label className={styles.search}><I n="search" size={19}/><input type="search" value={term} ref={search} aria-label={tr("스토어 검색","Search store")} placeholder={tr("게임과 앱 검색","Search the store")} onChange={e=>{setTerm(e.currentTarget.value);if(tab==="saved"||tab==="games"||tab==="apps"||tab==="utility"){setTab("home");setGenre("all")}}}/>{!term&&<kbd>/</kbd>}</label>
    <button className={styles.faves} aria-label={favorites} aria-pressed={tab==="saved"} onClick={()=>go(tab==="saved"?"home":"saved")}><I n="heart" size={23} filled={tab==="saved"}/>{!!saved.length&&<sup>{saved.length}</sup>}</button>
    <a className={styles.lang} href={(ko?"/en":"/")+(selected?"?app="+selected:"")}><I n="globe" size={17}/>{ko?"EN":"KO"}</a>
   </div>
  </header>
  <main className={styles.main}>
   {!isBrowse&&<>
    <div className={styles.feature}>
     <div className={styles.hero} key={top.id}>
      <div className={styles.heroBack}>{art(top)}</div>
      <div className={styles.heroInfo}>
       <div className={styles.kicker}><span/><span>{tr("오늘의 추천","Featured")}</span><i/> {genreOf(top)}</div>
       <h1>{name(top)}</h1><p>{showcaseText[top.id]}</p>
       <div className={styles.platforms}>{deviceNames(top).map((d,i)=><span key={d}><I n={i===0?"pc":d===tr("웹","Browser")?"globe":"phone"} size={16}/>{d}</span>)}<i/>{badge(top)}</div>
       <div className={styles.cta}>
       {pick?.type==="web"?<a className={styles.mainBtn} onClick={()=>remember(top)} href={pick.href}><I n="play" filled size={16}/>{tr("바로 플레이","Play now")}</a>:<button className={styles.mainBtn} onClick={()=>openDetail(top)}>{tr("상세 정보","View game")}<I n="next" size={16}/></button>}
       {movies[top.id]?<button className={styles.glass} onClick={()=>openDetail(top,true)}><I n="play" size={15}/>{tr("예고편","Trailer")}</button>:<button className={styles.glass} onClick={()=>openDetail(top)}>{tr("상세 정보","Details")}</button>}
       {heart(top)}</div>
      </div>
      <div className={styles.page}><button aria-label={tr("이전 게임","Previous")} onClick={()=>setHero((hero+showcase.length-1)%showcase.length)}><I n="back" size={16}/></button>
       <span>{hero+1} / {showcase.length}</span><button aria-label={tr("다음 게임","Next")} onClick={()=>setHero((hero+1)%showcase.length)}><I n="next" size={16}/></button>
      </div>
     </div>
     <div className={styles.picker}>{showcase.map((id,i)=>{const a=find(id)!;return <button key={id} aria-pressed={hero===i} onClick={()=>hero===i?openDetail(a):setHero(i)}>{icon(a)}<span><b>{name(a)}</b><small>{genreOf(a)}</small></span><I n="next" size={15}/></button>})}</div>
    </div>
    <div className={styles.shortcuts}>
     {([["games","games",tr("모든 게임","Games")],["pc","pc",tr("PC 게임","PC games")],["phone","phone",tr("모바일 게임","Mobile games")],["web","globe",tr("설치 없이 플레이","Instant play")],["chart","chart",tr("인기 순위","Charts")]]).map(([k,n,v])=><button key={k} onClick={()=>{go(k==="chart"?"chart":"games");if(k!=="games"&&k!=="chart")setDevice(k!)}}><I n={n!}/>{v}</button>)}
    </div>
    {recent.length>0&&<div className={styles.recent}><b>{tr("최근 본 항목","Recently opened")}</b>{recent.map(id=>{const a=find(id)!;return <button key={id} onClick={()=>openDetail(a)}>{icon(a)}{name(a)}</button>})}</div>}
    {shelf(tr("게임 둘러보기","Explore games"),sorted.filter(a=>productClass(a)==="games"),"games")}
    <section className={styles.shelf}><div className={styles.sectionHead}><h2>{tr("주간 인기 순위","Weekly charts")}</h2><button onClick={()=>go("chart")}>{tr("장르별 보기","By genre")}<I n="next" size={16}/></button></div>
     {ranked.length?<div className={styles.rows}>{ranked.slice(0,6).map(rankRow)}</div>:<p className={styles.note}>{chart==="ok"?tr("이번 주 첫 기록을 기다리고 있어요.","Waiting for this week’s first selection."):chart==="loading"?tr("순위를 불러오고 있어요.","Loading…"):tr("지금은 순위를 불러올 수 없어요.","Charts are temporarily unavailable.")}</p>}<p className={styles.note}>{rankNote}</p>
    </section>
    {shelf(tr("창작과 일상을 위한 웹앱","Creative & everyday apps"),sorted.filter(a=>a.category==="webapp"),"apps")}
    {shelf(tr("PC와 작업 도구","Desktop & tools"),sorted.filter(a=>a.category==="utility"),"utility")}
   </>}
   {isBrowse&&<>
    <div className={styles.sectionHead}><h1>{tabsTitle}</h1><button onClick={()=>go("home")}>{tr("스토어 홈","Store home")} <I n="next" size={15}/></button></div>
    <div className={styles.filter}>
      <select aria-label={tr("기기","Platform")} value={device} onChange={e=>setDevice(e.target.value)}>
       <option value="all">{tr("모든 플랫폼","Platforms")}</option><option value="pc">PC</option><option value="phone">{tr("모바일","Mobile")}</option><option value="web">{tr("브라우저","Browser")}</option><option value="install">{tr("설치형","Download")}</option>
      </select>
      <select aria-label={tr("장르","Genre")} value={genre} onChange={e=>setGenre(e.target.value)}><option value="all">{tr("전체 장르","All genres")}</option>{choices.map(x=><option key={x}>{x}</option>)}</select>
      <select aria-label={tr("이용 요금","Price")} value={price} onChange={e=>setPrice(e.target.value)}><option value="all">{tr("전체 가격","All prices")}</option><option value="free">{tr("무료 시작","Free to start")}</option><option value="pro">{tr("부분 유료","Free tier")}</option><option value="paid">{tr("유료","Paid")}</option></select>
      <button onClick={()=>go(tab)}>{tr("초기화","Reset")}</button>
    </div>
    {tab==="chart"&&<><p className={styles.note}>{rankNote}</p><div className={styles.rows}>{ranked.map(rankRow)}</div>
     {ranked.length===0&&<p className={styles.note}>{chart==="offline"?tr("순위 서버에 연결되지 않았어요.","Chart service unavailable."):tr("이 조건의 기록을 집계 중이에요. 아래에서 먼저 둘러보세요.","No plays in this group yet. Explore below.")}</p>}</>}
    {filtered.length>0?<div className={styles.tiles}>{filtered.map(card)}</div>:<div className={styles.empty}><I n={tab==="saved"?"heart":"search"} size={44}/><h2>{tab==="saved"&&!saved.length?tr("하트를 눌러 담아 두세요.","Tap a heart to save an app."):tr("조건에 맞는 항목이 없어요.","No matches.")}</h2><button className={styles.glass} onClick={()=>go("home")}>{tr("전체 보기","Browse store")}</button></div>}
   </>}
   <div className={styles.infoFooter}>
    <div><b>{tr("다운로드와 결제","Downloads & payments")}</b><p>{tr("웹판은 브라우저에서 열립니다. 설치판과 유료 옵션은 상품별 공식 판매처에서 가격과 기기 호환성을 확인하고 이용하세요.","Web apps open in your browser. Check price and device compatibility at each official store before buying.")}</p></div>
    <div><b>{tr("입점 · 홍보 제안","Publish & promote")}</b><p>{tr("서비스 소개와 플레이 주소를 보내 주세요. 제휴 제안은 일반 인기 순위에 반영하지 않습니다.","Send your game page and a short introduction. Sponsored placements do not affect organic charts.")}</p><SafeEmail user="contact" domain="ddukkit.com" subject="DDUKKIT partnership"> <I n="out" size={13}/></SafeEmail></div>
   </div>
  </main>
  <dialog ref={dlg} className={styles.modal} onCancel={closeDetail} onClick={e=>{if(e.target===e.currentTarget)closeDetail()}} aria-label={current?name(current):tr("상품 정보","Product details")}>
   {current&&<article key={current.id}>
    <div className={styles.actions}><button onClick={shareDetail} aria-label={tr("공유","Share")}><I n="share"/></button>{heart(current)}<button onClick={closeDetail} aria-label={tr("닫기","Close")}><I n="close"/></button></div>
    <div className={styles.cinema}>
     {media===-2&&movies[current.id]?<video key={current.id} src={"/showcase/"+movies[current.id]} controls autoPlay playsInline preload="metadata" aria-label={name(current)+tr(" 홍보 영상"," trailer")}/>:media>=0&&galleries[current.id]?.[media]?<div className={styles.capture} style={{backgroundImage:"url(/showcase/"+galleries[current.id]?.[media]+")"}}/>:art(current)}
    </div>
    {(movies[current.id]||galleries[current.id])&&<div className={styles.gallery}>
     {movies[current.id]&&<button aria-pressed={media===-2} onClick={()=>setMedia(-2)}><I n="play" size={16} filled/>{tr("예고편","Trailer")}</button>}
     <button aria-pressed={media===-1} onClick={()=>setMedia(-1)}>{tr("표지","Cover")}</button>
     {galleries[current.id]?.map((pic,i)=><button key={pic} aria-label={tr("화면 ","Screenshot ")+(i+1)} aria-pressed={media===i} onClick={()=>setMedia(i)} style={{backgroundImage:"url(/showcase/"+pic+")"}}/>)}
    </div>}
    <div className={styles.textBody}>
    {share&&<p role="status">{share}</p>}
    <div className={styles.productTitle}>{icon(current)}<div><h2>{name(current)}</h2><p>{genreOf(current)} · {deviceNames(current).join(" · ")}</p></div></div>
    <div className={styles.detailGrid}>
     <div><p className={styles.copy}>{(ko?detailsOf?.copy:detailsOf?.enCopy)||desc(current)}</p>
     <ul>{(ko?detailsOf?.highlights:detailsOf?.enHighlights)?.map(x=><li key={x}><I n="check" size={16}/>{x}</li>)}</ul>
     {current.id==="onebite"&&<p className={styles.note}>{tr("PC는 WASD 이동, 왼쪽 버튼으로 파기, 오른쪽 버튼으로 덮기, E로 던지기. 휴대폰은 가로로 돌려 양손으로 조작하세요.","Move with WASD. Click to dig, right-click to cover and press E to throw. On phones, turn sideways for touch controls.")}</p>}
     </div>
     <aside className={styles.buy}><b>{cost(current)}</b>
      {(detailsOf?.actions.length?detailsOf.actions:[{href:current.path,ko:"공식 페이지",en:"Official site",type:"link"}]).map((x,i)=><a key={x.href+i} href={ko&&x.href==="/files/"?"/files/ko/":!ko&&x.href==="/font"?"/font/en":x.href} onClick={()=>remember(current)} target={x.href.startsWith("https://")?"_blank":undefined} rel="noopener noreferrer">{ko?x.ko:x.en}<I n={x.type==="web"?"play":"out"} size={15}/></a>)}
      {current.pricing==="paid"||current.pricing==="freemium"?<small>{tr("실제 결제 금액과 환불 조건은 선택한 판매처에서 확인하세요.","Check your selected store for current price and refunds.")}</small>:null}
     </aside>
    </div>
    </div>
   </article>}
  </dialog>
 </div>
}
