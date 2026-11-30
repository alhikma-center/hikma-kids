const V='hikma-v5',F=['./','index.html','style.css','app.js','data.js','manifest.json','boy.jpg','girl.jpg','icon.png','cover.jpg','face.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V).map(x=>caches.delete(x))))));
self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(e.request.url.includes('.mp3')){const c=res.clone();caches.open(V).then(ch=>ch.put(e.request,c))}return res}))));
