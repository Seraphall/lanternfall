// Lanternfall offline cache. Change VERSION whenever you upload a new index.html.
const VERSION='lanternfall-3.35-8';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// the game opens from the saved copy at once; a fresh copy is fetched in the background,
// and if the game itself changed, the open game is told so it can offer a reload
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const nav=r.mode==='navigate',key=nav?'./index.html':r,cp=caches.open(VERSION),hitP=cp.then(c=>c.match(key,{ignoreSearch:true}));
 const netP=fetch(nav?'./index.html':r,{cache:'no-cache'}).then(async res=>{if(res&&res.ok&&res.type==='basic'){const c=await cp,hit=await c.match(key,{ignoreSearch:true});
   if(nav&&hit){const[a,b]=await Promise.all([hit.text(),res.clone().text()]);if(a!==b){await c.put(key,res.clone());(await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage('lf-update'))}}
   else await c.put(key,res.clone())}return res}).catch(()=>null);
 e.waitUntil(netP);
 e.respondWith(hitP.then(h=>h||netP.then(n=>n||Response.error())))});
