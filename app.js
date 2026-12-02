const R={};
const $=s=>document.querySelector(s), app=$('#app');
const S={get(k,d){try{return JSON.parse(localStorage.getItem('hk_'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('hk_'+k,JSON.stringify(v))}};
const qp=new URLSearchParams(location.search); if(qp.get('g'))S.set('gender',qp.get('g'));
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
if(qp.get('seed')){S.set('prog',{78:{stars:2,ayat:[0,1,2,3,4,5]},99:{stars:1,ayat:[0,1,2]}});S.set('bal',60);S.set('earn',{d:new Date().toISOString().slice(0,10),s:60})}
if(qp.get('off'))S.set('games',false);
let st={sel:new Set(),count:5,gapx:1,mode:'both',run:null};
const gender=()=>S.get('gender',null);
const PRAISE={boy:{h:'أحسنتَ يا بطل!',s:n=>`ما شاء الله، رددتَ الآيات ${n}`,again:'أعِد المحاولة يا بطل'},girl:{h:'أحسنتِ يا بطلة!',s:n=>`ما شاء الله، رددتِ الآيات ${n}`,again:'أعِدي المحاولة يا بطلة'}};
function gOn(){return S.get('games',true)}
function earn(sec){if(!gOn())return 0;const t=new Date().toISOString().slice(0,10);let e=S.get('earn',{d:t,s:0});if(e.d!=t)e={d:t,s:0};const g=Math.max(0,Math.min(sec,180-e.s));e.s+=g;S.set('earn',e);S.set('bal',S.get('bal',0)+g);return g}
function learned(){return (S.get('prog',{})[S.get('gs',78)]||{ayat:[]}).ayat.slice().sort((a,b)=>a-b)}
function fmt(sec){const m=Math.floor(sec/60),r=sec%60;return m?`${ar(m)} د${r?' و'+ar(r)+' ث':''}`:`${ar(r)} ث`}
function micOn(){return S.get('mic',true)&&navigator.mediaDevices&&window.MediaRecorder}
function micBtn(){return `<div id="micbox" style="text-align:center;margin:10px 14px">${st.rec?`<button class="btn recb on" onclick="toggleRec()">■ إيقاف التسجيل</button><div class="rect">يسجّل الآن…</div>`:`<button class="btn recb" onclick="toggleRec()">● تسجيل صوتي</button>`}<div style="font-size:11px;color:#777">اختياري • يبقى على جهازك فقط</div></div>`}
let mr=null,chunks=[],recStream=null;
function repaintMic(){const b=document.getElementById('micbox');if(b)b.outerHTML=micBtn()}
window.toggleRec=async()=>{if(st.rec){try{mr.stop()}catch(e){st.rec=false;repaintMic()}return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});recStream=stream;mr=new MediaRecorder(stream);chunks=[];mr.ondataavailable=e=>chunks.push(e.data);
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());recStream=null;if(st.myrec)URL.revokeObjectURL(st.myrec);st.myrec=URL.createObjectURL(new Blob(chunks,{type:mr.mimeType}));st.rec=false;st.deleted=false;st.recAyah=st.lastAyah;if(location.hash=='#/listen')R.listen();else location.hash='#/listen'};
  mr.start();st.rec=true;repaintMic()}catch(e){alert('لم يتم السماح بالميكروفون. يمكنك المتابعة بدونه.')}};
function cancelRec(){if(st.rec&&mr){mr.onstop=null;try{mr.stop()}catch(e){}}if(recStream){recStream.getTracks().forEach(t=>t.stop());recStream=null}st.rec=false}
window.deleteRec=()=>{if(st.prev){st.prev.pause();st.prev=null}if(st.myrec)URL.revokeObjectURL(st.myrec);st.myrec=null;st.deleted=true;R.listen()};
window.playMine=()=>{if(!st.myrec)return;if(st.prev)st.prev.pause();st.prev=new Audio(st.myrec);st.prev.play().catch(()=>{})};
// ---- silence sensing: lets the child say "I finished" by just stopping
async function openSense(){closeSense();st.senseFail=false;
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:qp.get('rawmic')?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();try{await ctx.resume()}catch(e){}
  const src=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=1024;src.connect(an);
  const buf=new Float32Array(an.fftSize),rms=()=>{an.getFloatTimeDomainData(buf);let t=0;for(let k=0;k<buf.length;k++)t+=buf[k]*buf[k];return Math.sqrt(t/buf.length)};
  st.sense={stream,ctx,an,rms};
  let sum=0,n=0;const t0=performance.now();while(performance.now()-t0<500){await new Promise(r=>setTimeout(r,50));sum+=rms();n++}
  st.floor=Math.max(0.002,sum/Math.max(1,n))}
 catch(e){st.sense=null;st.senseFail=true}}
function closeSense(){if(st.tick){clearInterval(st.tick);st.tick=null}const x=st.sense;st.sense=null;if(x){try{x.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{x.ctx.close()}catch(e){}}}
function turn(s,idx,i,rep,w){const fixed=(1200+w*350)*st.gapx,run=st.run;
 if(!st.sense){paintRun(s,idx,i,rep,'دورك الآن، رَدِّد');return sleep(fixed)}
 paintRun(s,idx,i,rep,'دورك الآن، رَدِّد',true);st.skip=false;
 return new Promise(res=>{const t0=performance.now();let spoke=false,voiced=0,last=0,sp0=0;const HOLD=1500,noSpeech=fixed*1.5+2500;
  const done=()=>{clearInterval(st.tick);st.tick=null;st.skip=false;res()};
  st.tick=setInterval(()=>{if(run.stop||!st.sense){clearInterval(st.tick);st.tick=null;return}
   const now=performance.now(),el=now-t0,r=st.sense.rms();st.floor=Math.min(st.floor*1.0005+1e-6,r);const thr=Math.max(0.012,st.floor*3);
   const lv=document.getElementById('lvf');if(lv)lv.style.width=Math.min(100,r/thr*45)+'%';
   st.dbg={r:+r.toFixed(4),thr:+thr.toFixed(4),spoke,voiced,el:Math.round(el)};if(el<350)return;
   if(r>thr){voiced+=50;last=now;if(voiced>=250&&!spoke){spoke=true;sp0=now}}else if(voiced>0&&!spoke)voiced=Math.max(0,voiced-25);
   if(st.skip||(spoke&&now-last>HOLD)||(spoke&&now-sp0>fixed*3+8000)||(!spoke&&el>noSpeech)||el>90000)done()},50)})}
window.pauseRun=()=>{if(st.run)st.run.stop=true;stopAll()};
R.listen=()=>{const s=st.cur||SUR(),i=st.lastAyah??0,has=!!st.myrec;
 app.innerHTML=head('استمع لنفسك','قارن بين الشيخ وصوتك',1)+`<div class="card" style="cursor:default;justify-content:center;margin-top:18px"><div class="q" style="font-size:26px;text-align:center">${s.ayat[i]} ﴿${ar(i+1)}﴾</div></div>
 <div class="card" style="cursor:default"><button class="pl" onclick="playOne(${i})">▶</button><b style="font-size:14px;margin-inline-start:auto">الشيخ</b></div>
 <div class="card" style="cursor:default;${has?'':'opacity:.5'}"><button class="pl" style="background:var(--coral)" ${has?'onclick="playMine()"':'disabled'}>▶</button><b style="font-size:14px;margin-inline-start:auto">${has?'صوتي':'لا يوجد تسجيل'}</b></div>
 ${has?`<div style="text-align:center;font-size:17px;font-weight:800;color:var(--teal);margin:14px">${gender()=='girl'?'ما شاء الله! استمعتِ لنفسكِ':'ما شاء الله! استمعتَ لنفسك'}</div>`:(st.deleted?'<div style="text-align:center;font-size:16px;font-weight:800;color:#777;margin:14px">تم حذف تسجيلك</div>':'')}
 ${micBtn()}
 <div class="chips" style="justify-content:center"><button class="chip" onclick="start()">أعِد الترديد</button>${has?`<button class="chip" onclick="deleteRec()">احذف تسجيلي</button>`:''}</div>
 <div style="flex:1"></div><div class="note">التسجيل يبقى في ذاكرة الهاتف المؤقتة فقط ويُحذف عند إغلاق التطبيق • لا رفع ولا مشاركة. التطبيق لا يحكم على صحة التلاوة: المعلّم هو من يصحّح.</div>`+nav('h')};
function nav(a){return `<nav class="nav"><a href="#/" class="${a=='h'?'on':''}">الرئيسية</a>${gOn()?`<a href="#/games" class="${a=='g'?'on':''}">الألعاب</a>`:''}<a href="#/parents" class="${a=='p'?'on':''}">ركن الأهل</a></nav>`}
function stars(n,t=3){return `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(t-n)}</i></span>`}
window.goBack=()=>{if(history.length>1)history.back();else location.hash='#/'};
function head(title,sub,back){return `<header class="top">${back?`<button class="back" onclick="goBack()">رجوع ›</button><button class="homeb" onclick="location.hash='#/'">⌂ الرئيسية</button>`:''}<img class="pf" src="face.jpg?v=15" alt=""><h1>${title}</h1><p>${sub||''}</p></header>`}
R.pick=()=>app.innerHTML=head('أهلًا بك!','مرة واحدة فقط، لتكون كلمات التشجيع مناسبة لك')+
 `<div style="height:20px"></div><button class="card" style="width:calc(100% - 28px);border:0;font-family:inherit" onclick="setG('boy')"><div class="t" style="text-align:center"><b style="font-size:22px">أنا ولد</b><small>تسمع: «أحسنتَ يا بطل»</small></div></button>
 <button class="card" style="width:calc(100% - 28px);border:0;font-family:inherit" onclick="setG('girl')"><div class="t" style="text-align:center"><b style="font-size:22px">أنا بنت</b><small>تسمعين: «أحسنتِ يا بطلة»</small></div></button>
 <div class="note">يُحفظ اختيارك على هذا الجهاز فقط. بدون اسم وبدون حساب.</div>`;
window.setG=g=>{S.set('gender',g);location.hash='#/'};
const JUZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const JN=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','عمّ'];
const jname=j=>j==30?'جزء عمّ':'الجزء '+JN[j-1];
function juzSurahs(j){const a=JUZ[j-1],b=(JUZ[j]||605)-1;return SURAHS.filter(s=>s.pg[0]<=b&&s.pg[1]>=a)}
function scard(s,prog){return `<div class="card" onclick="location.hash='#/s/${s.n}'"><div class="num">${ar(s.n)}</div><div class="t"><b>سورة ${s.name}</b><small>${ar(s.count)} آية${s.aud?' • بصوت الشيخ':' • الصوت قريبًا'}</small></div>${stars(Math.min(3,prog[s.n]?.stars||0))}</div>`}
window.setTab=t=>{st.tab=t;R.home()};
R.home=()=>{const prog=S.get('prog',{});const tab=st.tab||'amma';
 const g=gender()||'boy';
 const tabs=`<div class="tabs">${[['amma','جزء عمّ'],['juz','الأجزاء'],['all','كل السور']].map(([k,l])=>`<button class="tb ${tab==k?'on':''}" onclick="setTab('${k}')">${l}</button>`).join('')}</div>`;
 let body='';
 if(tab=='amma')body=`<div class="sec">جزء عمّ • ابدأ من هنا</div>`+SURAHS.filter(x=>x.n>=78).map(x=>scard(x,prog)).join('');
 else if(tab=='juz')body=`<div class="sec">اختر الجزء</div><div class="jgrid">${JUZ.map((_,k)=>`<button class="jt ${k==29?'amma':''}" onclick="location.hash='#/j/${k+1}'"><b>${ar(k+1)}</b><small>${k==29?'جزء عمّ':'الجزء '+JN[k]}</small></button>`).join('')}</div>`;
 else body=`<div class="sec">سور القرآن الكريم (١١٤)</div>`+SURAHS.map(x=>scard(x,prog)).join('');
 app.innerHTML=`<header class="kid"><div class="hero"><img class="frame" src="face.jpg?v=15" alt=""><div class="tx"><h1>المصحف المعلم للأطفال</h1><b style="font-size:13px;color:#444">للشيخ محمد إبراهيم السكندري</b><small>تطبيق تابع لمركز الحكمة وموقعه</small></div></div></header><div class="runbox" style="margin-top:6px"><img class="mas" src="${g}.jpg" alt=""><div class="bubble">${g=='boy'?'يلا يا بطل، نحفظ سورة جديدة!':'يلا يا بطلة، نحفظ سورة جديدة!'}</div></div>`+tabs+body+`<div style="flex:1"></div><div style="text-align:center;font-size:10px;color:#888;margin:10px 16px">© جميع الحقوق محفوظة لمركز الحكمة وموقعه</div><div style="text-align:center;font-size:10px;color:#888;margin:0 16px 10px;line-height:1.7">شكرًا لمجمع الملك فهد لطباعة المصحف الشريف (نص المصحف وخطوطه)<br>Quran data provided by Quran Foundation (quran.com)</div>`+nav('h')};
R.juz=j=>{j=+j;const prog=S.get('prog',{});app.innerHTML=head(jname(j),'اختر السورة',1)+juzSurahs(j).map(x=>scard(x,prog)).join('')+`<div style="flex:1"></div>`+nav('h')};
const FL={},LD={};
function fontFor(p){if(FL[p])return FL[p];const loc=[582,583,599,603].includes(p),url=loc?`p${p}.woff2`:`https://verses.quran.foundation/fonts/quran/hafs/v2/woff2/p${p}.woff2`;
 let f;try{f=new FontFace('p'+p,`url(${url})`);document.fonts.add(f)}catch(e){return Promise.resolve()}
 return FL[p]=Promise.race([f.load(),new Promise(r=>setTimeout(r,7000))]).catch(()=>{delete FL[p];try{document.fonts.delete(f)}catch(_){}})}
function loadScript(src){if(LD[src])return LD[src];return LD[src]=new Promise((ok,no)=>{const e=document.createElement('script');e.src=src+'?v=15';e.onload=ok;e.onerror=()=>{delete LD[src];no(new Error(src))};document.head.appendChild(e)})}
async function ensure(n){const s=SURAHS.find(x=>x.n==n);if(!s||s.vp)return s;const ps=[];if(!s.ayat)ps.push(loadScript(`t${n}.js`));const k0=Math.floor((s.pg[0]-1)/20),k1=Math.floor((s.pg[1]-1)/20);for(let k=k0;k<=k1;k++)ps.push(loadScript(`m${k}.js`));
 await Promise.all(ps);if(!s.ayat)s.ayat=TX[n];s.vp={};for(let p=s.pg[0];p<=s.pg[1];p++)for(const o of MP[p]||[])if(o.w)for(const w of o.w){const [a,b]=w[0].split(':').map(Number);if(a==n&&!(b-1 in s.vp))s.vp[b-1]=p}return s}
R.surah=async n=>{n=+n;const s0=SURAHS.find(x=>x.n==n);st.cur=s0;
 if(!s0.vp){app.innerHTML=head('سورة '+s0.name,'جارٍ التحميل…',1)+'<div class="note" style="margin-top:40px">جارٍ تحميل صفحات السورة…</div>'+nav('h')}
 let s;try{s=await ensure(n)}catch(e){console.log('ENSURE',e&&e.message);app.innerHTML=head('سورة '+s0.name,'',1)+'<div class="note" style="margin-top:30px">تعذّر تحميل السورة. تأكد من الإنترنت وحاول مرة أخرى. السور التي فتحتها من قبل تعمل بدون إنترنت.</div><button class="btn teal" onclick="R.surah('+n+')">حاول مرة أخرى</button>'+nav('h');return}
 if(location.hash!='#/s/'+n)return;
 if(st.pgFor!=n){st.pg=s.pg[0];st.pgFor=n;st.sel=new Set([0])}
 await Promise.all(pgs(s).map(fontFor));
 app.innerHTML=head('سورة '+s.name,'اختر الآيات من الأعلى • ▶ للاستماع',1)+
 `<div id="mpw">${mpHTML(s,st.playing,st.sel,true)}</div>`+repPanel(s)+dlPanel(s)+
 `<div style="flex:1"></div>`+nav('h')};
function pgs(s,only){const [a,b]=s.pg;if(only!=null)return [s.vp[only]||a];if(b-a<3){const r=[];for(let p=a;p<=b;p++)r.push(p);return r}return [st.pg]}
function isLong(s){return s.pg[1]-s.pg[0]>=3}
function mpLines(p,cur,sel,n,tap){const L=MP[p]||[];return (p==1&&n==1?'<div class="mh">سورة الفاتحة</div>':'')+L.map((o,k)=>{if(o.h){const nx=L[k+1];return nx&&nx.w&&+nx.w[0][0].split(':')[0]==n?`<div class="mh">سورة ${o.h}</div>${o.b?`<div class="mb">${BISM}</div>`:''}`:''}
 if(!o.w.some(w=>+w[0].split(':')[0]==n))return '';
 return `<div class="ml">${o.w.map(([k,c,end])=>{const [sn,vn]=k.split(':').map(Number),mine=sn==n,i=vn-1;return `<span class="mw ${mine?'v':''} ${mine&&sel&&sel.has(i)?'sel':''} ${mine&&cur===i?'now':''}" ${mine?`data-i="${i}"`:''} ${mine&&tap?`onclick="playOne(${i})"`:''} style="font-family:p${p}">${c}</span>`}).join('')}</div>`}).join('')}
function mpHTML(s,cur,sel,tap,only){const ps=pgs(s,only);let h=`<div class="mpage"><div class="minner">${ps.map(p=>mpLines(p,cur,sel,s.n,tap)).join('')}</div></div>`;
 if(only==null&&isLong(s)){const k=st.pg-s.pg[0]+1,t=s.pg[1]-s.pg[0]+1;h+=`<div class="pager"><button onclick="goPg(-1)" ${st.pg<=s.pg[0]?'disabled':''}>→ السابقة</button><span>صفحة ${ar(st.pg)} <small>(${ar(k)} من ${ar(t)})</small></span><button onclick="goPg(1)" ${st.pg>=s.pg[1]?'disabled':''}>التالية ←</button></div>`}
 return h}
function mushafPage(s,cur,sel,tap,only){return mpHTML(s,cur,sel,tap,only)}
window.goPg=async d=>{const s=st.cur;st.pg=Math.max(s.pg[0],Math.min(s.pg[1],st.pg+d));await fontFor(st.pg);const w=$('#mpw');if(w)w.innerHTML=mpHTML(s,st.playing,st.sel,true)};
const HAS_AUD=n=>n==99||n==110;
function dlPanel(s){if(s.noaudio)return `<div class="dlbox soft"><div class="dlr"><span class="dli">♡</span><div class="dlt"><b>الصوت قادم قريبًا بصوت الشيخ</b><small>الآن تقدر تقرأ السورة وتتابع الآيات وتكرّرها كما تحب</small></div></div></div>`;const d=S.get('dl'+s.n,0);
 return `<div class="dlbox" id="dlbox"><div class="dlr"><span class="dli">${d?'✔':'⬇'}</span><div class="dlt"><b>${d?'السورة محمّلة':'تحميل السورة بدون إنترنت'}</b><small id="dlsm">${d?'الصوت يعمل الآن بدون إنترنت':'اضغط لحفظ كل آيات السورة الصوتية على جهازك'}</small></div></div><div class="dlbar"><i id="dlfill" style="width:${d?100:0}%"></i></div>${d?'':`<button class="btn teal" id="dlbtn" onclick="dlSurah(${s.n})">تحميل السورة</button>`}</div>`}
window.dlSurah=async n=>{const s=SURAHS.find(x=>x.n==n),b=$('#dlbtn');if(b){b.disabled=true;b.style.opacity='.6'}
 if(!window.caches){$('#dlsm').textContent='هذا المتصفح لا يدعم الحفظ';return}
 try{const c=await caches.open('hikma-audio');let k=0;for(let i=0;i<s.ayat.length;i++){const u=new URL(audSrc(n,i),location.href).href;if(!(await c.match(u))){const r=await fetch(u,{cache:'reload'});if(!r.ok)throw 0;await c.put(u,r)}k++;$('#dlsm').textContent='جارٍ التحميل: '+ar(k)+' من '+ar(s.ayat.length);$('#dlfill').style.width=Math.round(k/s.ayat.length*100)+'%'}
  S.set('dl'+n,1);R.surah(n)}catch(e){$('#dlsm').textContent='تعذّر التحميل، تأكد من الإنترنت وحاول مرة أخرى';if(b){b.disabled=false;b.style.opacity='1'}}};
function repPanel(s){if(!st.sel.size||[...st.sel].some(i=>i>=s.ayat.length))st.sel=new Set([0]);const ix=[...st.sel].sort((a,b)=>a-b),f=ix[0],t=ix[ix.length-1],o=v=>s.ayat.map((_,i)=>`<option value="${i}" ${i==v?'selected':''}>${ar(i+1)}</option>`).join('');
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex"><svg class="rsv" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span><b>التكرار</b><small>اختر من أي آية إلى أي آية</small></div><div class="rr"><label>من الآية<select id="rf" onchange="setRange()">${o(f)}</select></label><label>إلى الآية<select id="rt" onchange="setRange()">${o(t)}</select></label></div><button class="btn" onclick="location.hash='#/setup'"><span style="display:inline-flex;vertical-align:middle;margin-left:8px"><svg class="rsv" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span>ردّد ${f==t?'الآية '+ar(f+1):'الآيات '+ar(f+1)+' إلى '+ar(t+1)}</button></div>`}
window.setRange=()=>{let f=+$('#rf').value,t=+$('#rt').value;if(t<f)t=f;st.sel=new Set();for(let i=f;i<=t;i++)st.sel.add(i);R.surah(st.cur.n)};
window.tog=i=>{if(st.sel.has(i)&&st.sel.size>1)st.sel.delete(i);else st.sel.add(i);R.surah(st.cur.n)};
R.setup=()=>{const idx=[...st.sel].sort((a,b)=>a-b);
 app.innerHTML=head('إعدادات الترديد',idx.length?`من الآية ${ar(idx[0]+1)} إلى ${ar(idx[idx.length-1]+1)}`:'',1)+
 `<div class="sec">كم مرة نردّد؟</div><div class="chips">${[3,5,10,20].map(c=>`<button class="chip ${st.count==c?'on':''}" onclick="st.count=${c};R.setup()">${ar(c)}</button>`).join('')}</div>
 <div class="sec">وقفة الترديد (بعد قراءة الشيخ)</div><div class="chips">${[[1,'وقفة الشيخ'],[1.6,'وقفة أطول'],[2.4,'وقفة طويلة']].map(([g,l])=>`<button class="chip ${st.gapx==g?'on':''}" onclick="st.gapx=${g};R.setup()">${l}</button>`).join('')}</div>
 <div class="sec">ماذا أسمع؟</div><div class="chips">${[['both','الشيخ ثم أنا أردّد'],['only','الشيخ فقط']].map(([m,l])=>`<button class="chip ${st.mode==m?'on':''}" onclick="st.mode='${m}';R.setup()">${l}</button>`).join('')}</div>
 ${micOn()&&st.mode=='both'?`<div class="sec">متى ننتقل للآية التالية؟</div><div class="chips">${[[true,'لما أسكت (بالميكروفون)'],[false,'بعد وقفة ثابتة']].map(([v,l])=>`<button class="chip ${S.get('auto',true)==v?'on':''}" onclick="S.set('auto',${v});R.setup()">${l}</button>`).join('')}</div><div class="note">نسمعك بالميكروفون لنعرف أنك خلصت لما تسكت. الصوت لا يُسجَّل ولا يُرفع.</div>`:''}
 <div style="flex:1"></div><button class="btn" onclick="start()">ابدأ الترديد ▶</button>`+nav('h')};
// ---- audio engine (placeholder timing until real recordings exist)
let aud=null,timer=null;
const AUDV=1,AUDVS={};function audSrc(sn,i){return `a${sn}-${i+1}.mp3?r=${AUDVS[sn]||AUDV}`}
function playAyah(sn,i,words){return new Promise(res=>{let done=false;const fin=()=>{if(!done){done=true;res()}};
 if(SURAHS.find(x=>x.n==sn).noaudio){timer=setTimeout(fin,(1200+words*350)/(window.SPEED||1));return}
 const a=new Audio(audSrc(sn,i));aud=a;a.onended=fin;a.onerror=()=>{timer=setTimeout(fin,(1200+words*350)/(window.SPEED||1))};a.play().catch(()=>{timer=setTimeout(fin,(1200+words*350)/(window.SPEED||1))});
 a.onloadedmetadata=()=>{a.dataset.d=a.duration*1000}})}
function stopAll(){if(aud){aud.pause();aud=null}clearTimeout(timer);if(st.tick){clearInterval(st.tick);st.tick=null}if(st.run)st.run.stop=true}
const sleep=ms=>new Promise(r=>{timer=setTimeout(r,ms/(window.SPEED||1))});
window.playOne=async i=>{stopAll();const s=st.cur;mark(i);await playAyah(s.n,i,s.ayat[i].split(' ').length);mark(-1)};
async function mark(i){st.playing=i>=0?i:undefined;document.querySelectorAll('.mw.now').forEach(e=>e.classList.remove('now'));if(i<0)return;const c=st.cur,w=$('#mpw');
 if(w&&isLong(c)&&c.vp[i]&&c.vp[i]!=st.pg){st.pg=c.vp[i];await fontFor(st.pg);w.innerHTML=mpHTML(c,st.playing,st.sel,true)}
 const l=document.querySelectorAll(`.mw[data-i="${i}"]`);l.forEach(e=>e.classList.add('now'));if(l[0])l[0].scrollIntoView({block:'center',behavior:'smooth'})}
window.start=async()=>{stopAll();const s=st.cur,idx=[...st.sel].sort((a,b)=>a-b);st.starting=true;
 if(st.mode=='both'&&S.get('auto',true)&&micOn())await openSense();else closeSense();
 if(location.hash!='#/run'){location.hash='#/run';await new Promise(r=>setTimeout(r,60))}
 await Promise.all(idx.map(i=>fontFor(s.vp[i])));const run=st.run={stop:false};st.starting=false;
 for(let rep=1;rep<=st.count&&!run.stop;rep++){
  for(const i of idx){if(run.stop)return;paintRun(s,idx,i,rep,s.noaudio?'تابِع الآية…':'يقرأ الشيخ…');const w=s.ayat[i].split(' ').length;
   await playAyah(s.n,i,w);if(run.stop)return;
   if(st.mode=='both'){await turn(s,idx,i,rep,w)}}}
 if(!run.stop){const p=S.get('prog',{});const o=p[s.n]||{stars:0,ayat:[]};o.stars=Math.min(3,o.stars+1);o.ayat=[...new Set([...o.ayat,...idx])];p[s.n]=o;S.set('prog',p);S.set('gs',s.n);
  const d=S.get('days',[]);const t=new Date().toISOString().slice(0,10);if(!d.includes(t))S.set('days',[...d,t]);
  const gain=earn(20*idx.length);st.last={n:idx.length,rep:st.count,gain};location.hash='#/praise'}};
function paintRun(s,idx,i,rep,msg,auto){st.lastAyah=i;if(location.hash!='#/run')return;const tot=st.count*idx.length,done=(rep-1)*idx.length+idx.indexOf(i);
 app.innerHTML=head('الترديد',`المرة ${ar(rep)} من ${ar(st.count)}`)+`<div style="margin-top:8px;max-height:27vh;overflow:auto">${mpHTML(s,i,new Set(idx),false,i)}</div>
 <div class="runbox"><img class="mas" src="${gender()||'boy'}.jpg" alt=""><div class="bubble">${msg}</div></div><div class="bar"><div style="width:${done/tot*100}%"></div></div><div style="flex:1"></div>
 ${auto?'<div class="lvbar"><i id="lvf"></i></div><div class="autot">نكمل تلقائيًا لما تسكت</div>':''}${st.senseFail&&msg.startsWith('دورك')?'<div class="note">لم نستطع تشغيل الميكروفون، سننتقل بوقت ثابت</div>':''}<div class="runctl">${auto?'<button class="btn teal" onclick="st.skip=true">خلصت ✓</button>':''}${micOn()&&(msg.startsWith('دورك')||st.rec)?micBtn():''}</div><div style="flex:1"></div>${s.noaudio?'<div class="note">الصوت قادم قريبًا بصوت الشيخ</div>':''}${st.myrec?`<button class="btn teal" onclick="pauseRun();location.hash='#/listen'">استمع لنفسك</button>`:''}<button class="btn white" onclick="stopAll();goBack()">إيقاف</button>`+nav('h');const nw=document.querySelector('.mw.now');if(nw)nw.scrollIntoView({block:'nearest'})}
R.run=()=>{if(!st.starting&&(!st.run||st.run.stop))location.hash='#/'};
R.praise=()=>{const g=gender()||'boy',P=PRAISE[g],l=st.last||{n:2,rep:5};
 app.innerHTML=`<div class="praise" style="background:${g=='boy'?'#FFF1C9':'#FFE9EC'}"><div style="height:24px"></div><div class="pop"><span class="star">★</span><span class="star">★</span><span class="star">★</span></div>
 <img class="pop" src="${g}.jpg" alt=""><div class="big pop" style="color:${g=='boy'?'#F26B4F':'#7E57C2'}">${P.h}</div>
 <div style="font-size:17px;margin:8px 20px;color:#444">${P.s(ar(l.rep)+' مرات')}</div>${l.gain?`<div class="note" style="background:#fff">كسبتَ ${fmt(l.gain)} وقت لعب ★</div>`:''}<div style="flex:1"></div>
 <button class="btn teal" onclick="location.hash='#/s/${st.cur?.n||78}'">الآيات التالية</button><button class="btn white" onclick="start()">${P.again}</button><div style="height:8px"></div>${nav('h')}</div>`};
R.parents=()=>{const p=S.get('prog',{}),d=S.get('days',[]);
 app.innerHTML=head('ركن الأهل','متابعة بسيطة • بدون حساب • بدون إعلانات')+`<div class="sec">التقدّم</div>
 ${(SURAHS.filter(x=>p[x.n]).length?'':'<div class="note">ابدأ بسورة وردّد آياتها لتظهر هنا</div>')+SURAHS.filter(x=>p[x.n]).map(x=>{const o=p[x.n];return `<div class="card"><div class="t"><b>سورة ${x.name}</b><small>${ar(o?.ayat.length||0)} من ${ar(x.count)} آية تم ترديدها</small></div>${stars(o?.stars||0)}</div>`}).join('')}
 <div class="sec">أيام الحفظ</div><div class="card"><div class="t"><b>${ar(d.length)} يومًا</b></div></div>
 <div class="sec">اسم الطفل</div><div class="chips"><button class="chip ${gender()=='boy'?'on':''}" onclick="setG('boy')">ولد</button><button class="chip ${gender()=='girl'?'on':''}" onclick="setG('girl')">بنت</button></div>
 <div class="sec">الألعاب</div><div class="chips"><button class="chip ${gOn()?'on':''}" onclick="S.set('games',true);R.parents()">مفعّلة</button><button class="chip ${!gOn()?'on':''}" onclick="S.set('games',false);R.parents()">متوقفة</button></div><div class="sec">تسجيل صوت الطفل (الميكروفون)</div><div class="chips"><button class="chip ${S.get('mic',true)?'on':''}" onclick="S.set('mic',true);R.parents()">مفعّل</button><button class="chip ${!S.get('mic',true)?'on':''}" onclick="S.set('mic',false);R.parents()">متوقف</button></div><div class="sec">عمر الطفل (لمستوى الأسئلة)</div><div class="chips">${[[2,'٥-٦'],[3,'٧-٩'],[4,'١٠+']].map(([c,l])=>`<button class="chip ${S.get('lvl',3)==c?'on':''}" onclick="S.set('lvl',${c});R.parents()">${l}</button>`).join('')}</div><div class="sec">عن التطبيق</div><div class="card" style="cursor:default"><div class="t"><b>المصحف المعلم للأطفال</b><small>للشيخ محمد إبراهيم السكندري • تطبيق تابع لمركز الحكمة وموقعه (alhikma-center.github.io)<br>تسجيلات بصوت الشيخ محمد إبراهيم • حلقات أونلاين وفي البيت كمان أينما كنت<br>التطبيق مجاني، بلا إعلانات، يعمل بدون إنترنت بعد أول فتح. لا نجمع أي بيانات.<br>© جميع الحقوق محفوظة لمركز الحكمة وموقعه.</small></div></div>`+nav('p')};
const SUR=()=>SURAHS.find(x=>x.n==S.get('gs',78))||SURAHS[0];
const fe=(x)=>x
function bank(){return `<div class="card" style="background:#FFF1C9;cursor:default"><div class="num" style="background:var(--sun)">★</div><div class="t"><b>رصيدك: ${fmt(S.get('bal',0))} لعب</b><small>كل آية ترددها = ٢٠ ثانية (حتى ٣ دقائق في اليوم)</small></div></div><div class="bar" style="margin:4px 30px"><div style="width:${Math.min(100,S.get('bal',0)/180*100)}%;background:var(--sun)"></div></div>`}
R.games=()=>{const L=learned(),can=L.length>=1&&S.get('bal',0)>0;
 const g=(ic,col,t,sub,go,ok)=>`<div class="card ${ok?'':'lock'}" ${ok?`onclick="${go}"`:''}><div class="num" style="background:${col};color:#fff;font-size:22px">${ic}</div><div class="t"><b>${t}</b><small>${sub}</small></div></div>`;
 app.innerHTML=head('ركن الألعاب',L.length?'ألعاب من الآيات التي حفظتَها':'رَدِّد آيات أولًا لتفتح الألعاب')+bank()+`<div class="sec">اختر لعبة</div>`+
 g('؟','#1F8A8A','أكمل الآية','الكلمة الناقصة في آخر الآية',"startGame('quiz')",can)+g('⇅','#F26B4F','رتّب الآيات','رتّب الآيات المتتالية',"startGame('order')",can&&L.length>=2)+g('✿','#43A047','حديقة النور',`في حديقتك ${ar(L.length)} شجرة`,"location.hash='#/garden'",L.length>0)+
 (S.get('bal',0)<=0?'<div class="note">انتهى رصيد اللعب. رَدِّد آيات جديدة لتكسب وقتًا</div>':'')+`<div style="flex:1"></div><div style="text-align:center;font-size:11px;color:#777;margin:6px 20px">لا نقاط تُسحب منك أبدًا • بلا مؤقّت ضاغط • بلا مقارنة مع غيرك</div>`+nav('g')};
function tree(c){return `<svg width="64" height="76" viewBox="0 0 64 76"><rect x="27" y="46" width="10" height="26" rx="3" fill="#8D6E63"/><rect x="8" y="6" width="48" height="46" rx="20" fill="${c}"/><rect x="18" y="14" width="14" height="10" rx="5" fill="#fff" opacity=".25"/></svg>`}
R.garden=()=>{const L=learned(),cols=['#43A047','#2E9E6B','#66BB6A','#7CB342'];
 app.innerHTML=head('حديقة النور','كل آية حفظتَها شجرة',1)+`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:18px 14px;background:linear-gradient(#DFF3F0,#EFE6CF 60%);margin:14px;border-radius:22px;min-height:300px;align-content:start">${L.map((x,i)=>`<div style="text-align:center" class="pop">${tree(cols[i%4])}<div style="font-size:11px;color:#555;margin-top:-6px">${ar(x+1)}</div></div>`).join('')}</div><div class="note">${ar(L.length)} شجرة من ${ar(SUR().ayat.length)} • سورة النبأ</div>`+nav('g')};
const G={};
window.startGame=k=>{G.k=k;G.t0=Date.now();G.n=0;nextQ()};
function charge(){const d=Math.round((Date.now()-G.t0)/1000);S.set('bal',Math.max(0,S.get('bal',0)-d));G.t0=Date.now()}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function nextQ(){charge();if(S.get('bal',0)<=0&&G.n>0)return endGame();G.n++;location.hash='#/play';G.k=='quiz'?quiz():order()}
function endGame(){location.hash='#/games'}
function lastW(a){const w=a.split(' ');return w[w.length-1]}
const noB=t=>t.startsWith('بِسْمِ')?t.split(' ').slice(4).join(' '):t;
function quiz(){const A=SUR().ayat,L0=learned(),L=L0.filter(k=>noB(A[k]).split(' ').length>1),i=G.fix??L[Math.floor(Math.random()*L.length)],a=noB(A[i]),w=a.split(' '),ans=w.pop(),pre=w.join(' ');
 const lvl=S.get('lvl',3),pool=[...new Set(A.map(lastW).filter(x=>x!=ans))];const opts=shuffle([ans,...shuffle(pool).slice(0,lvl-1)]);G.ans=ans;G.i=i;
 app.innerHTML=head('أكمل الآية','سورة '+SUR().name,0)+`<div style="height:26px"></div><div class="q" style="text-align:center;font-size:30px">${pre} <span id="bl" style="display:inline-block;min-width:110px;border-bottom:4px dashed var(--coral);color:var(--teal)">&nbsp;</span></div>
 <div id="fb" style="text-align:center;font-weight:800;color:var(--teal);margin:12px;min-height:26px"></div>`+opts.map(o=>`<div class="ay" style="justify-content:center;cursor:pointer" onclick="pick(this,'${o}')"><div class="q" style="flex:none">${o}</div></div>`).join('')+`<div style="flex:1"></div><div id="nx"></div><button class="btn white" onclick="charge();location.hash='#/games'">خروج</button>`+nav('g')}
window.pick=(el,o)=>{if(o==G.ans){el.style.background='#DDF1EE';el.style.outline='3px solid var(--teal)';$('#bl').textContent=G.ans;$('#fb').textContent=(gender()=='girl'?'أحسنتِ! هذا هو الصواب':'أحسنتَ! هذا هو الصواب');$('#nx').innerHTML='<button class="btn teal" onclick="nextQ()">التالي</button>'}else{el.style.opacity=.35;$('#fb').textContent='حاول مرة أخرى'}}
function order(){const L=learned(),A=SUR().ayat;let st0=Math.max(0,L.length-3);const seq=L.slice(L.length>3?Math.floor(Math.random()*(L.length-2)):0).slice(0,3);G.seq=seq;G.pos=0;G.sh=shuffle(seq);if(G.sh.join()==seq.join()&&seq.length>1)G.sh.reverse();paintOrder()}
function paintOrder(){const A=SUR().ayat;
 app.innerHTML=head('رتّب الآيات','اضغط الآية التي تأتي بعد ذلك',0)+`<div style="height:10px"></div>`+G.seq.map((x,k)=>`<div class="ay" style="${k<G.pos?'background:#DDF1EE':'outline:3px dashed var(--coral)'};justify-content:center"><div class="q" style="flex:none;font-size:21px">${k<G.pos?A[x]+' ﴿'+ar(x+1)+'﴾':'؟'}</div></div>`).join('')+`<div class="sec">الآيات المبعثرة</div>`+
 G.sh.filter(x=>!G.seq.slice(0,G.pos).includes(x)).map(x=>`<div class="ay" style="justify-content:center;cursor:pointer" onclick="place(${x},this)"><div class="q" style="flex:none;font-size:20px">${noB(A[x])}</div></div>`).join('')+`<div class="note">${G.pos==G.seq.length?(gender()=='girl'?'أحسنتِ! الترتيب صحيح':'أحسنتَ! الترتيب صحيح'):'إن أخطأتَ تعود الآية مكانها، جرّب مرة أخرى'}</div><div style="flex:1"></div>${G.pos==G.seq.length?'<button class="btn teal" onclick="nextQ()">التالي</button>':''}<button class="btn white" onclick="charge();location.hash=\'#/games\'">خروج</button>`+nav('g')}
window.place=(x,el)=>{if(x==G.seq[G.pos]){G.pos++;paintOrder()}else{el.style.opacity=.35;setTimeout(()=>el&&(el.style.opacity=1),600)}}
R.play=()=>{if(!G.k)location.hash='#/games'};
R.splash=()=>{app.innerHTML=`<div style="min-height:100vh;background:#3b2a1d;display:flex;flex-direction:column"><img src="${window.LANG=='en'?'cover-en':'cover'}.jpg?v=15" alt="المصحف المعلم للأطفال" style="width:100%;display:block"><div style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:6px 0 10px;background:linear-gradient(#5a3f2a,#3b2a1d)"><button class="btn" style="margin:6px 24px;width:calc(100% - 48px)" onclick="sessionStorage.setItem('splash','1');route()">ابدأ ▶</button><div style="text-align:center;color:#fff3d6;font-size:14px;font-weight:700;margin:8px 20px 0;line-height:1.7">✔ السور التي فتحتَها من قبل تعمل بدون إنترنت<br><span style="font-weight:400;font-size:12px;color:#d9c7ac">ويمكنك تحميل الصوت من داخل السورة عند توفره</span></div><div style="text-align:center;color:#d9c7ac;font-size:11px;margin-top:6px">تطبيق تابع لمركز الحكمة وموقعه • © جميع الحقوق محفوظة</div></div></div>`};
async function route(){stopAll();{const hh=location.hash||'#/';if(hh!='#/run'&&!st.starting)closeSense();if(hh!='#/run'&&hh!='#/listen')cancelRec()}if(!sessionStorage.getItem('splash')&&!qp.get('skip')&&!location.hash.startsWith('#/s'))return R.splash();const h=location.hash||'#/';if(!gender()&&!h.startsWith('#/praise'))return R.pick();
 const m=h.match(/^#\/s\/(\d+)/);if(m)return R.surah(m[1]);
 const mj=h.match(/^#\/j\/(\d+)/);if(mj)return R.juz(mj[1]);
 if(/^#\/(setup|run|praise|listen|games|garden|play)/.test(h)){try{await Promise.all([ensure(S.get('gs',78)),st.cur&&ensure(st.cur.n)])}catch(e){}}
 if(h=='#/setup')return R.setup();if(h=='#/run')return R.run();if(h=='#/praise')return R.praise();if(h=='#/parents')return R.parents();if(h=='#/listen')return R.listen();if(h=='#/games'&&gOn())return R.games();if(h=='#/garden')return R.garden();if(h=='#/play')return R.play();R.home()}
addEventListener('hashchange',route);
if(qp.get('demo')=='listen'){st.lastAyah=0;st.myrec='x';location.hash='#/listen'}
if(qp.get('demo')=='mic'){window.MediaRecorder=window.MediaRecorder||function(){};navigator.mediaDevices=navigator.mediaDevices||{};st.sel=new Set([0,1]);st.count=5;setTimeout(()=>{start()},100)}
if(qp.get('demo')=='quiz'){G.k='quiz';G.t0=Date.now();G.fix=5;G.n=1;location.hash='#/play';quiz()}
if(qp.get('demo')=='order'){G.k='order';G.t0=Date.now();location.hash='#/play';order();G.pos=1;G.sh=shuffle(G.seq);paintOrder()}
if(qp.get('demo')){st.cur=SURAHS.find(x=>x.n==78);if(qp.get('demo')=='sel'){st.sel=new Set([0,1])}if(qp.get('demo')=='setup'){st.sel=new Set([0,1])}if(qp.get('demo')=='run'){st.sel=new Set([0,1]);st.count=5;setTimeout(()=>{start()},100)}}
Promise.race([fetch('audio.json',{cache:'no-store'}).then(r=>r.json()),new Promise((_,no)=>setTimeout(no,2500))]).then(j=>{for(const [n,o] of Object.entries(j.s||{})){const x=SURAHS.find(y=>y.n==+n);if(x){delete x.noaudio;x.aud=true;AUDVS[+n]=o.v||1}}}).catch(()=>{}).then(()=>route());
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js?v=21',{updateViaCache:'none'}).catch(()=>{});
if(qp.get('pre')){st.sel=new Set([0,1])}
if(qp.get('run')){st.cur=SURAHS.find(x=>x.n==qp.get('run'));st.sel=new Set([0,1,2]);st.count=3;setTimeout(()=>start(),150)}
