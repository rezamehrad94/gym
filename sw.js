const C="gym-v4";
const F=["./","./index.html","./Code.gs","./apple-touch-icon.png","./favicon-32.png","./icon.svg","./icon-192.png","./icon-512.png","./manifest.webmanifest"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  // Don't cache Apps Script requests
  if(e.request.url.indexOf("script.google.com")>=0)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(cached=>{
    const net=fetch(e.request).then(res=>{
      if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}
      return res;
    }).catch(()=>cached||caches.match("./index.html"));
    return cached||net;
  }));
});
