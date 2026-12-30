(()=>{
const all=Array.from(document.querySelectorAll('article'));
const find=document.querySelector('#find'),filters=Array.from(document.querySelectorAll('.filters button'));
const storageKey='ddukkit.discover.stars.v1';
const stored=()=>{try{const list=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(list))return new Set(list.filter(id=>all.some(a=>a.id===id)))}catch{}return new Set()};
let sharing=false,stars=stored(),kind='all',timer;
function message(value){
 const out=document.getElementById('toast');
 clearTimeout(timer);out.textContent=value;out.hidden=false;timer=setTimeout(()=>out.hidden=true,2600);
}
function normalize(x){return x.normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,'')}
const keys=all.map(a=>normalize(a.dataset.names+a.innerText));
function show(){
 const query=find.value.trim().split(/\s+/).map(normalize);
 let visible=0;
 all.forEach((a,i)=>{
   const favorite=stars.has(a.id);
   a.querySelector('.star').setAttribute('aria-pressed',String(favorite));
   a.hidden=!(kind==='all'||kind===a.dataset.group||(kind==='star'&&favorite))||!query.every(q=>keys[i].includes(q));
   if(!a.hidden)visible++;
 });
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
 document.getElementById('total').textContent=visible+' / '+all.length;
 document.getElementById('empty').hidden=visible>0;
}
function reset(){kind='all';find.value='';show()}
document.querySelector('.controls').hidden=false;
filters.forEach(b=>b.onclick=()=>{kind=b.dataset.kind;show()});
document.getElementById('reset').onclick=()=>{reset();find.focus()};
find.addEventListener('input',show);
window.addEventListener('storage',e=>{if(e.key===storageKey||!e.key){stars=stored();show()}});
all.forEach(a=>{
 const pin=a.querySelector('.star'),send=a.querySelector('.share');
 pin.hidden=false;send.hidden=false;
 pin.onclick=()=>{
  if(stars.has(a.id))stars.delete(a.id);else stars.add(a.id);
  try{localStorage.setItem(storageKey,JSON.stringify([...stars]))}catch{document.getElementById('notice').textContent=copy[2]}
  show();
  if(a.hidden){(all.find(p=>!p.hidden)?.querySelector('.star')||document.getElementById('reset')).focus()}
 };
 send.onclick=async()=>{
  if(sharing)return;
  sharing=true;
  try{
  const url=document.querySelector('link[rel=canonical]').href+'#'+a.id;
  if(navigator.share){try{await navigator.share({title:a.querySelector('h2').textContent,url});return}catch(error){if(error.name==='AbortError'||error.name==='InvalidStateError')return}}
  try{await navigator.clipboard.writeText(url);message(copy[0])}catch{window.prompt(copy[1],url)}
  }finally{sharing=false}
 };
});
function target(){
 const item=all.find(a=>'#'+a.id===location.hash);
 if(item){if(item.hidden)reset();item.scrollIntoView({block:'center'});item.focus({preventScroll:true})}
}
window.addEventListener('hashchange',target);
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{if(all.some(t=>'#'+t.id===location.hash))a.hash=location.hash}));
const picker=document.createElement('select');
picker.id='languages';picker.setAttribute('aria-label',['언어','Language','言語','Sprache','Idioma'][['ko','en','ja','de','pt-BR'].indexOf(document.documentElement.lang)]);
for(const link of document.querySelectorAll('nav a')){
 const option=new Option(link.textContent,link.href,false,link.hasAttribute('aria-current'));
 option.lang=link.lang;picker.append(option);
}
picker.onchange=()=>{location.href=picker.value+(all.some(a=>'#'+a.id===location.hash)?location.hash:'')};
document.querySelector('nav').after(picker);
show();target();
if('serviceWorker' in navigator && location.protocol==='https:' && location.hostname==='ddukkit.com')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
})();
