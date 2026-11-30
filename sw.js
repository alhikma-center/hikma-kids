const V='hikma-v10',F=['./','index.html','style.css','app.js','data.js','manifest.json','boy.jpg','girl.jpg','icon.png','cover.jpg','face.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!=V)await caches.delete(k);await self.clients.claim();for(const c of await self.clients.matchAll({type:'window'}))try{c.navigate(c.url)}catch(_){}})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET')return;
 if(r.url.includes('/audio/')||/\.mp3($|\?)/.test(r.url)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(ch=>ch.put(r,c));return res})));return}
 e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{const c=res.clone();caches.open(V).then(ch=>ch.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true})))});
