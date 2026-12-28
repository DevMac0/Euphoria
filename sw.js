// Keeps Euphoria on the phone. The app opens straight from here, without waiting for the internet.
// Meanwhile it looks for a newer version and tells the app when there is one
const C='euphoria-v2',APP='./';
self.addEventListener('install',e=>{
  self.skipWaiting();
  const get=u=>new Request(u,{cache:'reload'});
  e.waitUntil(caches.open(C).then(c=>Promise.all([c.add(get(APP)),c.addAll(['./manifest.json','./icon.png?v=2','./start.png'].map(get)).catch(()=>{})])));
});
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>/^(prism|euphoria)-/.test(k)&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));
async function look(){
  const r=await fetch(new Request(APP,{cache:'no-cache'}));if(!r.ok)return;
  const c=await caches.open(C),old=await c.match(APP),now=await r.clone().text();
  if(old&&await old.text()===now)return;
  await c.put(APP,r);
  if(old)for(const w of await self.clients.matchAll({includeUncontrolled:true}))w.postMessage('new version');
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),home=new URL(APP,self.registration.scope).pathname;
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  if(e.request.mode==='navigate'&&(u.pathname===home||u.pathname===home+'index.html')){
    e.respondWith(caches.open(C).then(c=>c.match(APP)).then(r=>r||fetch(e.request)));
    e.waitUntil(look().catch(()=>{}));
    return;
  }
  e.respondWith(
    fetch(e.request).then(r=>{
      if(r.ok&&r.status===200){const copy=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,copy)))}
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||Response.error()))
  );
});
