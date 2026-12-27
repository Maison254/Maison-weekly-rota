/* Maison Rota: opens without internet. Newest version is used whenever online. */
const CACHE="maison-rota-v1";
const FILES=["./","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
const SDK=["app","firestore","auth"].map(n=>"https://www.gstatic.com/firebasejs/10.12.2/firebase-"+n+".js");
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all([...FILES,...SDK].map(u=>c.add(u).catch(()=>{})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const keep=(req,res)=>{if(res.ok||res.type==="opaque"){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy))}return res};
self.addEventListener("fetch",e=>{const req=e.request;if(req.method!=="GET")return;const url=new URL(req.url);
if(url.origin===location.origin){
  e.respondWith(fetch(req,{cache:"no-cache"}).then(r=>keep(req,r)).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||(req.mode==="navigate"?caches.match("./"):Response.error()))));
}else if(/(^|\.)(gstatic\.com|fonts\.googleapis\.com)$/.test(url.hostname)){
  e.respondWith(caches.match(req).then(r=>r||fetch(req).then(x=>keep(req,x))));
}});
