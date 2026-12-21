const V='hikma-v77',A='hikma-audio2',F=['./','index.html','style.css','style56.css','style57.css','app.js','app2.js','app3.js','icon-dome.png','mark-dome.png','mark-photo.png','i18n.js','data.js','manifest.json','boy.jpg','girl.jpg','icon.png','cover.jpg','cover-en.jpg','face.jpg','face2.jpg','digitalkhatt.woff2','portrait.jpg','reem700.woff2','cairo900.woff2','cairo600.woff2','apple-touch-icon.png','startup-750x1334.png','startup-828x1792.png','startup-1125x2436.png','startup-1170x2532.png','startup-1179x2556.png','startup-1242x2688.png','startup-1284x2778.png','startup-1290x2796.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!=V&&k!=A)await caches.delete(k);await self.clients.claim();})()));
async function audio(r){const c=await caches.open(A);let m=await c.match(r.url);if(!m){const res=await fetch(r.url);if(res.ok)await c.put(r.url,res.clone());m=res}
 const rg=r.headers.get('range');if(!rg||m.status!=200)return m;const b=await m.arrayBuffer();const x=/bytes=(\d*)-(\d*)/.exec(rg);let s=+x[1]||0,e=x[2]?+x[2]:b.byteLength-1;e=Math.min(e,b.byteLength-1);
 return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':'bytes '+s+'-'+e+'/'+b.byteLength,'Content-Length':String(e-s+1)}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET')return;
 if(/\.woff2($|\?)|\/(t|m)\d+\.js($|\?)/.test(r.url)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(r,c))}return res})));return}
 if(/\.mp3($|\?)/.test(r.url)){e.respondWith(audio(r).catch(()=>Response.error()));return}
 if(/\/(data\.js|audio\.json)($|\?)/.test(r.url)){e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||Response.error())));return}
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>{
 const net=fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(r,c))}return res});
 if(m){net.catch(()=>{});return m}
 return net.catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||Response.error()))}))});
