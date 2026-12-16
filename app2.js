const R={};
const $=s=>document.querySelector(s), app=$('#app');
const S={get(k,d){try{return JSON.parse(localStorage.getItem('hk_'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('hk_'+k,JSON.stringify(v))}};
const qp=new URLSearchParams(location.search); if(qp.get('g'))S.set('gender',qp.get('g'));
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
if(qp.get('seed')){S.set('prog',{78:{stars:2,ayat:[0,1,2,3,4,5]},99:{stars:1,ayat:[0,1,2]}});S.set('bal',60);S.set('earn',{d:new Date().toISOString().slice(0,10),s:60})}
if(qp.get('off'))S.set('games',false);
let st={sel:new Set(),count:1,gapx:1,mode:'both',run:null,autoStop:true};
const gender=()=>S.get('gender',null);
const PRAISE={boy:{h:'أحسنتَ يا بطل!',s:n=>`ما شاء الله، رددتَ الآيات ${n}`,again:'أعِد المحاولة يا بطل'},girl:{h:'أحسنتِ يا بطلة!',s:n=>`ما شاء الله، رددتِ الآيات ${n}`,again:'أعِدي المحاولة يا بطلة'}};
function gOn(){return S.get('games',true)}
function earn(sec){if(!gOn())return 0;const t=new Date().toISOString().slice(0,10);let e=S.get('earn',{d:t,s:0});if(e.d!=t)e={d:t,s:0};const g=Math.max(0,Math.min(sec,180-e.s));e.s+=g;S.set('earn',e);S.set('bal',S.get('bal',0)+g);return g}
function learned(){return (S.get('prog',{})[S.get('gs',78)]||{ayat:[]}).ayat.slice().sort((a,b)=>a-b)}
function fmt(sec){const m=Math.floor(sec/60),r=sec%60;return m?`${ar(m)} د${r?' و'+ar(r)+' ث':''}`:`${ar(r)} ث`}

/* ================= v22: stars, daily goal, download-all ================= */
const todayStr=()=>new Date().toISOString().slice(0,10);
function starToday(){const t=todayStr();let x=S.get('sd',{d:t,s:0});if(!x||x.d!=t)x={d:t,s:0};return x}
const goalN=()=>S.get('goal',10)||10;
function addStars(n){if(!n)return starToday().s;const t=todayStr(),x=starToday();x.s+=n;S.set('sd',x);S.set('stars',(S.get('stars',0)||0)+n);
 const h=S.get('hist',{});h[t]=(h[t]||0)+n;S.set('hist',h);if(x.s>(S.get('bestDay',0)||0))S.set('bestDay',x.s);return x.s}
const starsTotal=()=>S.get('stars',0)||0;
function goalCard(){const x=starToday(),g=goalN(),p=Math.min(100,Math.round(x.s/g*100));
 return `<div class="goalcard"><div class="gr"><span class="gst">★</span><div class="gt"><b>هدف اليوم: ${ar(Math.min(x.s,g))} من ${ar(g)} نجوم</b><small>${x.s>=g?'وصلت هدف اليوم، ما شاء الله!':'النجوم اللي جمعتها تفضل معاك دايمًا'}</small></div></div><div class="gbar"><i style="width:${p}%"></i></div></div>`}
function audioSurahs(){return SURAHS.filter(s=>s.aud&&s.ayat&&s.ayat.length)}
function dlRow(){const L=audioSurahs();if(!L.length)return '';
 const tot=L.reduce((a,s)=>a+s.ayat.length,0),d=S.get('dlall',{n:0,mb:0});
 if(d.n>=tot)return `<div class="dlrow"><span class="dli">✔</span><div class="dlt"><b>أصوات جزء عمّ محمّلة</b><small>الصوت يعمل الآن بدون إنترنت</small></div></div>`;
 return `<div class="dlrow"><span class="dli">⬇</span><div class="dlt"><b>تحميل أصوات جزء عمّ</b><small id="dasm">المحفوظ ${ar(d.n)} من ${ar(tot)} مقطع${d.mb?' • '+ar(d.mb)+' ميجا':''}</small></div><button class="chip on" id="dabtn" onclick="dlAll()">حمّل</button></div><div class="dlbar" style="margin:4px 18px 0"><i id="dafill" style="width:${Math.round(d.n/tot*100)}%"></i></div>`}
function dlAllPanel(){const L=audioSurahs();
 if(!L.length)return `<div class="dlbox soft"><div class="dlr"><span class="dli">♡</span><div class="dlt"><b>أصوات جزء عمّ</b><small>تسجيلات الشيخ لسه بتتسجل. أول ما تجهز هتلاقي هنا زرار واحد يحمّل أصوات جزء عمّ كلها على الجهاز وتشتغل بدون إنترنت</small></div></div></div>`;
 const tot=L.reduce((a,s)=>a+s.ayat.length,0),d=S.get('dlall',{n:0,mb:0});
 return `<div class="dlbox" id="dlall"><div class="dlr"><span class="dli">${d.n>=tot?'✔':'⬇'}</span><div class="dlt"><b>${d.n>=tot?'كل الأصوات محمّلة':'تحميل أصوات جزء عمّ'}</b><small id="dasm">${d.n>=tot?'الصوت يعمل الآن بدون إنترنت':'المحفوظ '+ar(d.n)+' من '+ar(tot)+' مقطع'+(d.mb?' • '+ar(d.mb)+' ميجا':'')}</small></div></div><div class="dlbar"><i id="dafill" style="width:${Math.round(d.n/tot*100)}%"></i></div>${d.n>=tot?'':'<button class="btn teal" id="dabtn" onclick="dlAll()">حمّل الكل</button>'}</div>`}
window.dlAll=async()=>{const L=audioSurahs();if(!window.caches){const m=$('#dasm');if(m)m.textContent='هذا المتصفح لا يدعم الحفظ';return}
 const b=$('#dabtn');if(b){b.disabled=true;b.style.opacity='.6'}
 const tot=L.reduce((a,s)=>a+s.ayat.length,0);let done=0,bytes=0;const c=await caches.open('hikma-audio');
 try{for(const s of L){for(let i=0;i<s.ayat.length;i++){const u=new URL(audSrc(s.n,i),location.href).href;const m=await c.match(u);
   if(m){bytes+=(await m.clone().blob()).size}else{const r=await fetch(u,{cache:'reload'});if(!r.ok)throw new Error('dl');bytes+=(await r.clone().blob()).size;await c.put(u,r)}
   done++;const mb=Math.round(bytes/1048576);const sm=$('#dasm'),fl=$('#dafill');if(sm)sm.textContent='جارٍ التحميل: '+ar(done)+' من '+ar(tot)+' • '+ar(mb)+' ميجا';if(fl)fl.style.width=Math.round(done/tot*100)+'%';S.set('dlall',{n:done,mb:mb})}
  S.set('dl'+s.n,1)}
 S.set('dlall',{n:tot,mb:Math.round(bytes/1048576)});route()}
 catch(e){const sm=$('#dasm');if(sm)sm.textContent='تعذّر التحميل، تأكد من الإنترنت وحاول مرة أخرى';if(b){b.disabled=false;b.style.opacity='1'}}};

function micOn(){return S.get('mic',true)&&navigator.mediaDevices&&window.MediaRecorder}
function micBtn(){return `<div id="micbox" style="text-align:center;margin:10px 14px">${st.rec?`<button class="btn recb on" onclick="toggleRec()">■ إيقاف التسجيل</button><div class="rect">يسجّل الآن…</div>`:`<button class="btn recb" onclick="toggleRec()">● سجّل</button>${(function(){const i=(st.lastAyah!=null?st.lastAyah:0);if(!st.cur)return '';const has=recGet(st.cur.n,i);return has?`<button class="btn teal" onclick="playRec(${st.cur.n},${i})">▶ اسمع تسجيلي (آية ${ar(i+1)})</button>`:''})()}`}<div style="font-size:11px;color:#777">اختياري • يبقى على جهازك فقط</div></div>`}
let mr=null,chunks=[],recStream=null;
function repaintMic(){const b=document.getElementById('micbox');if(b)b.outerHTML=micBtn()}
window.toggleRec=async()=>{if(st.rec){try{mr.stop()}catch(e){st.rec=false;repaintMic()}return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});recStream=stream;mr=new MediaRecorder(stream);chunks=[];mr.ondataavailable=e=>chunks.push(e.data);
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());recStream=null;if(st.myrec)URL.revokeObjectURL(st.myrec);const __b=new Blob(chunks,{type:mr.mimeType||'audio/webm'});st.myrec=URL.createObjectURL(__b);try{const __fr=new FileReader();__fr.onload=()=>{const __i=(st.recAyah!=null?st.recAyah:(st.lastAyah!=null?st.lastAyah:0));if(st.cur)recSave(st.cur.n,__i,__fr.result)};__fr.readAsDataURL(__b)}catch(e){}st.rec=false;st.deleted=false;st.recAyah=st.lastAyah;if(location.hash=='#/listen')R.listen();else location.hash='#/listen'};
  mr.start();st.rec=true;repaintMic()}catch(e){const nm=(e&&e.name)||'';st.micErrName=nm;st.micErr=(nm=='NotAllowedError'||nm=='SecurityError')?'denied':(nm=='NotFoundError')?'nom':(!navigator.mediaDevices)?'inapp':'other';alert(micHelp())}};
function cancelRec(){if(st.rec&&mr){mr.onstop=null;try{mr.stop()}catch(e){}}if(recStream){recStream.getTracks().forEach(t=>t.stop());recStream=null}st.rec=false}
window.deleteRec=()=>{if(st.prev){st.prev.pause();st.prev=null}if(st.myrec)URL.revokeObjectURL(st.myrec);st.myrec=null;st.deleted=true;R.listen()};
window.playMine=()=>{if(!st.myrec)return;if(st.prev)st.prev.pause();st.prev=new Audio(st.myrec);st.prev.play().catch(()=>{})};
// ---- silence sensing: lets the child say "I finished" by just stopping
function inApp(){return /(; wv\)|WhatsApp|FBAN|FBAV|Instagram|Line\/)/i.test(navigator.userAgent||'')}
function micHelp(){const c=st.micErr;
 if(c=='denied')return 'المتصفح رافض إذن الميكروفون. في كروم: دوس على القفل جنب العنوان ← الأذونات ← الميكروفون ← اسمح، وبعدها دوس «جرّب الميكروفون تاني».';
 if(c=='nom')return 'مفيش ميكروفون متاح على الجهاز. وصّل هيدفون أو ميكروفون وجرّب تاني.';
 if(c=='inapp')return 'الرابط مفتوح من جوه تطبيق (واتساب/فيسبوك) والتطبيقات دي بتمنع الميكروفون. افتح الرابط في كروم نفسه.';
 if(c=='unsupported')return 'المتصفح ده مش بيدعم الميكروفون. جرّب كروم أو سفاري.';
 return 'حصلت مشكلة في تشغيل الميكروفون'+(st.micErrName?' ('+st.micErrName+')':'')+'، جرّب تاني.'}
async function openSense(){closeSense();st.senseFail=false;st.micErr=null;st.micErrName='';
 try{
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){st.micErr=inApp()?'inapp':'unsupported';st.senseFail=true;return}
  const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();try{await ctx.resume()}catch(e){}
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:qp.get('rawmic')?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
  catch(e){try{ctx.close()}catch(_){}throw e}
  const src=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=1024;src.connect(an);
  const buf=new Float32Array(an.fftSize),rms=()=>{an.getFloatTimeDomainData(buf);let t=0;for(let k=0;k<buf.length;k++)t+=buf[k]*buf[k];return Math.sqrt(t/buf.length)};
  st.sense={stream,ctx,an,rms};
  let sum=0,n=0;const t0=performance.now();while(performance.now()-t0<500){await new Promise(r=>setTimeout(r,50));sum+=rms();n++}
  st.floor=Math.max(0.002,sum/Math.max(1,n))}
 catch(e){st.sense=null;st.senseFail=true;const nm=(e&&e.name)||'';st.micErrName=nm;
  st.micErr=(nm=='NotAllowedError'||nm=='SecurityError'||nm=='PermissionDeniedError')?'denied':(nm=='NotFoundError'||nm=='OverconstrainedError'||nm=='DevicesNotFoundError')?'nom':(nm=='NotSupportedError')?'unsupported':'other'}}
function closeSense(){if(st.tick){clearInterval(st.tick);st.tick=null}const x=st.sense;st.sense=null;if(x){try{x.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{x.ctx.close()}catch(e){}}}
function turn(s,idx,i,rep,w){const fixed=(1200+w*350)*st.gapx,run=st.run;
 if(!st.sense){paintRun(s,idx,i,rep,'دورك الآن، رَدِّد');return sleep(fixed)}
 paintRun(s,idx,i,rep,'دورك الآن، رَدِّد',true);st.skip=false;
 return new Promise(res=>{const t0=performance.now();let spoke=false,voiced=0,last=0,sp0=0;const HOLD=(st.autoStop===false?1e9:2800),noSpeech=fixed*1.5+2500;
  const done=()=>{clearInterval(st.tick);st.tick=null;st.skip=false;res()};
  st.tick=setInterval(()=>{if(run.stop||!st.sense){done();return}
   const now=performance.now(),el=now-t0,r=st.sense.rms();st.floor=Math.min(st.floor*1.0005+1e-6,r);const thr=Math.max(0.008,st.floor*2.2);
   const lv=document.getElementById('lvf');if(lv)lv.style.width=Math.min(100,r/thr*45)+'%';
   st.dbg={r:+r.toFixed(4),thr:+thr.toFixed(4),spoke,voiced,el:Math.round(el)};if(el<350)return;
   if(r>thr){voiced+=50;last=now;if(voiced>=250&&!spoke){spoke=true;sp0=now}}else if(voiced>0&&!spoke)voiced=Math.max(0,voiced-25);
   if(st.skip||(spoke&&now-last>HOLD)||(spoke&&now-sp0>fixed*3+8000)||(!spoke&&el>noSpeech)||el>300000)done()},50)})}
window.finishTurn=()=>{st.skip=true};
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
function head(title,sub,back){app.className='';return `<header class="top">${back?`<button class="back" onclick="goBack()">رجوع ›</button><button class="homeb" onclick="location.hash='#/'">⌂ الرئيسية</button>`:''}<img class="pf" src="face2.jpg?v=16" alt=""><h1>${title}</h1><p>${sub||''}</p></header>`}
function headD(t,s,b){const h=head(t,s,b);app.className='dk';return h.replace('<header class="top">','<header class="top dk">')}
R.pick=()=>{app.className='';app.innerHTML=`<div class="pk"><div class="split"><button class="half b" onclick="setG('boy')"><div class="gl"></div><div class="ic"><svg width="52" height="52" viewBox="0 0 24 24"><circle cx="12" cy="12.6" r="5.3" fill="#F6D3AE"/><path d="M6.3 10.2c.4-2.9 2.8-5 5.7-5s5.3 2.1 5.7 5c-1.8-.8-3.7-1.2-5.7-1.2s-3.9.4-5.7 1.2z" fill="#1F8A5F"/><rect x="6.1" y="9.5" width="11.8" height="1.7" rx=".85" fill="#F0DCA4"/><circle cx="9.9" cy="12.7" r=".95" fill="#22301F"/><circle cx="14.1" cy="12.7" r=".95" fill="#22301F"/><path d="M10.2 15.2c.5.6 1.1.9 1.8.9s1.3-.3 1.8-.9" stroke="#22301F" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg></div><b>أنا ولد</b><small>تسمع: «أحسنتَ يا بطل»</small><span class="tap">اخترني</span></button><button class="half g" onclick="setG('girl')"><div class="gl"></div><div class="ic"><svg width="52" height="52" viewBox="0 0 24 24"><path d="M12 2.8c-4.4 0-7.5 3.2-7.5 7.4v5.4c0 3.1 2.6 5.3 7.5 5.3s7.5-2.2 7.5-5.3v-5.4c0-4.2-3.1-7.4-7.5-7.4z" fill="#E0705A"/><circle cx="12" cy="11.4" r="4.2" fill="#F6D3AE"/><circle cx="10.4" cy="11.2" r=".9" fill="#3A2318"/><circle cx="13.6" cy="11.2" r=".9" fill="#3A2318"/><path d="M10.7 13.6c.4.5.9.8 1.3.8s.9-.3 1.3-.8" stroke="#3A2318" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="17.8" cy="6.6" r="2.2" fill="#FFD166"/><circle cx="17.8" cy="6.6" r=".8" fill="#E0705A"/></svg></div><b>أنا بنت</b><small>تسمعين: «أحسنتِ يا بطلة»</small><span class="tap">اختاريني</span></button></div><div class="pktop"><div class="pf"><img src="face2.jpg?v=16" alt=""></div><div class="txt"><h1>أهلًا بك!</h1><p>مرة واحدة فقط، لتكون كلمات التشجيع مناسبة لك</p></div></div><div class="pknote">يُحفظ اختيارك على هذا الجهاز فقط. بدون اسم وبدون حساب.</div></div>`};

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
 app.innerHTML=`<header class="kid"><div class="hero"><img class="frame" src="face2.jpg?v=16" alt=""><div class="tx"><h1>المصحف المعلم للأطفال</h1><b style="font-size:13px;color:#444">للشيخ محمد إبراهيم السكندري</b><small>تطبيق تابع لمركز الحكمة وموقعه</small></div></div></header><div class="runbox" style="margin-top:6px"><img class="mas" src="${g}.jpg" alt=""><div class="bubble">${g=='boy'?'يلا يا بطل، نحفظ سورة جديدة!':'يلا يا بطلة، نحفظ سورة جديدة!'}</div></div>`+goalCard()+dlRow()+tabs+body+(lapOn()?`<div class="kbdhint">⌨ الأسهم للتنقل بين الصفحات • ١-٤ لاختيار الإجابة • Esc للرجوع</div>`:'')+`<div style="flex:1"></div><div style="text-align:center;font-size:10px;color:#888;margin:10px 16px">© جميع الحقوق محفوظة لمركز الحكمة وموقعه</div><div style="text-align:center;font-size:10px;color:#888;margin:0 16px 10px;line-height:1.7">خط المصحف: DigitalKhatt New Madina (رخصة حرة OFL)<br>نص المصحف: King Fahd Complex — Quran data provided by Quran Foundation (quran.com)</div>`+nav('h')};
R.juz=j=>{j=+j;const prog=S.get('prog',{});app.innerHTML=headD(jname(j),'اختر السورة',1)+juzSurahs(j).map(x=>scard(x,prog)).join('')+`<div style="flex:1"></div>`+nav('h')};
const FL={},LD={};
async function dkReady(){try{await document.fonts.load('16px dk');await document.fonts.ready}catch(e){}}
function fontFor(){return dkReady()}
function fitMp(w){if(!w)return;
 const host=w.querySelector('.minner')||w,els=[...host.querySelectorAll('.ml')];if(!els.length)return;
 if(!host.dataset.fs)host.dataset.fs=parseFloat(getComputedStyle(els[0]).fontSize)||20;
 const base=parseFloat(host.dataset.fs);
 const meas=()=>{let need=0,avail=0;els.forEach(el=>{if(el.clientWidth>avail)avail=el.clientWidth;let s=0;el.querySelectorAll('.mw').forEach(x=>s+=x.getBoundingClientRect().width);if(s>need)need=s});return{need,avail}};
 const set=f=>host.querySelectorAll('.ml,.mh,.mb').forEach(el=>el.style.fontSize=f+'px');
 set(base);
 const m=meas();if(!(m.need>0&&m.avail>0))return;
 let sc=Math.max(0.5,Math.min(1.15,m.avail*0.99/m.need));
 set(+(base*sc).toFixed(2));
 for(let k=0;k<3;k++){const x=meas();if(x.need<=x.avail)break;sc=sc*x.avail*0.99/x.need;set(+(base*sc).toFixed(2))}
}
function loadScript(src){if(LD[src])return LD[src];return LD[src]=new Promise((ok,no)=>{const e=document.createElement('script');e.src=src+'?v=16';e.onload=ok;e.onerror=()=>{delete LD[src];no(new Error(src))};document.head.appendChild(e)})}
async function ensure(n){const s=SURAHS.find(x=>x.n==n);if(!s||s.vp)return s;const ps=[];if(!s.ayat)ps.push(loadScript(`t${n}.js`));const k0=Math.floor((s.pg[0]-1)/20),k1=Math.floor((s.pg[1]-1)/20);for(let k=k0;k<=k1;k++)ps.push(loadScript(`m${k}.js`));
 await Promise.all(ps);if(!s.ayat)s.ayat=TX[n];s.vp={};for(let p=s.pg[0];p<=s.pg[1];p++)for(const o of MP[p]||[])if(o.w)for(const w of o.w){const [a,b]=w[0].split(':').map(Number);if(a==n&&!(b-1 in s.vp))s.vp[b-1]=p}return s}
R.surah=async n=>{n=+n;const s0=SURAHS.find(x=>x.n==n);st.cur=s0;
 if(!s0.vp){app.innerHTML=headD('سورة '+s0.name,'جارٍ التحميل…',1)+'<div class="note" style="margin-top:40px">جارٍ تحميل صفحات السورة…</div>'+nav('h')}
 let s;try{s=await ensure(n)}catch(e){console.log('ENSURE',e&&e.message);app.innerHTML=headD('سورة '+s0.name,'',1)+'<div class="note" style="margin-top:30px">تعذّر تحميل السورة. تأكد من الإنترنت وحاول مرة أخرى. السور التي فتحتها من قبل تعمل بدون إنترنت.</div><button class="btn teal" onclick="R.surah('+n+')">حاول مرة أخرى</button>'+nav('h');return}
 if(location.hash!='#/s/'+n)return;
 if(st.pgFor!=n){st.pg=s.pg[0];st.pgFor=n;st.sel=new Set([0])}
 await Promise.all(pgs(s).map(fontFor));
 app.innerHTML=headD('سورة '+s.name,'اختر الآيات من الأعلى • ▶ للاستماع',1)+
 `<div class="taphint">اضغط على أي آية تسمعها لوحدها</div><div id="mpw">${mpHTML(s,st.playing,st.sel,true)}</div>`+repPanel(s)+recPanel(s)+dlPanel(s)+
 `<div style="flex:1"></div>`+nav('h');fitMp($('#mpw'));if(document.fonts)document.fonts.ready.then(()=>fitMp($('#mpw')))};
function pgs(s,only){const [a,b]=s.pg;if(only!=null)return [s.vp[only]||a];if(b-a<3){const r=[];for(let p=a;p<=b;p++)r.push(p);return r}return [st.pg]}
function isLong(s){return s.pg[1]-s.pg[0]>=3}
function mpLines(p,cur,sel,n,tap){const L=MP[p]||[];return (p==1&&n==1?'<div class="mh">سورة الفاتحة</div>':'')+L.map((o,k)=>{if(o.h){const nx=L[k+1];return nx&&nx.w&&+nx.w[0][0].split(':')[0]==n?`<div class="mh">سورة ${o.h}</div>${o.b?`<div class="mb">${BISM}</div>`:''}`:''}
 if(!o.w.some(w=>+w[0].split(':')[0]==n))return '';
 return `<div class="ml">${o.w.map(([k,c,end])=>{const [sn,vn]=k.split(':').map(Number),mine=sn==n,i=vn-1;return `<span class="mw ${mine?'v':''} ${mine&&sel&&sel.has(i)?'sel':''} ${mine&&cur===i?'now':''}" ${mine?`data-i="${i}"`:''} ${mine&&tap?`onclick="playOne(${i})"`:''}>${c}</span>`}).join('')}</div>`}).join('')}
function mpHTML(s,cur,sel,tap,only){const ps=pgs(s,only);let h=`<div class="mpage"><div class="minner">${ps.map(p=>mpLines(p,cur,sel,s.n,tap)).join('')}</div></div>`;
 if(only==null&&isLong(s)){const k=st.pg-s.pg[0]+1,t=s.pg[1]-s.pg[0]+1;h+=`<div class="pager"><button onclick="goPg(-1)" ${st.pg<=s.pg[0]?'disabled':''}>→ السابقة</button><span>صفحة ${ar(st.pg)} <small>(${ar(k)} من ${ar(t)})</small></span><button onclick="goPg(1)" ${st.pg>=s.pg[1]?'disabled':''}>التالية ←</button></div>`}
 return h}
function mushafPage(s,cur,sel,tap,only){return mpHTML(s,cur,sel,tap,only)}
function paintMp(w,html){if(!w)return;w.innerHTML=html;fitMp(w);if(document.fonts)document.fonts.ready.then(()=>fitMp(w))}
window.goPg=async d=>{const s=st.cur;st.pg=Math.max(s.pg[0],Math.min(s.pg[1],st.pg+d));await fontFor(st.pg);paintMp($('#mpw'),mpHTML(s,st.playing,st.sel,true))};
const HAS_AUD=n=>n==99||n==110;
function dlPanel(s){if(s.noaudio)return `<div class="dlbox soft"><div class="dlr"><span class="dli">♡</span><div class="dlt"><b>الصوت قادم قريبًا بصوت الشيخ</b><small>الآن تقدر تقرأ السورة وتتابع الآيات وتكرّرها كما تحب</small></div></div></div>`;const d=S.get('dl'+s.n,0);
 return `<div class="dlbox" id="dlbox"><div class="dlr"><span class="dli">${d?'✔':'⬇'}</span><div class="dlt"><b>${d?'السورة محمّلة':'تحميل السورة بدون إنترنت'}</b><small id="dlsm">${d?'الصوت يعمل الآن بدون إنترنت':'اضغط لحفظ كل آيات السورة الصوتية على جهازك'}</small></div></div><div class="dlbar"><i id="dlfill" style="width:${d?100:0}%"></i></div>${d?'':`<button class="btn teal" id="dlbtn" onclick="dlSurah(${s.n})">تحميل السورة</button>`}</div>`}
window.dlSurah=async n=>{const s=SURAHS.find(x=>x.n==n),b=$('#dlbtn');if(b){b.disabled=true;b.style.opacity='.6'}
 if(!window.caches){$('#dlsm').textContent='هذا المتصفح لا يدعم الحفظ';return}
 try{const c=await caches.open('hikma-audio');let k=0;for(let i=0;i<s.ayat.length;i++){const u=new URL(audSrc(n,i),location.href).href;if(!(await c.match(u))){const r=await fetch(u,{cache:'reload'});if(!r.ok)throw 0;await c.put(u,r)}k++;$('#dlsm').textContent='جارٍ التحميل: '+ar(k)+' من '+ar(s.ayat.length);$('#dlfill').style.width=Math.round(k/s.ayat.length*100)+'%'}
  S.set('dl'+n,1);R.surah(n)}catch(e){$('#dlsm').textContent='تعذّر التحميل، تأكد من الإنترنت وحاول مرة أخرى';if(b){b.disabled=false;b.style.opacity='1'}}};

// ---- تسجيلاتي: حفظ دائم لتسجيلات الطفل على جهازه
function recAll(){try{return JSON.parse(localStorage.getItem('recs')||'{}')}catch(e){return {}}}
function recKey(sn,i){return sn+'-'+i}
function recSave(sn,i,data){const r=recAll();r[recKey(sn,i)]=data;try{localStorage.setItem('recs',JSON.stringify(r))}catch(e){alert('مساحة الجهاز امتلأت، امسح بعض التسجيلات')}}
function recGet(sn,i){return recAll()[recKey(sn,i)]||null}
function recDel(sn,i){const r=recAll();delete r[recKey(sn,i)];try{localStorage.setItem('recs',JSON.stringify(r))}catch(e){}}
window.playRec=(sn,i)=>{const d=recGet(sn,i);if(!d)return;if(st.prev)st.prev.pause();st.prev=new Audio(d);st.prev.play().catch(()=>{})};
window.delRec=(sn,i)=>{recDel(sn,i);R.surah(st.cur.n)};
window.clearRecs=()=>{if(confirm('مسح كل التسجيلات؟')){try{localStorage.removeItem('recs')}catch(e){};R.surah(st.cur.n)}};
function recPanel(s){const r=recAll(),ks=Object.keys(r).filter(k=>k.indexOf(s.n+'-')===0).map(k=>+k.split('-')[1]).sort((a,b)=>a-b);
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex">●</span><b>تسجيلاتي</b><small>${ks.length?ar(ks.length)+' آية سجّلتها':'لسه مفيش تسجيلات — دوس «سجّل» وردّد'}</small></div>${ks.length?`<div class="chips">${ks.map(i=>`<button class="chip" onclick="playRec(${s.n},${i})">▶ آية ${ar(i+1)}</button>`).join('')}</div><div class="chips">${ks.map(i=>`<button class="chip" onclick="delRec(${s.n},${i})">✕ آية ${ar(i+1)}</button>`).join('')}</div><button class="btn white" onclick="clearRecs()">مسح الكل</button>`:''}</div>`}
function repPanel(s){if(!st.sel.size||[...st.sel].some(i=>i>=s.ayat.length))st.sel=new Set([0]);const ix=[...st.sel].sort((a,b)=>a-b),f=ix[0],t=ix[ix.length-1],o=v=>s.ayat.map((_,i)=>`<option value="${i}" ${i==v?'selected':''}>${ar(i+1)}</option>`).join('');
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex"><svg class="rsv" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span><b>التكرار</b><small>اختر من أي آية إلى أي آية</small></div><div class="rr"><label>من الآية<select id="rf" onchange="setRange()">${o(f)}</select></label><label>إلى الآية<select id="rt" onchange="setRange()">${o(t)}</select></label><button class="chip ${ix.length==s.ayat.length?'on':''}" onclick="allSurah()">السورة كلها</button></div><button class="btn" onclick="location.hash='#/setup'"><span style="display:inline-flex;vertical-align:middle;margin-left:8px"><svg class="rsv" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span>ردّد ${f==t?'الآية '+ar(f+1):(ix.length==s.ayat.length?'السورة كلها':'الآيات '+ar(f+1)+' إلى '+ar(t+1))}</button></div>`}
window.allSurah=()=>{const s=st.cur;st.sel=new Set(s.ayat.map((_,i)=>i));R.surah(s.n)};
window.setRange=()=>{let f=+$('#rf').value,t=+$('#rt').value;if(t<f)t=f;st.sel=new Set();for(let i=f;i<=t;i++)st.sel.add(i);R.surah(st.cur.n)};
window.tog=i=>{if(st.sel.has(i)&&st.sel.size>1)st.sel.delete(i);else st.sel.add(i);R.surah(st.cur.n)};
R.setup=()=>{const idx=[...st.sel].sort((a,b)=>a-b);
 app.innerHTML=head('إعدادات الترديد',idx.length?`من الآية ${ar(idx[0]+1)} إلى ${ar(idx[idx.length-1]+1)}`:'',1)+
 `<div class="sec">كم مرة نردّد؟</div><div class="chips">${[1,2,3,5,10,20].map(c=>`<button class="chip ${st.count==c?'on':''}" onclick="st.count=${c};R.setup()">${ar(c)}</button>`).join('')}</div>
 <div class="sec">إيقاف تلقائي لما أسكت؟</div><div class="chips">${[[true,"نعم"],[false,"لأ"]].map(([v,l])=>`<button class="chip ${!!st.autoStop===v?"on":""}" onclick="st.autoStop=${v};R.setup()">${l}</button>`).join("")}</div><div class="sec">وقفة الترديد (بعد قراءة الشيخ)</div><div class="chips">${[[1,'وقفة الشيخ'],[1.6,'وقفة أطول'],[2.4,'وقفة طويلة']].map(([g,l])=>`<button class="chip ${st.gapx==g?'on':''}" onclick="st.gapx=${g};R.setup()">${l}</button>`).join('')}</div>
 <div class="sec">ماذا أسمع؟</div><div class="chips">${[['both','الشيخ ثم أنا أردّد'],['only','الشيخ فقط']].map(([m,l])=>`<button class="chip ${st.mode==m?'on':''}" onclick="st.mode='${m}';R.setup()">${l}</button>`).join('')}</div>
 ${micOn()&&st.mode=='both'?`<div class="sec">متى ننتقل للآية التالية؟</div><div class="chips">${[[true,'لما أسكت (بالميكروفون)'],[false,'بعد وقفة ثابتة']].map(([v,l])=>`<button class="chip ${S.get('auto',true)==v?'on':''}" onclick="S.set('auto',${v});R.setup()">${l}</button>`).join('')}</div><div class="note">نسمعك بالميكروفون لنعرف أنك خلصت لما تسكت. الصوت لا يُسجَّل ولا يُرفع.</div>`:''}
 <div style="flex:1"></div><button class="btn" onclick="start()">ابدأ الترديد ▶</button>`+nav('h')};
// ---- audio engine (placeholder timing until real recordings exist)
let aud=null,timer=null;
const AUDV=1,AUDVS={};const AUDVF={78:10,79:11,80:9,81:8,83:6,84:11,85:8,86:7,87:9,88:8,89:9,90:7,91:9,92:7,93:7,94:8,95:7,96:8,97:7,98:9,99:9,100:9,101:7,102:7,103:7,104:7,105:8,106:7,107:8,108:7,109:7,110:7,111:7,112:7,113:8,114:8};Object.assign(AUDVS,AUDVF);function audSrc(sn,i){return `a${sn}-${i+1}.mp3?r=${AUDVS[sn]||AUDV}`}
function playAyah(sn,i,words){return new Promise(res=>{let done=false,watch=null;const fin=()=>{if(!done){done=true;clearTimeout(watch);res()}};
 const est=()=>(1200+words*350)/(window.SPEED||1),fail=()=>{try{const b=document.querySelector('.runbox .bubble');if(b)b.textContent='تعذّر تحميل الصوت — جرّب تاني بعد التأكد من الإنترنت'}catch(_){}timer=setTimeout(fin,est())};
 if(SURAHS.find(x=>x.n==sn).noaudio){timer=setTimeout(fin,est());return}
 const a=new Audio(audSrc(sn,i));aud=a;a.onended=fin;let _rt=false;a.onerror=()=>{if(!_rt){_rt=true;try{a.src=audSrc(sn,i)+'&cb='+Date.now();a.play().catch(fail);arm()}catch(_){fail()}return}fail()};
 const arm=()=>{clearTimeout(watch);const d=(a.duration&&isFinite(a.duration)&&a.duration>0)?a.duration*1000+7000:Math.max(est()*3,12000);watch=setTimeout(fin,d)};
 a.play().catch(()=>{setTimeout(()=>{a.play().catch(fail)},150)});
 arm();a.onloadedmetadata=()=>{a.dataset.d=a.duration*1000;arm()}})}
function stopAll(){if(aud){aud.pause();aud=null}clearTimeout(timer);if(st.tick){clearInterval(st.tick);st.tick=null}if(st.run)st.run.stop=true}
const sleep=ms=>new Promise(r=>{timer=setTimeout(r,ms/(window.SPEED||1))});
window.playOne=async i=>{stopAll();const s=st.cur;mark(i);await playAyah(s.n,i,s.ayat[i].split(' ').length);mark(-1)};
async function mark(i){st.playing=i>=0?i:undefined;document.querySelectorAll('.mw.now').forEach(e=>e.classList.remove('now'));if(i<0)return;const c=st.cur,w=$('#mpw');
 if(w&&isLong(c)&&c.vp[i]&&c.vp[i]!=st.pg){st.pg=c.vp[i];await fontFor(st.pg);paintMp(w,mpHTML(c,st.playing,st.sel,true))}
 const l=document.querySelectorAll(`.mw[data-i="${i}"]`);l.forEach(e=>e.classList.add('now'));if(l[0])l[0].scrollIntoView({block:'center',behavior:'smooth'})}
window.start=async()=>{stopAll();const s=st.cur,idx=[...st.sel].sort((a,b)=>a-b);st.starting=true;
 if(st.mode=='both'&&S.get('auto',true)&&S.get('mic',true))await Promise.race([openSense(),new Promise(r=>setTimeout(r,12000))]);else closeSense();
 if(location.hash!='#/run'){location.hash='#/run';await new Promise(r=>setTimeout(r,60))}
 await Promise.all(idx.map(i=>fontFor(s.vp[i])));const run=st.run={stop:false};st.starting=false;
 for(let rep=1;rep<=st.count&&!run.stop;rep++){
  for(const i of idx){if(run.stop)return;paintRun(s,idx,i,rep,s.noaudio?'تابِع الآية…':'يقرأ الشيخ…');const w=s.ayat[i].split(' ').length;
   await playAyah(s.n,i,w);if(run.stop)return;
   if(st.mode=='both'){await turn(s,idx,i,rep,w)}}}
 if(!run.stop){const p=S.get('prog',{});const o=p[s.n]||{stars:0,ayat:[]};o.stars=Math.min(3,o.stars+1);o.ayat=[...new Set([...o.ayat,...idx])];p[s.n]=o;S.set('prog',p);S.set('gs',s.n);
  const d=S.get('days',[]);const t=new Date().toISOString().slice(0,10);if(!d.includes(t))S.set('days',[...d,t]);
  const gain=earn(20*idx.length);const ns=Math.min(idx.length,3);addStars(ns);st.last={n:idx.length,rep:st.count,gain,stars:ns};location.hash='#/praise'}};
function micBanner(){if(st.sense)return '<div class="micb ok">🎤 الميكروفون شغال — رَدِّد بصوت واضح</div>';return '<div class="micb bad"><b>🎤 الميكروفون مش شغال</b><span>'+micHelp()+'</span><button onclick="retryMic()">جرّب الميكروفون تاني</button></div>'}
window.retryMic=async()=>{await openSense();if(st._paint)paintRun(st._paint.s,st._paint.idx,st._paint.i,st._paint.rep,st._paint.msg,st._paint.auto)};
function paintRun(s,idx,i,rep,msg,auto){st.lastAyah=i;st._paint={s,idx,i,rep,msg,auto};if(location.hash!='#/run')return;const tot=st.count*idx.length,done=(rep-1)*idx.length+idx.indexOf(i);
 app.innerHTML=head('الترديد',`المرة ${ar(rep)} من ${ar(st.count)}`)+`<div style="margin-top:8px;max-height:27vh;overflow:auto">${mpHTML(s,i,new Set(idx),false,i)}</div>
 <div class="runbox"><img class="mas" src="${gender()||'boy'}.jpg" alt=""><div class="bubble">${msg}</div></div><div class="bar"><div style="width:${done/tot*100}%"></div></div><div style="text-align:center;font-size:15px;font-weight:800;color:#1F8A5F;margin:10px 0 0">المرة ${ar(rep)} من ${ar(st.count)}</div><div style="flex:1"></div>
 ${auto?'<div class="lvbar"><i id="lvf"></i></div><div class="autot">نكمل تلقائيًا لما تسكت</div>':''}${auto&&msg.startsWith('دورك')?micBanner():''}<div class="runctl">${auto?'<button class="btn teal" onclick="st.skip=true">خلصت ✓</button>':''}${micOn()&&(msg.startsWith('دورك')||st.rec)?micBtn():''}</div><div style="flex:1"></div>${s.noaudio?'<div class="note">الصوت قادم قريبًا بصوت الشيخ</div>':''}${st.myrec?`<button class="btn teal" onclick="pauseRun();location.hash='#/listen'">استمع لنفسك</button>`:''}<button class="btn white" onclick="stopAll();goBack()">إيقاف</button>`+nav('h');const nw=document.querySelector('.mw.now');if(nw)nw.scrollIntoView({block:'nearest'})}
R.run=()=>{if(!st.starting&&(!st.run||st.run.stop))location.hash='#/'};
R.praise=()=>{const g=gender()||'boy',P=PRAISE[g],l=st.last||{n:2,rep:5};
 app.innerHTML=`<div class="praise" style="background:${g=='boy'?'#FFF1C9':'#FFE9EC'}"><div style="height:24px"></div><div class="pop"><span class="star">★</span><span class="star">★</span><span class="star">★</span></div>
 <img class="pop" src="${g}.jpg" alt=""><div class="big pop" style="color:${g=='boy'?'#F26B4F':'#7E57C2'}">${P.h}</div>
 <div style="font-size:17px;margin:8px 20px;color:#444">${P.s(ar(l.rep)+' مرات')}</div>${l.gain?`<div class="note" style="background:#fff">كسبتَ ${fmt(l.gain)} وقت لعب ★</div>`:''}${l.stars?`<div class="note" style="background:#fff">نجوم جديدة: ${'★'.repeat(l.stars)}</div>`:''}<div style="flex:1"></div>
 <button class="btn teal" onclick="location.hash='#/s/${st.cur?.n||78}'">الآيات التالية</button><button class="btn white" onclick="start()">${P.again}</button><div style="height:8px"></div>${nav('h')}</div>`};
function gateQ(){const a=12+Math.floor(Math.random()*40),b=11+Math.floor(Math.random()*40);st.gate={a:a,b:b,ans:a+b};
 return `<div class="gate"><div class="gt2">مساحة الأهل</div><p>للأهل فقط: اكتب ناتج الجمع لتدخل</p><div class="gq">${ar(a)} + ${ar(b)} = ؟</div><input id="gin" class="tin" type="number" inputmode="numeric" autocomplete="off" aria-label="الجواب"><div id="gfb" class="gfb"></div><button class="btn teal" onclick="gateCheck()">دخول</button><button class="btn white" onclick="location.hash='#/'">رجوع للرئيسية</button></div>`}
window.gateCheck=()=>{const el=$('#gin'),v=parseInt(el?el.value:'',10);
 if(v===st.gate.ans){st.pgate=true;return R.parents()}
 const q=document.querySelector('.gate');if(q)q.outerHTML=gateQ();
 const f=$('#gfb');if(f)f.textContent='الإجابة غير صحيحة، جرّب سؤال جديد'}
R.parents=()=>{if(!st.pgate){app.innerHTML=head('ركن الأهل','للأهل فقط • بدون حساب • بدون إعلانات')+gateQ()+nav('p');return}
 const p=S.get('prog',{}),d=S.get('days',[]),x=starToday(),g=goalN(),tot=starsTotal(),h=S.get('hist',{}),ch=challenges(),ok=ch.filter(c=>c.ok).length;
 const D7=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 const last7=[...Array(7)].map((_,k)=>{const dt=new Date(Date.now()-(6-k)*864e5);const key=dt.toISOString().slice(0,10);return {n:h[key]||0,lbl:D7[dt.getDay()]}});
 const mx=Math.max(1,...last7.map(o=>o.n));
 const prog=SURAHS.filter(s=>p[s.n]).map(s=>{const o=p[s.n];return `<div class="card"><div class="t"><b>سورة ${s.name}</b><small>${ar(o.ayat.length)} من ${ar(s.count)} آية تم ترديدها</small></div>${stars(Math.min(3,o.stars||0))}</div>`}).join('');
 const chip=(on,label,go)=>`<button class="chip ${on?'on':''}" onclick="${go}">${label}</button>`;
 app.innerHTML=head('ركن الأهل','متابعة بسيطة • بدون حساب • بدون إعلانات')+
 `<div class="sec">اليوم</div><div class="pstat"><div><b>${ar(x.s)}</b><small>نجوم اليوم</small></div><div><b>${ar(tot)}</b><small>إجمالي النجوم</small></div><div><b>${ar(d.length)}</b><small>أيام الحفظ</small></div><div><b>${ar(ok)}</b><small>تحديات الشهادة</small></div></div>
 <div class="gbar" style="margin:8px 18px 0"><i style="width:${Math.min(100,Math.round(x.s/g*100))}%"></i></div><div class="note">هدف اليوم ${ar(g)} نجوم • لو ما وصلش الهدف مفيش أي خسارة</div>
 <div class="sec">آخر ٧ أيام</div><div class="week">${last7.map(o=>`<div class="wd"><b>${ar(o.n)}</b><div class="wb"><i style="height:${Math.round(o.n/mx*100)}%"></i></div><small>${o.lbl}</small></div>`).join('')}</div>
 <div class="sec">الشهادة</div><div class="card" onclick="location.hash='#/cert'"><div class="num" style="background:#8E6BE8;color:#fff">★</div><div class="t"><b>شهادة التقدير</b><small>${ar(ok)} من ${ar(ch.length)} تحديات مكتملة</small></div></div>
 <div class="sec">التقدّم</div>${prog||'<div class="note">ابدأ بسورة وردّد آياتها لتظهر هنا</div>'}
 <div class="sec">الأصوات بدون إنترنت</div>${dlAllPanel()}
 <div class="sec">اسم الطفل (اختياري)</div><input id="kidn" class="tin" value="${(S.get('kid','')||'').replace(/"/g,'&quot;')}" placeholder="يظهر على الشهادة فقط" oninput="S.set('kid',this.value)">
 <div class="sec">الهدف اليومي</div><div class="chips">${[5,10,15].map(n=>chip(g==n,ar(n)+' نجوم','S.set(\'goal\','+n+');R.parents()')).join('')}</div>
 <div class="sec">كلمات التشجيع</div><div class="chips">${chip(gender()=='boy','ولد','setG(\'boy\');R.parents()')}${chip(gender()=='girl','بنت','setG(\'girl\');R.parents()')}</div>
 <div class="sec">الألعاب</div><div class="chips">${chip(gOn(),'مفعّلة','S.set(\'games\',true);R.parents()')}${chip(!gOn(),'متوقفة','S.set(\'games\',false);R.parents()')}</div>
 <div class="sec">تسجيل صوت الطفل (الميكروفون)</div><div class="chips">${chip(S.get('mic',true),'مفعّل','S.set(\'mic\',true);R.parents()')}${chip(!S.get('mic',true),'متوقف','S.set(\'mic\',false);R.parents()')}</div>
 <div class="sec">عمر الطفل (لمستوى الأسئلة)</div><div class="chips">${[[2,'٥-٦'],[3,'٧-٩'],[4,'١٠+']].map(([c,l])=>chip(S.get('lvl',3)==c,l,'S.set(\'lvl\','+c+');R.parents()')).join('')}</div>
 <div class="sec">وضع اللابتوب</div><div class="chips">${chip(S.get('lap',null)===null,'تلقائي','S.set(\'lap\',null);R.parents()')}${chip(S.get('lap',null)===true,'مفعّل','S.set(\'lap\',true);R.parents()')}${chip(S.get('lap',null)===false,'متوقف','S.set(\'lap\',false);R.parents()')}</div><div class="note">وضع اللابتوب بيكبّر الأزرار والخطوط ويوسّع الشاشة، وبيخلي الأسهم ولوحة المفاتيح تشتغل.</div>
 <div class="sec">عن التطبيق</div><div class="card" style="cursor:default"><div class="t"><b>المصحف المعلم للأطفال</b><small>للشيخ محمد إبراهيم السكندري • تطبيق تابع لمركز الحكمة وموقعه (alhikma-center.github.io)<br>تسجيلات بصوت الشيخ محمد إبراهيم • حلقات أونلاين وفي البيت كمان أينما كنت<br>التطبيق مجاني، بلا إعلانات، يعمل بدون إنترنت بعد أول فتح. لا نجمع أي بيانات.<br>© جميع الحقوق محفوظة لمركز الحكمة وموقعه.</small></div></div>`+nav('p')};
const SUR=()=>SURAHS.find(x=>x.n==S.get('gs',78))||SURAHS[0];
const fe=(x)=>x
function bank(){return `<div class="card" style="background:#FFF1C9;cursor:default"><div class="num" style="background:var(--sun)">★</div><div class="t"><b>رصيدك: ${fmt(S.get('bal',0))} لعب</b><small>كل آية ترددها = ٢٠ ثانية (حتى ٣ دقائق في اليوم)</small></div></div><div class="bar" style="margin:4px 30px"><div style="width:${Math.min(100,S.get('bal',0)/180*100)}%;background:var(--sun)"></div></div>`}
R.games=()=>{const L=learned(),can=L.length>=1&&S.get('bal',0)>0;
 const g=(ic,col,t,sub,go,ok)=>`<div class="card ${ok?'':'lock'}" ${ok?`onclick="${go}"`:''}><div class="num" style="background:${col};color:#fff;font-size:22px">${ic}</div><div class="t"><b>${t}</b><small>${sub}</small></div></div>`;
 app.innerHTML=head('ركن الألعاب',L.length?'ألعاب من الآيات التي حفظتَها':'رَدِّد آيات أولًا لتفتح الألعاب')+bank()+`<div class="sec">اختر لعبة</div>`+
 g('؟','#1F8A8A','أكمل الآية','الكلمة الناقصة في آخر الآية',"startGame('quiz')",can)+g('⇅','#F26B4F','رتّب الآيات','رتّب الآيات المتتالية',"startGame('order')",can&&L.length>=2)+g('✿','#43A047','حديقة النور',`في حديقتك ${ar(L.length)} شجرة`,"location.hash='#/garden'",L.length>0)+g('★','#E8A33D','شهادتي',`${ar(challenges().filter(c=>c.ok).length)} من ${ar(5)} تحديات`,"location.hash='#/cert'",true)+
 (S.get('bal',0)<=0?'<div class="note">انتهى رصيد اللعب. رَدِّد آيات جديدة لتكسب وقتًا</div>':'')+`<div style="flex:1"></div><div style="text-align:center;font-size:11px;color:#777;margin:6px 20px">لا نقاط تُسحب منك أبدًا • بلا مؤقّت ضاغط • بلا مقارنة مع غيرك</div>`+nav('g')};
function tree(c){return `<svg width="64" height="76" viewBox="0 0 64 76"><rect x="27" y="46" width="10" height="26" rx="3" fill="#8D6E63"/><rect x="8" y="6" width="48" height="46" rx="20" fill="${c}"/><rect x="18" y="14" width="14" height="10" rx="5" fill="#fff" opacity=".25"/></svg>`}
R.garden=()=>{const L=learned(),cols=['#43A047','#2E9E6B','#66BB6A','#7CB342'];
 app.innerHTML=head('حديقة النور','كل آية حفظتَها شجرة',1)+`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:18px 14px;background:linear-gradient(#DFF3F0,#EFE6CF 60%);margin:14px;border-radius:22px;min-height:300px;align-content:start">${L.map((x,i)=>`<div style="text-align:center" class="pop">${tree(cols[i%4])}<div style="font-size:11px;color:#555;margin-top:-6px">${ar(x+1)}</div></div>`).join('')}</div><div class="note">${ar(L.length)} شجرة من ${ar(SUR().ayat.length)} • سورة النبأ</div>`+nav('g')};
const G={};
window.startGame=k=>{G.k=k;G.t0=Date.now();G.n=0;G.got=0;G.qs=k=='quiz'?5:0;nextQ()};
function charge(){const d=Math.round((Date.now()-G.t0)/1000);S.set('bal',Math.max(0,S.get('bal',0)-d));G.t0=Date.now()}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function nextQ(){charge();if(S.get('bal',0)<=0&&G.n>0)return endGame();G.n++;location.hash='#/play';G.k=='quiz'?quiz():order()}
function endGame(){location.hash='#/games'}
function lastW(a){const w=a.split(' ');return w[w.length-1]}
const noB=t=>t.startsWith('بِسْمِ')?t.split(' ').slice(4).join(' '):t;
function quiz(){const A=SUR().ayat,L0=learned(),L=L0.filter(k=>noB(A[k]).split(' ').length>1);
 if(!L.length){location.hash='#/games';return}
 const i=G.fix??L[Math.floor(Math.random()*L.length)],a=noB(A[i]),w=a.split(' '),ans=w.pop(),pre=w.join(' ');
 const pool=[...new Set(A.map(lastW).filter(x=>x!=ans))];const opts=shuffle([ans,...shuffle(pool).slice(0,3)]);
 G.ans=ans;G.i=i;G.opts=opts;G.done=false;
 const s=SUR(),qs=G.qs||5;
 app.innerHTML=head('أكمل الآية','سورة '+s.name,1)+`<div class="qprog">السؤال ${ar(Math.min(G.n,qs))} من ${ar(qs)}، ${ar(G.got||0)} نجمة</div>
 <div class="listen"><button class="pl big" onclick="playQ()" aria-label="اسمع الآية">▶</button><b>${s.aud?'اسمع الآية':'اقرأ الآية واختر الكلمة الناقصة'}</b></div>
 <div class="q" style="text-align:center;font-size:26px;margin:4px 16px">${pre} <span id="bl" class="blank">&nbsp;</span></div>
 <div id="fb" class="fb"></div><div class="qgrid">`+opts.map((o,k)=>`<button class="qcard" onclick="pick(this,${k})"><span class="qn">${ar(k+1)}</span>${o}</button>`).join('')+`</div>
 <div class="qfoot"><div id="nx"></div><button class="btn white" onclick="charge();location.hash='#/games'">خروج</button></div><div style="flex:1"></div>`+nav('g');
 if(s.aud)setTimeout(()=>playQ(),400)}
window.playQ=()=>{const s=SUR();if(!s.aud||G.i==null)return;stopAll();playAyah(s.n,G.i,s.ayat[G.i].split(' ').length)};
window.pick=(el,k)=>{if(G.done)return;const o=G.opts[k];
 if(o==G.ans){G.done=true;G.got=(G.got||0)+1;el.classList.add('ok');const bl=$('#bl');if(bl){bl.textContent=G.ans;bl.classList.add('filled')}
  const x=addStars(1),qs=G.qs||5;
  $('#fb').innerHTML=`<span class="got">★</span> ${gender()=='girl'?'أحسنتِ! هذا هو الصواب':'أحسنتَ! هذا هو الصواب'}`+(x>=goalN()?' • وصلت هدف اليوم':'');
  $('#nx').innerHTML=`<button class="btn teal" onclick="${G.n>=qs?'finishQuiz()':'nextQ()'}">${G.n>=qs?'شوف نتيجتك':'التالي'}</button>`}
 else{el.classList.add('bad');const fb=$('#fb');if(fb)fb.textContent='حاول مرة أخرى';setTimeout(()=>el.classList.remove('bad'),800)}};
window.finishQuiz=()=>{S.set('gamesDone',(S.get('gamesDone',0)||0)+1);G.fin=G.got||0;location.hash='#/qdone'};
R.qdone=()=>{const g=gender()||'boy',n=G.fin||0,qs=G.qs||5;
 app.innerHTML=`<div class="praise" style="background:${g=='boy'?'#FFF1C9':'#FFE9EC'}"><div style="height:24px"></div><div class="pop"><span class="star">★</span><span class="star">★</span><span class="star">★</span></div>
 <img class="pop" src="${g}.jpg" alt=""><div class="big pop" style="color:${g=='boy'?'#F26B4F':'#7E57C2'}">${PRAISE[g].h}</div>
 <div style="font-size:17px;margin:8px 20px;color:#444">أجبت ${ar(n)} من ${ar(qs)} صح • ${'★'.repeat(n)}</div><div style="flex:1"></div>
 <button class="btn teal" onclick="startGame('quiz')">العب تاني</button><button class="btn white" onclick="location.hash='#/games'">ركن الألعاب</button><div style="height:8px"></div>${nav('g')}</div>`};
function order(){const L=learned(),A=SUR().ayat;let st0=Math.max(0,L.length-3);const seq=L.slice(L.length>3?Math.floor(Math.random()*(L.length-2)):0).slice(0,3);G.seq=seq;G.pos=0;G.sh=shuffle(seq);if(G.sh.join()==seq.join()&&seq.length>1)G.sh.reverse();paintOrder()}
function paintOrder(){const A=SUR().ayat;
 app.innerHTML=head('رتّب الآيات','اضغط الآية التي تأتي بعد ذلك',1)+`<div style="height:10px"></div>`+G.seq.map((x,k)=>`<div class="ay" style="${k<G.pos?'background:#DDF1EE':'outline:3px dashed var(--coral)'};justify-content:center"><div class="q" style="flex:none;font-size:21px">${k<G.pos?A[x]+' ﴿'+ar(x+1)+'﴾':'؟'}</div></div>`).join('')+`<div class="sec">الآيات المبعثرة</div>`+
 G.sh.filter(x=>!G.seq.slice(0,G.pos).includes(x)).map(x=>`<div class="ay" style="justify-content:center;cursor:pointer" onclick="place(${x},this)"><div class="q" style="flex:none;font-size:20px">${noB(A[x])}</div></div>`).join('')+`<div class="note">${G.pos==G.seq.length?(gender()=='girl'?'أحسنتِ! الترتيب صحيح':'أحسنتَ! الترتيب صحيح'):'إن أخطأتَ تعود الآية مكانها، جرّب مرة أخرى'}</div><div style="flex:1"></div><div class="qfoot">${G.pos==G.seq.length?'<button class="btn teal" onclick="nextQ()">التالي</button>':''}<button class="btn white" onclick="charge();location.hash=\'#/games\'">خروج</button></div>`+nav('g')}
window.place=(x,el)=>{if(x==G.seq[G.pos]){G.pos++;paintOrder()}else{el.style.opacity=.35;setTimeout(()=>el&&(el.style.opacity=1),600)}}
R.play=()=>{if(!G.k)location.hash='#/games'};
R.splash=()=>{clearTimeout(window.__spT);
app.innerHTML=`<div class="sph"><img class="sphph" id="sphPh" src="portrait.jpg?v=18" alt=""><div class="sphveil" id="sphVeil"></div><div class="sphmk" id="sphMk"><img src="mark-dome.png?v=18" alt=""><img class="m2" id="sphMk2" src="mark-photo.png?v=18" alt=""></div><div class="sphtxt"><div class="sphctr" id="sphCtr">مركز الحكمة</div><h1 class="sphttl" id="sphTtl">المصحف المعلّم للأطفال</h1><div class="sphline" id="sphLine"></div><div class="sphnm" id="sphNm">الشيخ محمد إبراهيم السكندري</div></div></div>`;
try{const bt=document.getElementById('boot');if(bt)bt.remove();}catch(e){}

const S=(a,b,t)=>Math.max(0,Math.min(1,(t-a)/(b-a))),E=x=>x*x*(3-2*x);
const ph=document.getElementById('sphPh'),mk=document.getElementById('sphMk'),mk2=document.getElementById('sphMk2'),vl=document.getElementById('sphVeil'),ct=document.getElementById('sphCtr'),tt=document.getElementById('sphTtl'),ln=document.getElementById('sphLine'),nm=document.getElementById('sphNm');
let t0=0;
const step=()=>{if(!t0||!document.body.contains(ph))return;const t=(performance.now()-t0)/1000;
 const sc=(0.9+0.1*E(S(0,0.53,t)))*(1+0.04*E(S(1.13,1.55,t)));
 mk.style.opacity=(S(0,0.4,t)*(1-S(1.13,1.55,t))).toFixed(3); mk.style.transform='scale('+sc.toFixed(4)+')';
 mk2.style.opacity=E(S(0.69,1.06,t)).toFixed(3);
 ph.style.opacity=E(S(1.19,1.69,t)).toFixed(3);
 ph.style.transform='scale('+(1.075-0.075*E(S(1.19,2.75,t))).toFixed(4)+')';
 vl.style.opacity=E(S(1.25,1.78,t)).toFixed(3);
 const c=S(1.58,2.05,t); ct.style.opacity=c.toFixed(3); ct.style.transform='translateY('+((1-E(c))*10).toFixed(2)+'px)';
 const d=S(1.7,2.2,t); tt.style.opacity=d.toFixed(3); tt.style.transform='translateY('+((1-E(d))*15).toFixed(2)+'px)';
 ln.style.width=(78*E(S(1.98,2.43,t))).toFixed(1)+'px';
 const f=S(2.08,2.53,t); nm.style.opacity=f.toFixed(3); nm.style.transform='translateY('+((1-E(f))*10).toFixed(2)+'px)';
 if(t<3.2)requestAnimationFrame(step);};
let spOn=false,spT0=0,spDone=false,spAssets=false;
const spGo=()=>{if(spOn)return;spOn=true;spT0=performance.now();t0=spT0;requestAnimationFrame(step);};
let spN=0;const spOne=()=>{if(++spN>=3)spGo();};
[ph,document.querySelector('#sphMk img'),mk2].forEach(im=>{if(!im)return spOne();if(im.complete&&im.naturalWidth)return spOne();im.addEventListener('load',spOne,{once:true});im.addEventListener('error',spOne,{once:true});});
setTimeout(spGo,900);
try{let sc=0;['boy.jpg','girl.jpg'].forEach(u=>{const im=new Image();im.onload=im.onerror=()=>{if(++sc>=2)spAssets=true;};im.src=u;});}catch(e){spAssets=true;}
const spReady=()=>{try{if(typeof SUR!=='function')return false}catch(e){return true}
 try{if(document.fonts&&document.fonts.status!=='loaded')return false}catch(e){}
 return spAssets;};
const spFinish=()=>{if(spDone)return;spDone=true;const sp=document.querySelector('.sph');if(!sp)return;
 sessionStorage.setItem('splash','1');
 try{route();}catch(e){}
 try{if(sp.parentNode)sp.parentNode.removeChild(sp);document.body.appendChild(sp);
  sp.style.transition='opacity .5s ease';requestAnimationFrame(()=>{sp.style.opacity='0';});
  setTimeout(()=>{try{sp.parentNode&&sp.parentNode.removeChild(sp)}catch(e){}},750);}catch(e){}
};
const spCheck=()=>{if(spDone)return;const el=spOn?(performance.now()-spT0):0;
 if(spOn&&((el>=3400&&spReady())||el>=7000))return spFinish();
 window.__spT=setTimeout(spCheck,120);};
window.__spT=setTimeout(spCheck,120);};

async function route(){if((location.hash||'#/')!='#/run')stopAll();applyLap();maybeInstall();{const hh=location.hash||'#/';if(hh!='#/run'&&!st.starting)closeSense();if(hh!='#/run'&&hh!='#/listen')cancelRec()}if(!sessionStorage.getItem('splash')&&!qp.get('skip')&&!location.hash.startsWith('#/s'))return R.splash();const h=location.hash||'#/';if(!gender()&&!h.startsWith('#/praise'))return R.pick();
 const m=h.match(/^#\/s\/(\d+)/);if(m)return R.surah(m[1]);
 const mj=h.match(/^#\/j\/(\d+)/);if(mj)return R.juz(mj[1]);
 if(/^#\/(setup|run|praise|listen|games|garden|play|qdone|cert)/.test(h)){try{await Promise.all([ensure(S.get('gs',78)),st.cur&&ensure(st.cur.n)])}catch(e){}}
 if(h=='#/setup')return R.setup();if(h=='#/run')return R.run();if(h=='#/praise')return R.praise();if(h=='#/parents')return R.parents();if(h=='#/listen')return R.listen();if(h=='#/games'&&gOn())return R.games();if(h=='#/garden')return R.garden();if(h=='#/play')return R.play();if(h=='#/qdone')return R.qdone();if(h=='#/cert')return R.cert();R.home()}
addEventListener('hashchange',route);
if(qp.get('demo')=='listen'){st.lastAyah=0;st.myrec='x';location.hash='#/listen'}
if(qp.get('demo')=='mic'){window.MediaRecorder=window.MediaRecorder||function(){};navigator.mediaDevices=navigator.mediaDevices||{};st.sel=new Set([0,1]);st.count=5;setTimeout(()=>{start()},100)}
if(qp.get('demo')=='quiz'){G.k='quiz';G.t0=Date.now();G.fix=5;G.n=1;location.hash='#/play';quiz()}
if(qp.get('demo')=='order'){G.k='order';G.t0=Date.now();location.hash='#/play';order();G.pos=1;G.sh=shuffle(G.seq);paintOrder()}
if(qp.get('demo')){st.cur=SURAHS.find(x=>x.n==78);if(qp.get('demo')=='sel'){st.sel=new Set([0,1])}if(qp.get('demo')=='setup'){st.sel=new Set([0,1])}if(qp.get('demo')=='run'){st.sel=new Set([0,1]);st.count=5;setTimeout(()=>{start()},100)}}
Promise.race([fetch('audio.json',{cache:'no-store'}).then(r=>r.json()),new Promise((_,no)=>setTimeout(no,2500))]).then(j=>{for(const [n,o] of Object.entries(j.s||{})){const x=SURAHS.find(y=>y.n==+n);if(x){delete x.noaudio;x.aud=true;AUDVS[+n]=o.v||1}}}).catch(()=>{}).then(()=>route());
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js?v=23',{updateViaCache:'none'}).catch(()=>{});
if(qp.get('pre')){st.sel=new Set([0,1])}
if(qp.get('run')){st.cur=SURAHS.find(x=>x.n==qp.get('run'));st.sel=new Set([0,1,2]);st.count=3;setTimeout(()=>start(),150)}


/* ================= v22: certificate ================= */
function surahDone(){const p=S.get('prog',{});return SURAHS.filter(s=>{const o=p[s.n];return o&&o.ayat&&o.ayat.length>=s.count})}
function challenges(){const p=S.get('prog',{});return [
 {t:'أكملت سورة كاملة',ok:surahDone().length>=1},
 {t:'ثلاث سور فيها تقدم',ok:Object.keys(p).length>=3},
 {t:'عشر نجوم في يوم واحد',ok:(S.get('bestDay',0)||0)>=10},
 {t:'خمس وعشرون نجمة',ok:starsTotal()>=25},
 {t:'لعبة كاملة',ok:(S.get('gamesDone',0)||0)>=1}]}
R.cert=()=>{const ch=challenges(),ok=ch.filter(c=>c.ok).length,all=ok==ch.length,g=gender()||'boy',kid=(S.get('kid','')||'').trim();
 if(!all){app.innerHTML=head('شهادتي','كمّل التحديات الخمسة ونجيب لك الشهادة',1)+`<div class="note">${ar(ok)} من ${ar(ch.length)} تحديات مكتملة</div>`
  +ch.map(c=>`<div class="card" style="${c.ok?'':'opacity:.75'}"><div class="num" style="background:${c.ok?'var(--green)':'#cfd8dc'};color:#fff;font-size:20px">${c.ok?'✔':'•'}</div><div class="t"><b>${c.t}</b><small>${c.ok?'تم':'لسه'}</small></div></div>`).join('')
  +`<div style="flex:1"></div><button class="btn white" onclick="location.hash='#/games'">رجوع</button>`+nav('g');return}
 const ay=Object.values(S.get('prog',{})).reduce((a,o)=>a+((o&&o.ayat)?o.ayat.length:0),0);
 const dt=new Date().toLocaleDateString((window.LANG=='en'?'en-GB':'ar-EG'),{year:'numeric',month:'long',day:'numeric'});
 app.innerHTML=head('شهادتي','مبروك! خلّصت التحديات الخمسة',1)+`
 <div class="cert" id="cert"><div class="crown">★ ★ ★</div><div class="ct">شهادة تقدير</div><div class="csub">مركز الحكمة لتحفيظ القرآن الكريم</div>
 <div class="cname">${kid||(g=='boy'?'بطلنا الصغير':'بطلتنا الصغيرة')}</div>
 <div class="ctext">أتمّ التحديات الخمسة في تطبيق «المصحف المعلم للأطفال»<br>وردّد ${ar(ay)} آية من كتاب الله<br>وجمع ${ar(starsTotal())} نجمة</div>
 <div class="cfoot"><span>${dt}</span><span>الشيخ محمد إبراهيم السكندري</span></div></div>
 <button class="btn teal" style="margin-bottom:70px" onclick="window.print()">اطبع الشهادة</button><div class="note">تقدر تطبعها، أو تحفظها PDF من نافذة الطباعة</div><div style="flex:1"></div><button class="btn white" onclick="location.hash='#/games'">رجوع</button>`+nav('g')};

/* ================= v22: laptop mode + keyboard + install ================= */
function lapAuto(){return window.innerWidth>=900&&!('ontouchstart' in window)}
function lapOn(){const v=S.get('lap',null);return v===null?lapAuto():!!v}
function applyLap(){document.body.classList.toggle('lap',lapOn())}
addEventListener('resize',()=>{const a=document.body.classList.contains('lap');applyLap();if(a!=document.body.classList.contains('lap'))route()});
let instEv=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;maybeInstall()});
window.installApp=async()=>{if(!instEv)return;instEv.prompt();try{await instEv.userChoice}catch(e){}instEv=null;const b=document.querySelector('.instb');if(b)b.remove()};
function maybeInstall(){if(!instEv||!lapOn()||document.querySelector('.instb'))return;const b=document.createElement('button');b.className='instb';b.type='button';b.textContent='⤓ ثبّت التطبيق على سطح المكتب';b.onclick=()=>installApp();document.body.appendChild(b)}
addEventListener('keydown',e=>{if(!lapOn())return;const t=e.target;if(t&&(t.tagName=='INPUT'||t.tagName=='TEXTAREA'||t.isContentEditable))return;
 const h=location.hash||'#/';
 if(e.key=='Escape'){e.preventDefault();return goBack()}
 if(/^[1-4]$/.test(e.key)){const b=document.querySelectorAll('.qcard')[+e.key-1];if(b){e.preventDefault();b.click()}return}
 if(e.key=='ArrowLeft'||e.key=='ArrowRight'){const bs=[...document.querySelectorAll('.pager button')];const b=bs[e.key=='ArrowLeft'?1:0];if(b&&!b.disabled){e.preventDefault();b.click()}return}
 if(e.key==' '||e.key=='Enter'){const q=document.querySelector('.listen .pl.big');if(q){e.preventDefault();q.click();return}
  const p=document.querySelector('.runctl .btn.teal')||document.querySelector('.btn.teal')||document.querySelector('.btn');if(p&&h!='#/'){e.preventDefault();p.click()}}});
applyLap();
window.addEventListener('resize',()=>fitMp($('#mpw')));
window.addEventListener('orientationchange',()=>setTimeout(()=>fitMp($('#mpw')),300));

R.home0=R.home;
R.home=()=>{const prog=S.get('prog',{});const tab=st.tab||'amma';
 const keys=Object.keys(prog).map(Number).filter(n=>SURAHS.some(x=>x.n==n)).sort((a,b)=>b-a);
 const last=keys.length?keys[0]:78,ls=SURAHS.find(x=>x.n==last)||SURAHS[0];
 const done=(prog[last]&&prog[last].ayat)?prog[last].ayat.length:0;
 const pct=Math.round(done/Math.max(1,ls.count)*100);
 const ready=SURAHS.filter(x=>x.ayat&&x.ayat.length).length;
 const tabs=`<div class="tabs" id="hmtabs">${[['amma','جزء عمّ'],['juz','الأجزاء'],['all','كل السور']].map(([k,l])=>`<button class="tb ${tab==k?'on':''}" onclick="setTab('${k}')">${l}</button>`).join('')}</div>`;
 let body='';
 if(tab=='amma')body=`<div class="sec">جزء عمّ • ابدأ من هنا</div>`+SURAHS.filter(x=>x.n>=78).map(x=>scard(x,prog)).join('');
 else if(tab=='juz')body=`<div class="sec">اختر الجزء</div><div class="jgrid">${JUZ.map((_,k)=>`<button class="jt ${k==29?'amma':''}" onclick="location.hash='#/j/${k+1}'"><b>${ar(k+1)}</b><small>${k==29?'جزء عمّ':'الجزء '+JN[k]}</small></button>`).join('')}</div>`;
 else body=`<div class="sec">سور القرآن الكريم (١١٤)</div>`+SURAHS.map(x=>scard(x,prog)).join('');
 const hh=`<div class="hh"><div class="glow"></div><div class="glow2"></div>
  <div class="hd"><div class="mono mk"><img src="icon.png?v=18" alt=""><img class="d" src="icon-dome.png?v=18" alt=""></div><div class="t">مركز الحكمة</div><button class="menu" onclick="document.getElementById('hmtabs').scrollIntoView({behavior:'smooth'})">☰</button></div>
  <h1>المصحف المعلّم للأطفال</h1>
  <div class="hsoon">ترقبوا النسخة الكاملة</div>
  <div class="hero"><img src="portrait.jpg?v=17" alt=""><div class="tag" onclick="document.getElementById('langbtn').click()">${(document.documentElement.lang=='en'?'عربي':'English')}</div><div class="nm">الشيخ محمد إبراهيم السكندري</div></div>
  <div class="glass" onclick="location.hash='#/s/${ls.n}'"><div class="pl"><svg width="14" height="14" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg></div>
   <div class="tx"><b>أكمل من حيث وقفت</b><span>سورة ${ls.name} · الآية ${ar(done+1>ls.count?ls.count:done+1)}</span></div><div class="pc">${ar(pct)}٪</div></div>
  <div class="stats"><div class="s"><b>${ar(30)}</b><span>جزء</span></div><div class="s"><b>${ar(114)}</b><span>سورة</span></div><div class="s"><b>${ar(ready)}</b><span>بصوت الشيخ</span></div></div>
  <div class="lst">
   <div class="lr" onclick="document.getElementById('hmtabs').scrollIntoView({behavior:'smooth'})"><div class="ic" style="background:rgba(47,163,107,.16)">📖</div><div class="lt"><b>الفهرس</b><span>١١٤ سورة · جزء عمّ جاهز</span></div><span style="color:rgba(255,255,255,.3)">‹</span></div>
   <div class="lr" onclick="location.hash='#/games'"><div class="ic" style="background:rgba(200,162,74,.16)">★</div><div class="lt"><b>رحلة الكنز</b><span>لعبة تحفيز الحفظ</span></div><span style="color:rgba(255,255,255,.3)">‹</span></div>
  </div>
  <button class="cta" onclick="location.hash='#/s/${ls.n}'">▶ ابدأ الحفظ</button>
 </div>`;
 app.className='hm';
 app.innerHTML=hh+tabs+body+(lapOn()?`<div class="kbdhint">⌨ الأسهم للتنقل بين الصفحات • ١-٤ لاختيار الإجابة • Esc للرجوع</div>`:'')+`<div style="flex:1"></div><div style="text-align:center;font-size:10px;color:rgba(255,255,255,.4);margin:10px 16px">© جميع الحقوق محفوظة لمركز الحكمة وموقعه</div><div style="text-align:center;font-size:10px;color:rgba(255,255,255,.35);margin:0 16px 10px;line-height:1.7">خط المصحف: DigitalKhatt New Madina (رخصة حرة OFL)<br>نص المصحف: King Fahd Complex — Quran data provided by Quran Foundation (quran.com)</div>`+nav('h')};
