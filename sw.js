const C='wave-v24',F=['./','index.html','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.allSettled(F.map(u=>c.add(u)))));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const ks=await caches.keys(),updating=ks.some(k=>k!==C);
 await Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)));
 await clients.claim();
 if(updating){const cs=await clients.matchAll({type:'window'});cs.forEach(c=>{try{c.navigate(c.url)}catch(x){}})}
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(C),cached=await c.match(e.request,{ignoreSearch:true});
  const doc=e.request.mode==='navigate'||e.request.destination==='document'||new URL(e.request.url).pathname.endsWith('/config.json');
  const net=fetch(e.request,doc?{cache:'no-cache'}:undefined).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r});
  if(!cached)return net;
  if(!doc){net.catch(()=>{});return cached}
  return Promise.race([net.catch(()=>cached),new Promise(r=>setTimeout(()=>r(cached),2500))]);
 })());
});
