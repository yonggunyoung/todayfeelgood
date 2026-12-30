// Only the public directory, never other apps or user URLs.
const cacheId='ddukkit-discover-v2';
const root=new URL('./',self.location.href);
const entries=['ko','en','ja','de','pt-br'].flatMap(l=>[l+'.html',l+'.webmanifest']).concat(['icon-180.png','icon-192.png','icon-512.png','logo.svg',...["summonpet.svg","files.svg","font.svg","startrawl.svg","naengbiseo.svg","fleetai.svg","sticker.svg","mood.svg","textmoji.svg","onebite.svg","gwangclick.svg","kit.svg","sign.svg","geulkkumi.svg","selectgear.svg","vaultfile-mcp.svg"]].map(s=>'marks/'+s));
const urls=entries.map(name=>new URL(name,root).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheId).then(c=>c.addAll(urls))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ddukkit-discover-') && k!==cacheId).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;
 const page=new URL(req.url);page.hash='';
 if(req.method!=='GET'||!urls.includes(page.href))return;
 event.respondWith((async()=>{
  const c=await caches.open(cacheId);
  try{
   const r=await fetch(req);
   if(r.ok&&!r.redirected)await c.put(page.href,r.clone()).catch(()=>{});
   return r;
  }catch(error){const saved=await c.match(page.href);if(saved)return saved;throw error}
 })());
});
