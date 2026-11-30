const V='hikma-v9',F=['./','index.html','style.css','app.js','data.js','manifest.json','assets/boy.jpg','assets/girl.jpg','assets/icon.png','assets/cover.jpg','assets/face.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(e.request.url.includes('/audio/')){const c=res.clone();caches.open(V).then(ch=>ch.put(e.request,c))}return res}))));
