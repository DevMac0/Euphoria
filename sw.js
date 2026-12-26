const C='euphoria-v1';
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>Promise.all([c.addAll(['./','./index.html']),c.addAll(['./manifest.json','./icon.png']).catch(()=>{})])));
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>/^(prism|euphoria)-/.test(k)&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok){const copy=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,copy)))}
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||Response.error()))
  );
});
