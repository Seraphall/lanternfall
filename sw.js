// Lanternfall offline cache. VERSION and the lf-build number in index.html go up together with every update.
const VERSION='lanternfall-3.35-100';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192-round.png','./icon-512-round.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon-32.png'];
const bOf=t=>{const m=/<meta name="lf-build" content="(\d+)"/.exec(t||'');return m?+m[1]:0};
async function tell(b){if(b)(await self.clients.matchAll({type:'window'})).forEach(w=>w.postMessage({t:'lf-update',b}))}
// look for a newer game on the server; keep it, and tell the open game, only if it is newer than the saved copy
async function check(){const c=await caches.open(VERSION);let res;try{res=await fetch('./index.html',{cache:'no-cache'})}catch(_){return}if(!res||!res.ok)return;
 const t=await res.clone().text(),hit=await c.match('./index.html'),old=hit?bOf(await hit.text()):0,nb=bOf(t);
 if(!hit||nb>old){await c.put('./index.html',res);if(hit)await tell(nb)}}
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
// a new worker brings a new game with it: clear the old copies, then let any open (older) game know
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==VERSION)await caches.delete(k);await self.clients.claim();
 const hit=await (await caches.open(VERSION)).match('./index.html');if(hit)await tell(bOf(await hit.text()))})())});
self.addEventListener('message',e=>{if(e.data==='lf-check')e.waitUntil(check())});
// the game opens from the saved copy at once and checks for a newer one in the background
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(caches.open(VERSION).then(c=>c.match('./index.html')).then(h=>h||fetch(r)));e.waitUntil(check());return}
 e.respondWith(caches.open(VERSION).then(async c=>{const h=await c.match(r,{ignoreSearch:true});if(h)return h;const n=await fetch(r);if(n&&n.ok)c.put(r,n.clone());return n}))});
