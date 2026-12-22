// Cache only the static app shell. No patient entries, reports, or recordings.
const CACHE='ems-live-assist-shell-v551-whisper';
const HOME=new URL('./',self.registration.scope).href;
const INDEX=new URL('index.html',HOME).href;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([INDEX,new URL("speech-worker.js",HOME).href])).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('ems-live-assist-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(url.href===new URL("speech-worker.js",HOME).href){event.respondWith(caches.match(request).then(r=>r||fetch(request)));return}if(request.method!=='GET'||request.mode!=='navigate'||(url.origin+url.pathname!==HOME&&url.origin+url.pathname!==INDEX))return;
  event.respondWith(fetch(request).then(response=>{
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(INDEX,copy)));}
    return response;
  }).catch(()=>caches.match(INDEX).then(response=>response||Response.error())));
});
