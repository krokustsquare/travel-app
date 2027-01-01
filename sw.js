const VERSION='1.0.37',CACHE='little-journey-'+VERSION;
const FILES=['./','./index.html','./style.css','./app.js','./rewards.js','./seven-guide.js','./map-plan.js','./packing.js','./sync.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const urls=FILES.map(f=>new URL(f,self.registration.scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(urls.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('little-journey-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin)return;
 u.search='';u.hash='';const key=u.href;
 if(!urls.includes(key))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(key);if(cached)return cached;
 const res=await fetch(e.request);if(res.ok)await c.put(key,res.clone());return res})());
});
self.addEventListener('message',e=>{if(e.data?.type!=='OFFLINE_STATUS'||!e.ports[0])return;e.waitUntil((async()=>{const c=await caches.open(CACHE);const ready=(await Promise.all(urls.map(u=>c.match(u)))).every(Boolean);e.ports[0].postMessage({version:VERSION,ready})})())});
// V1.0.34: refresh Pages deployment for the verified release.
// V1.0.34: publish verified merchant-first payment guide.
// V1.0.34: publish emart24 coupon and branch guide.
// V1.0.35: payment Q&A and shared reward cap accounting.

// Deploy verified V1.0.35 payment Q&A.

// V1.0.36: payment order reminder and local carry-card packing list.


// V1.0.37: packing layout, offline payment image and Myeongdong coupon reminder.
