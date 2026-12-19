/* English Trainer: static app only; no personal records are sent or cached. */
const CACHE = 'english-trainer-static-visual-1';
const HOME = new URL('./', self.registration.scope).href;
const STATIC = ['','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','icon.svg'];
const URLS=STATIC.map(path=>new URL(path,HOME).href);
self.addEventListener('install', event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(URLS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('english-trainer-static-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||!req.url.startsWith(HOME))return;
  if(req.mode==='navigate'&&(url.pathname===new URL(HOME).pathname||url.pathname===new URL('index.html',HOME).pathname)){
    event.respondWith((async()=>{
      try{
        const response=await fetch(req);
        if(response.ok){const cache=await caches.open(CACHE);await cache.put(HOME,response.clone());}
        return response;
      }catch{
        return (await caches.match(HOME,{cacheName:CACHE}))||Response.error();
      }
    })());
  }else if(URLS.includes(req.url)){
    event.respondWith(caches.match(req,{cacheName:CACHE}).then(cached=>cached||fetch(req)));
  }
});
