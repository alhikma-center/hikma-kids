const R={};
const $=s=>document.querySelector(s), app=$('#app');
const S={get(k,d){try{return JSON.parse(localStorage.getItem('hk_'+k))??d}catch(e){return d}},set(k,v){localStorage.setItem('hk_'+k,JSON.stringify(v))}};
const qp=new URLSearchParams(location.search); if(qp.get('g'))S.set('gender',qp.get('g'));
const ar=n=>{const _s=String(n);return (window.LANG==='en')?_s:_s.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])};
if(qp.get('seed')){S.set('prog',{78:{stars:2,ayat:[0,1,2,3,4,5]},99:{stars:1,ayat:[0,1,2]}});S.set('bal',60);S.set('earn',{d:new Date().toISOString().slice(0,10),s:60})}
if(qp.get('off'))S.set('games',false);
let st={sel:new Set(),count:1,mode:'both',run:null,autoStop:true};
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
function audioSurahs(){return SURAHS.filter(s=>s.aud&&!s.noaudio)}
function dlRow(){const L=audioSurahs();if(!L.length)return '';
 let tot=L.reduce((a,s)=>a+s.ayat.length,0),d=S.get('dlall',{n:0,mb:0});
 try{const N=dlNat();if(N){const t=N.total(),h=N.have();if(t>0){tot=t;d={n:h,mb:Math.round(h/t*ASZ_TOT)}}}}catch(e){}
 if(d.n>=tot)return `<div class="dlrow"><span class="dli">✔</span><div class="dlt"><b>أصوات جزء عمّ محمّلة</b><small>الصوت يعمل الآن بدون إنترنت</small></div></div>`;
 return `<div class="dlrow"><span class="dli">⬇</span><div class="dlt"><b>تحميل أصوات جزء عمّ</b><small id="dasm">المحفوظ ${ar(d.n)} من ${ar(tot)} مقطع${d.mb?' • '+ar(d.mb)+' ميجا':''}</small></div><button class="chip on" id="dabtn" onclick="dlAll()">حمّل</button></div><div class="dlbar" style="margin:4px 18px 0"><i id="dafill" style="width:${Math.round(d.n/tot*100)}%"></i></div>`}
function dlAllPanel(){const L=audioSurahs();
 if(!L.length)return `<div class="dlbox soft"><div class="dlr"><span class="dli">♡</span><div class="dlt"><b>أصوات جزء عمّ</b><small>تسجيلات الشيخ لسه بتتسجل. أول ما تجهز هتلاقي هنا زرار واحد يحمّل أصوات جزء عمّ كلها على الجهاز وتشتغل بدون إنترنت</small></div></div></div>`;
 const tot=L.reduce((a,s)=>a+s.ayat.length,0),d=S.get('dlall',{n:0,mb:0});
 return `<div class="dlbox" id="dlall"><div class="dlr"><span class="dli">${d.n>=tot?'✔':'⬇'}</span><div class="dlt"><b>${d.n>=tot?'أصوات الجزء محفوظة على جهازك':'أصوات جزء عمّ بدون إنترنت'}</b><small id="dasm">${d.n>=tot?'تعمل الآن بدون إنترنت':'الحجم '+szMB(ASZ_TOT)+' ميجا • ينزّل وقت ما تحب'+(d.n?' • المحفوظ '+ar(d.n)+' من '+ar(tot)+' مقطع':'')}</small></div></div><div class="dlbar"><i id="dafill" style="width:${Math.round(d.n/tot*100)}%"></i></div>${d.n>=tot?'':'<button class="btn teal" id="dabtn" onclick="hkDlAll()">نزّل الجزء كامل · '+szMB(ASZ_TOT)+' ميجا</button>'}</div>`}
window.dlAll=async()=>{const L=audioSurahs();if(!window.caches){const m=$('#dasm');if(m)m.textContent='هذا المتصفح لا يدعم الحفظ';return}
 const b=$('#dabtn');if(b){b.disabled=true;b.style.opacity='.6'}
 const tot=L.reduce((a,s)=>a+(s.ayat?s.ayat.length:s.count||0),0);let done=0,bytes=0;const c=await caches.open('hikma-audio');
 try{for(const s of L){const _n=(s.ayat?s.ayat.length:s.count||0);for(let i=0;i<_n;i++){const u=new URL(audSrc(s.n,i),location.href).href;const m=await c.match(u);
   if(m){bytes+=(await m.clone().blob()).size}else{const r=await fetch(u,{cache:'reload'});if(!r.ok)throw new Error('dl');bytes+=(await r.clone().blob()).size;await c.put(u,r)}
   done++;const mb=Math.round(bytes/1048576);const sm=$('#dasm'),fl=$('#dafill');if(sm)sm.textContent='جارٍ التحميل: '+ar(done)+' من '+ar(tot)+' • '+ar(mb)+' ميجا';if(fl)fl.style.width=Math.round(done/tot*100)+'%';S.set('dlall',{n:done,mb:mb})}
  S.set('dl'+s.n,1)}
 S.set('dlall',{n:tot,mb:Math.round(bytes/1048576)});route()}
 catch(e){const sm=$('#dasm');if(sm)sm.textContent='تعذّر التحميل، تأكد من الإنترنت وحاول مرة أخرى';if(b){b.disabled=false;b.style.opacity='1'}}};

function micOn(){return S.get('mic',true)&&navigator.mediaDevices&&window.MediaRecorder}
function micBtn(){return `<div id="micbox" style="text-align:center;margin:10px 14px">${st.rec?`<button class="btn recb on" onclick="stopListen();toggleRec()">■ إيقاف التسجيل</button><div class="rect">يسجّل الآن…</div>`:`<button class="btn recb" onclick="toggleRec()">● سجّل</button>${(function(){const i=(st.lastAyah!=null?st.lastAyah:0);if(!st.cur)return '';const has=recGet(st.cur.n,i);return has?`<button class="btn teal" onclick="playRec(${st.cur.n},${i})">▶ اسمع تسجيلي (آية ${ar(i+1)})</button>`:''})()}`}<div style="font-size:11px;color:#777">اختياري • يبقى على جهازك فقط</div>`+(window.hkRecsBlock?hkRecsBlock():'')+`</div>`}
let mr=null,chunks=[],recStream=null;
function repaintMic(){const b=document.getElementById('micbox');if(b)b.outerHTML=micBtn()}
window.toggleRec=async()=>{if(st.rec){try{mr.stop()}catch(e){st.rec=false;repaintMic()}return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});recStream=stream;mr=new MediaRecorder(stream);chunks=[];mr.ondataavailable=e=>chunks.push(e.data);
  mr.onstop=()=>{stream.getTracks().forEach(t=>t.stop());recStream=null;if(st.myrec)URL.revokeObjectURL(st.myrec);const __b=new Blob(chunks,{type:mr.mimeType||'audio/webm'});st.myrec=URL.createObjectURL(__b);try{const __fr=new FileReader();__fr.onload=()=>{const __i=(st.recAyah!=null?st.recAyah:(st.lastAyah!=null?st.lastAyah:0));if(st.cur)recSave(st.cur.n,__i,__fr.result)};__fr.readAsDataURL(__b)}catch(e){}st.rec=false;st.deleted=false;st.recAyah=st.lastAyah;if(location.hash=='#/listen')R.listen();else location.hash='#/listen'};
  mr.start();st.rec=true;repaintMic()}catch(e){const nm=(e&&e.name)||'';st.micErrName=nm;st.micErr=(nm=='NotAllowedError'||nm=='SecurityError')?'denied':(nm=='NotFoundError')?'nom':(!navigator.mediaDevices)?'inapp':'other';alert(micHelp())}};
function cancelRec(){if(st.rec&&mr){mr.onstop=null;try{mr.stop()}catch(e){}}if(recStream){recStream.getTracks().forEach(t=>t.stop());recStream=null}st.rec=false}
window.deleteRec=()=>{if(st.prev){st.prev.pause();st.prev=null}if(st.myrec)URL.revokeObjectURL(st.myrec);st.myrec=null;st.deleted=true;R.listen()};
window.playMine=()=>{if(!st.myrec)return;if(st.prev)st.prev.pause();st.prev=window.regAudio?window.regAudio(new Audio(st.myrec)):new Audio(st.myrec);st.prev.play().catch(()=>{})};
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
function turn(s,idx,i,rep,w){const fixed=pauseSec()*1000,run=st.run;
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
const PAUSE_OPTS=[['s',3],['m',6],['l',10]];
function pauseSec(){const v=S.get('pause','m');const f=PAUSE_OPTS.find(x=>x[0]==v);return (f||PAUSE_OPTS[1])[1]}
let lrun=null;
window.stopListen=()=>{if(lrun){lrun.stop=true;lrun=null}};

/* ---- موضع الاستماع: الإيقاف يحفظ الآية والثانية، والرجوع يكمّل من نفس المكان ---- */
window.hkPos={sn:null,i:0,t:0};
window.hkPosSave=function(){try{
 var i=(st.playing!=null?st.playing:(st.lastAyah!=null?st.lastAyah:0));
 var sn=(st.playSn!=null?+st.playSn:((st.cur&&st.cur.n)||null));
 if(sn!=null)hkPos.sn=sn;
 if(i!=null&&i>=0)hkPos.i=i;
 if(aud&&isFinite(aud.currentTime))hkPos.t=aud.currentTime;
 try{if(hkPos.sn!=null)S.set('pos',{sn:+hkPos.sn,i:+hkPos.i||0,t:+(hkPos.t||0),ts:Date.now()})}catch(_){}
}catch(e){}};
window.hkPosClear=function(){try{hkPos.sn=null;hkPos.i=0;hkPos.t=0;try{S.set('pos',null)}catch(_){}}catch(e){}};
window.hkPosRestore=function(){try{var p=S.get('pos',null);if(p&&p.sn&&(Date.now()-(p.ts||0))<86400000){hkPos.sn=+p.sn;hkPos.i=+p.i||0;hkPos.t=+p.t||0;hkPos.sess=window.__hkSessionId;return true}}catch(_){}return false};
window.hkPosSet2=function(sn,i,t){try{hkPos.sn=+sn;hkPos.i=+i;hkPos.t=t||0;hkPos.sess=window.__hkSessionId;window.hkPosSave&&hkPosSave()}catch(e){}};
window.hkPosGet=function(sn){try{if(hkPos.sn==null&&!window.__hkPosLoaded){window.__hkPosLoaded=1;try{window.hkPosRestore&&hkPosRestore()}catch(_){}}if(hkPos.sess&&hkPos.sess!==window.__hkSessionId)return null;return (hkPos.sn==+sn&&(hkPos.i>0||hkPos.t>0.05))?{i:hkPos.i,t:hkPos.t}:null}catch(e){return null}};
window.hkPosTick=function(){try{clearInterval(window.__hkTick)}catch(e){};var _lp=0;window.__hkTick=setInterval(function(){try{if(aud&&!aud.paused&&isFinite(aud.currentTime)){hkPos.t=aud.currentTime;var _n=Date.now();if(_n-_lp>2000){_lp=_n;try{if(hkPos.sn!=null)S.set('pos',{sn:+hkPos.sn,i:+hkPos.i||0,t:+(hkPos.t||0),ts:_n})}catch(_){}}}}catch(e){}},400)};

/* ---- تشغيل في الخلفية (نسخة الأندرويد فقط) ---- */
window.__hkBgOn=false;
window.hkBgStart=function(){try{if(window.HikmaNative&&window.HikmaNative.bgStart){window.HikmaNative.bgStart('المصحف المرتل','تلاوة الشيخ محمد إبراهيم السكندري');window.__hkBgOn=true}}catch(e){}};
window.hkBgStop=function(){try{if(window.HikmaNative&&window.HikmaNative.bgStop)window.HikmaNative.bgStop();window.__hkBgOn=false}catch(e){}};
window.__hkBg=function(cmd){
 try{
  if(cmd==='pause-focus'){
   if(!document.hidden){window.__hkPush&&window.__hkPush('focus-pause-ignored','التطبيق قدام المستخدم');return}
   if((aud&&!aud.paused)||st.listening){ window.__hkBgWas=1; window.__hkNativePause=1; window.hkInterruptPause() }
  }
  else if(cmd==='pause'){ if((aud&&!aud.paused)||st.listening){ window.__hkBgWas=1; window.__hkNativePause=1; window.hkInterruptPause() } }
  else if(cmd==='play'){ if(window.__hkBgWas){ window.__hkBgWas=0; window.hkInterruptResume() } }
 }catch(e){}
};

/* ---- مقاطعة الصوت: مكالمة، إشعار، أو خروج من التطبيق ---- */
(function(){
 window.__hkInterrupted=0;
 window.hkInterruptPause=function(){
  try{
   var playing=!!((aud&&!aud.paused)||st.listening);
   if(!playing)return;
   try{window.hkPosSave&&hkPosSave()}catch(e){}
   var _lp=false;try{if(window.learnState){var _L=learnState();_lp=!!(_L&&_L.on)}}catch(_){}
   try{if(_lp&&window.hkLearnPause)hkLearnPause()}catch(e){}
   window.__hkInterrupted=1;
   var _E=null;try{_E=(window.HKP&&HKP.element)||aud||null}catch(_){}
   try{window.__hkWasPlaying=1}catch(e){}
   try{window.__hkResumeEl=_E}catch(e){}
   try{window.__hkResume={sn:(st.playSn||(st.cur&&st.cur.n)),i:(st.lastAyah!=null?st.lastAyah:0),t:(_E?_E.currentTime:0)}}catch(e){}
   try{if(window.hkPos){hkPos.sn=+(st.playSn||(st.cur&&st.cur.n)||0);hkPos.i=+(st.lastAyah||0);hkPos.t=+(_E?_E.currentTime:0);localStorage.setItem('hk_pos',JSON.stringify({sn:hkPos.sn,i:hkPos.i,t:hkPos.t,ts:Date.now()}))}}catch(e){}
   try{if(_E){window.__hkSelfPause=1;_E.pause()}}catch(e){}
   if(_lp){try{paintListen(false)}catch(e){}}
   /* 1.4.77: وقفة في المكان — مفيش stopAll ومفيش __audFin، فالحلقة تفضل على نفس الآية ومش بتقدّم */
  }catch(e){}
 };
 window.hkInterruptResume=function(){
  if(!window.__hkInterrupted)return;
  window.__hkInterrupted=0;
  try{
   if(window.__hkWasPlaying!==1){window.__hkPush&&window.__hkPush('resume-skip','مفيش تشغيل قبل المقاطعة');return}
   var A=null;try{A=(window.HKP&&HKP.element)||window.__hkResumeEl||null}catch(_){}
   if(A&&A.paused&&A.src){A.play().catch(function(){});window.__hkPush&&window.__hkPush('resume-inplace','i='+(st.lastAyah!=null?st.lastAyah:'-')+' ct='+Math.round((A.currentTime||0)*10)/10);return}
   var _h=location.hash||'#/';
   if(!/^#\/(listen|run|s\/|learn\/)/.test(_h)){window.__hkPush&&window.__hkPush('resume-skip','خارج المشغّل '+_h);return}
  }catch(_){}
  try{
   var h=location.hash||'';
   if(h.indexOf('#/s/')===0&&typeof listenAll==='function'&&window.__hkWasPlaying===1){
    try{var R=window.__hkResume;if(R&&R.sn){var sq=SURAHS.filter(function(x){return x.n==R.sn})[0];
     if(sq){st.cur=sq;try{st.sel=new Set(sq.ayat.map(function(_,i){return i}))}catch(_){}
      try{window.hkPosSet&&hkPosSet(R.sn,R.i,R.t)}catch(_){}
      window.__hkPush&&window.__hkPush('resume','i='+R.i+' t='+Math.round((R.t||0)*10)/10)}}}catch(_){}
    listenAll()}
   else if(h.indexOf('#/learn/')===0&&typeof learnResume==='function'){learnResume()}
  }catch(e){}
 };
 try{
  document.addEventListener('visibilitychange',function(){try{window.__hkPush&&window.__hkPush('visibility','hidden='+document.hidden)}catch(_){};if(document.hidden){if(!window.__hkBgOn)window.hkInterruptPause()}else{setTimeout(window.hkInterruptResume,150)}});
  window.addEventListener('focus',function(){try{window.__hkPush&&window.__hkPush('focus','')}catch(_){}});
  window.addEventListener('blur',function(){try{window.__hkPush&&window.__hkPush('blur','')}catch(_){}});
  window.addEventListener('pageshow',function(){try{window.__hkPush&&window.__hkPush('pageshow','')}catch(_){}});
  window.addEventListener('pageshow',function(){setTimeout(window.hkInterruptResume,200)});
  window.addEventListener('focus',function(){setTimeout(window.hkInterruptResume,350)});
 }catch(e){}
})();

window.cycPause=()=>{const o=PAUSE_OPTS.map(x=>x[0]),cur=S.get('pause','m');S.set('pause',o[(o.indexOf(cur)+1)%3]||'m');R.listen()};
window.haltListen=()=>{stopListen();stopAll();R.listen()};
window.lbToggle=i=>{if(lrun){haltListen();return}autoListen(i)};
window.autoListen=async i=>{try{window.__hkAutoN=(window.__hkAutoN||0)+1;window.__hkPush&&window.__hkPush('autoListen','#'+(window.__hkAutoN))}catch(e){};stopAll();stopListen();const s=st.cur||SUR();if(!s||!s.ayat)return;st.cur=s;
 const run=lrun={stop:false};if(i!=null)st.lastAyah=i;R.listen();
 const show=k=>{const e=document.querySelector('.lbody .q');if(e)e.innerHTML=`${s.ayat[k]} ﴿${ar(k+1)}﴾`;st.lastAyah=k;mark(k)};
 let k=st.lastAyah??0;
 while(k<s.ayat.length){
  if(run.stop||location.hash!='#/listen')break;
  show(k);
  await playAyah(s.n,k,s.ayat[k].split(' ').length,null);
  if(run.stop||location.hash!='#/listen')break;
  if(k>=s.ayat.length-1)break;
  const host=document.querySelector('.lbody');
  let w=null;
  if(host){w=document.createElement('div');w.className='lwait';w.textContent='وقفة '+ar(pauseSec())+' ثواني للترديد…';host.appendChild(w)}
  await new Promise(r=>{run.t=setTimeout(r,pauseSec()*1000)});
  if(w&&w.parentNode)w.remove();
  k++;
 }
 mark(-1);if(location.hash=='#/listen'){stopListen();R.listen()}};
R.listen=()=>{const s=st.cur||SUR(),i=st.lastAyah??0,has=!!st.myrec;
 const I={
  play:'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  stop:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
  mic:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',
  mine:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
  again:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4.5V10h5.5"/></svg>',
  pause:'<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="4" height="14" rx="1.6"/><rect x="13" y="5" width="4" height="14" rx="1.6"/></svg>'};
 app.innerHTML=head('استمع لنفسك','',1)+
 `<div class="lbody"><div class="q">${s.ayat[i]} ﴿${ar(i+1)}﴾</div></div>`+
 `<div class="ltool">`+
  `<button class="lb ${lrun?'rec':''}" onclick="lbToggle(${i})" aria-label="${lrun?'إيقاف':'تلاوة الشيخ'}">${lrun?I.stop:I.play}<span>${lrun?'إيقاف':'الشيخ'}</span></button>`+
  `<button class="lb ${st.rec?'rec':''}" onclick="toggleRec()" aria-label="${st.rec?'إيقاف التسجيل':'تسجيل'}">${st.rec?I.stop:I.mic}<span>${st.rec?'إيقاف':'سجّل'}</span></button>`+
  `<button class="lb" ${has?'onclick="stopListen();playMine()"':'disabled'} aria-label="تسجيلي">${I.mine}<span>تسجيلي</span></button>`+
  `<button class="lb" onclick="haltListen()" aria-label="إعادة">${I.again}<span>إعادة</span></button>`+
  `<button class="lb w" onclick="cycPause()" aria-label="مدة الوقفة">${I.pause}<span>وقفة <i class="pn">${ar(pauseSec())}ث</i></span></button>`+
 `</div>`+nav('h')};
function nav(a){return `<nav class="nav"><a href="#/" class="${a=='h'?'on':''}">الرئيسية</a>${gOn()?`<a href="#/games" class="${a=='g'?'on':''}">الألعاب</a>`:''}<a href="#/parents" class="${a=='p'?'on':''}">ركن الأهل</a></nav>`}
function stars(n,t=3){return `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(t-n)}</i></span>`}
window.goBack=()=>{if(history.length>1)history.back();else location.hash='#/'};
function head(title,sub,back){app.className='';return `<header class="top">${back?`<button class="back" onclick="goBack()">رجوع<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px;margin-inline-start:3px"><path d="M9 5l7 7-7 7"/></svg></button><button class="homeb" onclick="location.hash='#/'">⌂ الرئيسية</button>`:''}<img class="pf" src="face2.jpg?v=16" alt=""><h1>${title}</h1><p>${sub||''}</p></header>`}
function headD(t,s,b){const h=head(t,s,b);app.className='dk';return h.replace('<header class="top">','<header class="top dk">')}
R.pick=()=>{app.className='';app.innerHTML=`<div class="pk"><div class="split"><button class="half b" onclick="setG('boy')"><div class="gl"></div><div class="ic"><svg width="52" height="52" viewBox="0 0 24 24"><circle cx="12" cy="12.6" r="5.3" fill="#F6D3AE"/><path d="M6.3 10.2c.4-2.9 2.8-5 5.7-5s5.3 2.1 5.7 5c-1.8-.8-3.7-1.2-5.7-1.2s-3.9.4-5.7 1.2z" fill="#1F8A5F"/><rect x="6.1" y="9.5" width="11.8" height="1.7" rx=".85" fill="#F0DCA4"/><circle cx="9.9" cy="12.7" r=".95" fill="#22301F"/><circle cx="14.1" cy="12.7" r=".95" fill="#22301F"/><path d="M10.2 15.2c.5.6 1.1.9 1.8.9s1.3-.3 1.8-.9" stroke="#22301F" stroke-width="1.1" fill="none" stroke-linecap="round"/></svg></div><b>أنا ولد</b><small>تسمع: «أحسنتَ يا بطل»</small><span class="tap">اخترني</span></button><button class="half g" onclick="setG('girl')"><div class="gl"></div><div class="ic"><svg width="52" height="52" viewBox="0 0 24 24"><path d="M12 2.8c-4.4 0-7.5 3.2-7.5 7.4v5.4c0 3.1 2.6 5.3 7.5 5.3s7.5-2.2 7.5-5.3v-5.4c0-4.2-3.1-7.4-7.5-7.4z" fill="#E0705A"/><circle cx="12" cy="11.4" r="4.2" fill="#F6D3AE"/><circle cx="10.4" cy="11.2" r=".9" fill="#3A2318"/><circle cx="13.6" cy="11.2" r=".9" fill="#3A2318"/><path d="M10.7 13.6c.4.5.9.8 1.3.8s.9-.3 1.3-.8" stroke="#3A2318" stroke-width="1" fill="none" stroke-linecap="round"/><circle cx="17.8" cy="6.6" r="2.2" fill="#FFD166"/><circle cx="17.8" cy="6.6" r=".8" fill="#E0705A"/></svg></div><b>أنا بنت</b><small>تسمعين: «أحسنتِ يا بطلة»</small><span class="tap">اختاريني</span></button></div><div class="pktop"><div class="pf"><img src="face2.jpg?v=16" alt=""></div><div class="txt"><h1>أهلًا بك!</h1><p>مرة واحدة فقط، لتكون كلمات التشجيع مناسبة لك</p></div></div><div class="pknote">يُحفظ اختيارك على هذا الجهاز فقط. بدون اسم وبدون حساب.</div></div>`};

window.setG=g=>{S.set('gender',g);location.hash='#/'};
const JUZ=[1,22,42,62,82,102,121,142,162,182,201,222,242,262,282,302,322,342,362,382,402,422,442,462,482,502,522,542,562,582];
const JN=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون','عمّ'];
const jname=j=>j==30?'جزء عمّ':'الجزء '+JN[j-1];
function juzSurahs(j){const a=JUZ[j-1],b=(JUZ[j]||605)-1;return SURAHS.filter(s=>s.pg[0]<=b&&s.pg[1]>=a)}
function scard(s,prog){return `<div class="card" onclick="location.hash='#/s/${s.n}'"><div class="num">${ar(s.n)}</div><div class="t"><b>سورة ${s.name}</b><small>${ar(s.count)} آية${s.aud?' • بصوت الشيخ':' • الصوت قريبًا'}</small></div>${(prog[s.n]?.stars||0)>0?stars(Math.min(3,prog[s.n].stars)):''}<button class="sdl" id="sdl${s.n}" onclick="hkCardDl(event,${s.n})">${dlIcon(s)}</button></div>`}
function dlIcon(s){
 try{
  const stt=dlState(s.n),cur=(s.av||1),got=S.get('av'+s.n,0);
  const dot=(stt==='ok'&&got&&cur>got)?'<span class="dot"></span>':'';
  if(stt==='ok')return '✔ <span>منزل</span>'+dot;
  if(stt==='run'){let p=0;try{const N=dlNat();if(N)p=Math.round(100*N.surahHave(s.n)/Math.max(1,N.surahTotal(s.n)))}catch(e){}return '<span class="pct">'+ar(p)+'٪</span>'}
  if(stt==='part'){let p=0;try{const N=dlNat();if(N)p=Math.round(100*N.surahHave(s.n)/Math.max(1,N.surahTotal(s.n)))}catch(e){}return '⏸ <span>'+ar(p)+'٪</span>'}
  return '⬇';
 }catch(e){return '⬇'}
}
window.hkCardDl=function(ev,n){
 try{ev.preventDefault();ev.stopPropagation()}catch(e){}
 const cur=(SURAHS.find(x=>x.n===n)||{}).av||1;
 const stt=dlState(n);
 if(stt==='ok'){
   hkCardMenu(ev,n,cur);
   return;
 }
 try{const N=dlNat();if(N){N.startSurah(n);toast('بنزّل سورة '+ (SURAHS.find(x=>x.n===n)||{}).name)}}catch(e){}
 hkCardTick(n);
};
window.hkCardTick=function(n){
 let k=0;
 const iv=setInterval(function(){
  k++;
  const b=document.getElementById('sdl'+n);
  if(b){const s=SURAHS.find(x=>x.n===n);b.innerHTML=dlIcon(s)}
  const stt=dlState(n);
  if(stt==='ok'){const s=SURAHS.find(x=>x.n===n);S.set('av'+n,(s.av||1));clearInterval(iv);const b2=document.getElementById('sdl'+n);if(b2)b2.innerHTML=dlIcon(s)}
  if(k>600||stt===''&&k>6)clearInterval(iv);
 },900);
};
window.hkCardMenu=function(ev,n,cur){
 try{ev.stopPropagation()}catch(e){}
 const old=document.getElementById('sdlm');if(old)old.remove();
 const got=S.get('av'+n,0);
 const upd=(got&&cur>got);
 const box=document.createElement('div');box.className='sdlmenu';box.id='sdlm';
 box.innerHTML='<button onclick="hkCardDel(event,'+n+')">حذف</button>'+
   (upd?'<button onclick="hkCardUpd(event,'+n+')">تحديث</button>':'');
 const b=document.getElementById('sdl'+n);
 if(b&&b.parentNode){b.parentNode.style.position='relative';b.parentNode.appendChild(box)}
 setTimeout(function(){document.addEventListener('click',function h(){try{box.remove()}catch(e){};document.removeEventListener('click',h)},{once:true})},50);
};
window.hkCardDel=function(ev,n){
 try{ev.preventDefault();ev.stopPropagation()}catch(e){}
 try{const N=dlNat();if(N&&N.clearSurah)N.clearSurah(n)}catch(e){}
 try{S.set('av'+n,0)}catch(e){}
 try{document.getElementById('sdlm')&&document.getElementById('sdlm').remove()}catch(e){}
 const b=document.getElementById('sdl'+n);const s=SURAHS.find(x=>x.n===n);if(b&&s)b.innerHTML=dlIcon(s);
 toast('اتمسح صوت السورة من الجهاز');
};
window.hkCardUpd=function(ev,n){
 try{ev.preventDefault();ev.stopPropagation()}catch(e){}
 try{const N=dlNat();if(N&&N.clearSurah)N.clearSurah(n)}catch(e){}
 try{document.getElementById('sdlm')&&document.getElementById('sdlm').remove()}catch(e){}
 setTimeout(function(){try{const N=dlNat();if(N)N.startSurah(n)}catch(e){};hkCardTick(n)},400);
 toast('بنحدّث سورة '+(SURAHS.find(x=>x.n===n)||{}).name);
};
window.setTab=t=>{st.tab=t;R.home()};
R.home=()=>{const prog=S.get('prog',{});const tab=st.tab||'amma';
 const g=gender()||'boy';
 const tabs=`<div class="tabs">${[['amma','جزء عمّ'],['juz','الأجزاء'],['all','كل السور']].map(([k,l])=>`<button class="tb ${tab==k?'on':''}" onclick="setTab('${k}')">${l}</button>`).join('')}</div>`;
 let body='';
 if(tab=='amma')body=`<div class="sec">جزء عمّ • ابدأ من هنا</div><div class="cards">`+SURAHS.filter(x=>x.n>=78).map(x=>scard(x,prog)).join('')+'</div>';
 else if(tab=='juz')body=`<div class="sec">اختر الجزء</div><div class="jgrid">${JUZ.map((_,k)=>`<button class="jt ${k==29?'amma':'lock'}" ${k==29?`onclick="location.hash='#/j/${k+1}'"`:'disabled'}> <b>${ar(k+1)}</b><small>${k==29?'جزء عمّ':'الجزء '+JN[k]}</small></button>`).join('')}</div>`;
 else body=`<div class="sec">سور القرآن الكريم (١١٤)</div><div class="cards">`+SURAHS.map(x=>scard(x,prog)).join('')+'</div>';
 app.innerHTML=`<header class="kid"><div class="hero"><img class="frame" src="face2.jpg?v=16" alt=""><div class="tx"><h1>المصحف المرتل</h1><b class="arname" style="font-size:13px;color:#444">للشيخ محمد إبراهيم السكندري</b><small class="enl">Sheikh Mohamed Ibrahim Al-Sakandari</small><small>تطبيق تابع لمركز الحكمة وموقعه</small></div></div></header><div class="runbox" style="margin-top:6px"><img class="mas" src="${g}.jpg" alt=""><div class="bubble">${g=='boy'?'يلا يا بطل، نحفظ سورة جديدة!':'يلا يا بطلة، نحفظ سورة جديدة!'}</div></div>`+goalCard()+dlRow()+tabs+body+(lapOn()?`<div class="kbdhint">⌨ الأسهم للتنقل بين الصفحات • ١-٤ لاختيار الإجابة • Esc للرجوع</div>`:'')+`<div style="flex:1"></div><div style="text-align:center;font-size:10px;color:#888;margin:10px 16px">© جميع الحقوق محفوظة لمركز الحكمة وموقعه</div><div style="text-align:center;font-size:10px;color:#888;margin:0 16px 10px;line-height:1.7">نص الصفحات: <span class="u" dir="ltr">DigitalKhatt</span> (رخصة MIT) • الخط: <span class="u" dir="ltr">DigitalKhatt New Madina</span> (رخصة OFL)<br>نص الرخصة الكامل مضمّن داخل التطبيق في مجلد licenses</div>`+nav('h')};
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
 try{const box=w,availH=(box.clientHeight||0)-8;
  if(availH>90){let cur=parseFloat(getComputedStyle(els[0]).fontSize)||base*sc;
   for(let k=0;k<5;k++){const needH=host.scrollHeight+26;if(needH<=availH)break;const nf=Math.max(11,cur*availH/needH*0.985);if(!(nf<cur-0.05))break;set(+nf.toFixed(2));cur=nf}}
 }
 catch(e){}
}
window.hkFitWidth=function(w){
 try{
  if(window.hkFitAll)return window.hkFitAll(w);
 }catch(e){}
};
window.hkWrapFix=function(scope){try{var els=[].slice.call((scope||document).querySelectorAll('.tln'));els.forEach(function(e){e.classList.remove('wrp')});els.forEach(function(e){if(e.scrollWidth>e.clientWidth+2)e.classList.add('wrp')})}catch(e){}};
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
 `<div class="taphint">اضغط على أي آية تسمعها لوحدها</div>`
 +`<div class="mbar"><button id="sbl" class="mplay" onclick="listenAll()">▶ استماع للسورة</button><div class="mspd">${RATES.map(r=>`<button class="chip ${rateNow()==r?'on':''}" data-r="${r}" onclick="setRate(${r})">${rateLbl(r)}</button>`).join('')}</div></div>`
 +`<div id="mpw">${mpHTML(s,st.playing,st.sel,true)}</div>`+
 `<div style="flex:1"></div>`+nav('h');fitMp($('#mpw'));try{window.hkFitWidth&&window.hkFitWidth($('#mpw'))}catch(e){};if(document.fonts)document.fonts.ready.then(()=>{fitMp($('#mpw'));try{window.hkFitWidth&&window.hkFitWidth($('#mpw'))}catch(e){}})};
function pgs(s,only){const [a,b]=s.pg;if(only!=null)return [s.vp[only]||a];if(b-a<3){const r=[];for(let p=a;p<=b;p++)r.push(p);return r}return [st.pg]}
function isLong(s){return s.pg[1]-s.pg[0]>=3}
function mpLines(p,cur,sel,n,tap){const L=MP[p]||[];return (p==1&&n==1?'<div class="mh">سورة الفاتحة</div>':'')+L.map((o,k)=>{if(o.h){const nx=L[k+1];return nx&&nx.w&&+nx.w[0][0].split(':')[0]==n?`<div class="mh">سورة ${o.h}</div>${o.b?`<div class="mb">${BISM}</div>`:''}`:''}
 if(!o.w.some(w=>+w[0].split(':')[0]==n))return '';
 return `<div class="ml">${o.w.map(([k,c,end])=>{/* no playOne taps in surah screen */const [sn,vn]=k.split(':').map(Number),mine=sn==n,i=vn-1;return `<span class="mw ${mine?'v':''} ${mine&&sel&&sel.has(i)?'sel':''} ${mine&&cur===i?'now':''}" ${mine?`data-i="${i}"`:''} ${mine&&tap?`onclick="playOne(${i})"`:''}>${c}</span>`}).join('')}</div>`}).join('')}
const IMG_MIN=582,IMG_MAX=604;
function imgOK(p){return p>=IMG_MIN&&p<=IMG_MAX}
function pgList(s){const r=[];for(let p=s.pg[0];p<=s.pg[1];p++)r.push(p);return r}
function imgCSS(){if(document.getElementById('imgcss'))return;const st=document.createElement('style');st.id='imgcss';st.textContent='#app.sr{display:flex!important;flex-direction:column!important;height:100dvh!important;max-height:100dvh!important;overflow:hidden!important}#app.sr>header.top{position:sticky!important;top:0;z-index:40}#app.sr #mpw{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;display:block!important;-webkit-overflow-scrolling:touch}#app.sr #mpw{padding:0!important;margin:0!important}#app.sr .pgbar{flex:0 0 auto;position:relative;z-index:29;width:100%;padding:4px 14px 6px;background:rgba(12,26,33,.96);border-top:1px solid rgba(255,255,255,.12);box-shadow:0 -6px 18px rgba(0,0,0,.25)}#app.lt .pgbar{background:rgba(255,255,255,.97);border-top:1px solid #E6D3AC;box-shadow:0 -6px 18px rgba(120,90,30,.12)}#app.sr .pgbar .pgtop{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:0}#app.sr .pgbar .pgno{font-size:13.5px;font-weight:900;color:#fff}#app.lt .pgbar .pgno{color:#22302C}#app.sr .pgbar .pgjz{font-size:11px;font-weight:800;color:#9FE8C9}#app.lt .pgbar .pgjz{color:#0F6E5C}#app.sr .pgbar input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:20px;background:transparent;margin:0;direction:rtl;display:block}#app.sr .pgbar input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:3px;background:rgba(255,255,255,.22)}#app.lt .pgbar input[type=range]::-webkit-slider-runnable-track{background:#E3D3AE}#app.sr .pgbar input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:#2ED3B7;border:2px solid #fff;margin-top:-5px;box-shadow:0 1px 3px rgba(0,0,0,.3)}#app.sr .pgbar input[type=range]::-moz-range-track{height:4px;border-radius:3px;background:rgba(255,255,255,.22)}#app.sr .pgbar input[type=range]::-moz-range-thumb{width:14px;height:14px;border:2px solid #fff;border-radius:50%;background:#2ED3B7}#mpw .mimgs{margin:0!important;padding:0!important}#mpw .mimgs{display:flex;flex-direction:column;gap:6px;padding:0 0 8px}#mpw .mimg{position:relative}#mpw .mimg img{display:block;width:100%;height:auto;border-radius:0;background:#fff;box-shadow:none;margin:0}#mpw .mimg.now img{outline:3px solid var(--coral,#F26B4F);outline-offset:-3px}#mpw .aybadge{position:sticky;top:0;z-index:5;display:none;background:var(--coral,#F26B4F);color:#fff;font-weight:800;font-size:14px;padding:5px 12px;border-radius:0 0 14px 0;margin:0 0 6px 10px}#mpw .aybadge[data-on="1"]{display:inline-block}#mpw .pager{margin-top:6px}#app.sr .strip{flex-wrap:nowrap!important;gap:8px!important;justify-content:flex-start!important}#app.sr .strip .hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#app.sr .strip .ctrls{margin-inline-start:0!important;margin-inline-end:auto!important;flex:0 0 auto}@media(max-width:430px){#app.sr .strip .hint{font-size:11px}}';document.head.appendChild(st);if(!window.__imgScroll){window.__imgScroll=1;setTimeout(function(){var w=document.getElementById('mpw');if(w&&w.querySelector('.mimgs')&&window.pgLabel)pgLabel(w)},250);document.addEventListener('scroll',function(){var w=document.getElementById('mpw');if(w&&w.querySelector('.mimgs')&&window.pgLabel)pgLabel(w)},true)}
 if(!window.__imgGuard){window.__imgGuard=1;document.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'){t.style.visibility='hidden';t.setAttribute('data-broken','1')}},true)}}
function mpHTML(s,cur,sel,tap,only){
 const ps=(only!=null)?[s.vp[only]||s.pg[0]]:(st.fullMushaf?pgList({pg:[IMG_MIN,IMG_MAX]}):pgList(s));
 const tmode=true;
 if(tmode||!ps.every(imgOK)){const ps2=pgs(s,only);let h=`<div class="mpage${tmode?' flat':''}"><div class="minner">${ps2.map(p=>{if(tmode&&window.hkPageHTML){return '<div class="hkp">'+window.hkPageHTML(p).replace(/data-k="(\d+):(\d+)" onclick="tTap\(this\)"/g,function(m,sn,vn){var i=(+vn)-1;var base='data-k="'+sn+':'+vn+'" data-sn="'+sn+'" data-i="'+i+'"';return tap?(base+' onclick="playOne('+i+','+sn+')"'):base})+'</div>'}return mpLines(p,cur,sel,s.n,tap)}).join('')}</div></div>`;
  if(only==null&&isLong(s)){const k=st.pg-s.pg[0]+1,t=s.pg[1]-s.pg[0]+1;h+=`<div class="pager"><button onclick="goPg(-1)" ${st.pg<=s.pg[0]?'disabled':''}>→ السابقة</button><span>صفحة ${ar(st.pg)} <small>(${ar(k)} من ${ar(t)})</small></span><button onclick="goPg(1)" ${st.pg>=s.pg[1]?'disabled':''}>التالية ←</button></div>`}
  return h}
 imgCSS();
 const cv=(only!=null)?(s.vp[only]||s.pg[0]):null;
 let h='<div class="aybadge" id="aybadge" hidden></div><div class="mimgs">'+ps.map(p=>`<div class="mimg${cv===p?' now':''}" data-p="${p}" id="imgp${p}"><img src="pages/${p}.png" alt="صفحة ${p}" draggable="false"${ps.length>2?' loading="lazy"':''}></div>`).join('')+'</div>';
 return h}
function mushafPage(s,cur,sel,tap,only){return mpHTML(s,cur,sel,tap,only)}
window.hkFitTitle=function(){
 try{
  var h=document.querySelector('#app header.top h1');if(!h)return;
  h.style.removeProperty('--hkts');
  var base=parseFloat(getComputedStyle(h).fontSize)||18;
  if(h.scrollWidth<=h.clientWidth+2)return;
  var lo=10.5,hi=base,best=10.5;
  for(var i=0;i<14;i++){var m=(lo+hi)/2;h.style.setProperty('--hkts',m+'px');if(h.scrollWidth<=h.clientWidth+2){best=m;lo=m}else{hi=m}}
  h.style.setProperty('--hkts',best.toFixed(1)+'px');
 }catch(e){}
};
window.hkMarkCur=function(){try{var i=st.playing,sn=(st.playSn!=null?st.playSn:((st.cur&&st.cur.n)||null));document.querySelectorAll('.hkp .tw.on').forEach(function(e){e.classList.remove('on')});if(i!=null&&i>=0){var sel=(sn!=null)?('.hkp .tw[data-i="'+i+'"][data-sn="'+sn+'"]'):('.hkp .tw[data-i="'+i+'"]');document.querySelectorAll(sel).forEach(function(e){e.classList.add('on')})}}catch(e){}};
function paintMp(w,html){if(!w)return;w.innerHTML=html;fitMp(w);try{window.hkFitAll&&window.hkFitAll()}catch(e){};try{window.hkMarkCur()}catch(e){};if(document.fonts)document.fonts.ready.then(()=>{fitMp(w);try{window.hkFitAll&&window.hkFitAll()}catch(e){}})}
window.goPg=async d=>{const s=st.cur,w=$('#mpw');
 if(w&&w.querySelector('.mimgs')){const imgs=[...w.querySelectorAll('.mimg')];const i0=imgIndex(w);const t=imgs[Math.max(0,Math.min(imgs.length-1,i0+d))];if(t)w.scrollTo({top:t.offsetTop-w.offsetTop,behavior:'smooth'});return}
 st.pg=Math.max(s.pg[0],Math.min(s.pg[1],st.pg+d));await fontFor(st.pg);paintMp(w,mpHTML(s,st.playing,st.sel,true));
 try{var pn=document.getElementById('pgnow');if(pn)pn.textContent='صفحة '+ar(st.pg);var jz=document.querySelector('.pgbar .pgjz');if(jz)jz.textContent=juzOf(st.pg)}catch(e){}};
function imgIndex(w){const imgs=[...w.querySelectorAll('.mimg')];const top=w.getBoundingClientRect().top;let best=0,bd=1e9;imgs.forEach((el,k)=>{const r=el.getBoundingClientRect();const d=Math.abs(r.top-top);if(d<bd){bd=d;best=k}});return best}
function pgLabel(w){const imgs=[...w.querySelectorAll('.mimg')];if(!imgs.length)return;const k=imgIndex(w);const p=+imgs[k].dataset.p;
 const lab=document.getElementById('pglab');if(lab)lab.innerHTML='صفحة '+ar(p)+' <small>('+ar(k+1)+' من '+ar(imgs.length)+')</small>';
 const now=document.getElementById('pgnow');if(now)now.textContent='صفحة '+ar(p);const n2=document.getElementById('pgno2');if(n2)n2.textContent='صفحة '+ar(p);
 const rng=document.getElementById('pgrng');if(rng&&+rng.value!==p)rng.value=p;
 try{S.set('lastpg',p)}catch(e){}}
function juzOf(p){return 'الجزء الثلاثون'}
window.goPage=function goPage(pg,smooth){const w=document.getElementById('mpw');if(!w)return false;const e=w.querySelector('.mimg[data-p="'+pg+'"]');if(!e)return false;
 const dy=e.getBoundingClientRect().top-w.getBoundingClientRect().top;w.scrollTo({top:w.scrollTop+dy,behavior:smooth?'smooth':'auto'});pgLabel(w);return true};window.pgLabel=pgLabel;
window.onPg=(v,commit)=>{const pg=+v;const now=document.getElementById('pgnow');if(now)now.textContent='صفحة '+ar(pg);try{S.set('lastpg',pg)}catch(e){}
 const w=document.getElementById('mpw');if(!w)return;const el=w.querySelector('.mimg[data-p="'+pg+'"]');
 if(el){goPage(pg,commit);return}
 const n=st.cur&&st.cur.n;if(!n)return;st.fullMushaf=1;st.pgJump=pg;
 R.surah(n).then(()=>{setTimeout(function(){if(!goPage(pg,false))setTimeout(function(){goPage(pg,false)},250)},120)})}
const HAS_AUD=n=>n==99||n==110;
const ASZ={78:4.7,79:4.8,80:3.7,81:2.7,82:1.9,83:4.4,84:3.0,85:2.8,86:1.7,87:1.8,88:2.4,89:3.7,90:2.1,91:1.6,92:2.1,93:1.2,94:0.7,95:0.9,96:1.9,97:0.7,98:2.0,99:1.0,100:1.1,101:1.0,102:0.8,103:0.4,104:1.0,105:0.7,106:0.6,107:0.8,108:0.4,109:0.7,110:0.5,111:0.6,112:0.4,113:0.6,114:0.6};const ASZ_TOT=62.1;
const ASZB={78:4952471,79:5025036,80:3926885,81:2867208,82:2010676,83:4650948,84:3095243,85:2937956,86:1792950,87:1889167,88:2549849,89:3843191,90:2171331,91:1650757,92:2187261,93:1223010,94:776082,95:928636,96:1963981,97:779292,98:2080950,99:1038977,100:1200439,101:1088196,102:830834,103:437315,104:1026064,105:743349,106:635890,107:840821,108:389669,109:766382,110:520072,111:644292,112:375501,113:596229,114:669833};
function szOf(n){const b=ASZB[n]||0;return Math.round(b/104857.6)/10}
function szMB(v){return ar(v).replace('.','\u066B')}
/* ---- محرّك التنزيل: الطبقة الأصلية لو موجودة، وإلا حفظ المتصفح على الموقع ---- */
function dlNat(){try{return (window.HikmaNative&&window.HikmaNative.startSurah)?window.HikmaNative:null}catch(e){return null}}
function dlState(n){try{const N=dlNat();if(!N)return S.get('dl'+n,0)?'ok':'';const h=N.surahHave(n),t=N.surahTotal(n);if(t&&h>=t)return 'ok';if(N.surahBusy(n))return 'run';return h>0?'part':''}catch(e){return S.get('dl'+n,0)?'ok':''}}
window.dlHeadBtn=n=>{
 const s=dlState(n);
 if(s==='ok')return `<button class="dlhead ok" id="dlhb" onclick="hkDlSurah(${n})" aria-label="صوت السورة محفوظ على الجهاز">✔</button>`;
 if(s==='run')return `<button class="dlhead run" id="dlhb" onclick="hkDlSurah(${n})" aria-label="جارٍ التنزيل">…</button>`;
 if(s==='part')return `<button class="dlhead part" id="dlhb" onclick="hkDlSurah(${n})" aria-label="كمّل تنزيل صوت السورة">⬇</button>`;
 return `<button class="dlhead" id="dlhb" onclick="hkDlSurah(${n})" aria-label="نزّل صوت السورة للاستماع بدون إنترنت">⬇</button>`;
};
window.audHealth=()=>{
 try{
  const N=window.HikmaNative;
  const last=window.__audErr?' · آخر محاولة ما اشتغلتش ('+(navigator.onLine===false?'الإنترنت مقطوع':'الملف مش اتشغّل')+')':'';
  if(!N)return 'شغال من النت'+last;
  const tot=N.total()||564,have=N.have()||0;
  if(tot&&have>=tot)return 'شغال من الجهاز · '+ar(have)+' ملف محفوظ'+last;
  if(have>0)return 'شغال من الجهاز للي نزّلته، والباقي من النت · '+ar(have)+' ملف محفوظ'+last;
  return 'شغال من النت · مفيش ملفات محفوظة'+last;
 }catch(e){return 'شغال من النت'}
};
window.audSetState=()=>{
 try{
  const N=dlNat();
  if(!N){
   const done=audioSurahs().filter(x=>S.get('dl'+x.n,0)).length;
   return done?('متنزّل '+ar(done)+' سورة على الجهاز، بتشتغل بدون إنترنت'):('مش متنزّل · ٦٢٫١ ميجا للجزء كامل، أو سورة سورة من أيقونة التنزيل في شاشة السورة');
  }
  const tot=N.total(),have=N.have();
  if(have<=0)return 'مش متنزّل · ٦٢٫١ ميجا للجزء كامل، أو سورة سورة من أيقونة التنزيل في شاشة السورة';
  if(have>=tot)return 'متنزّل بالكامل على الجهاز · يعمل بدون إنترنت';
  return 'متنزّل '+ar(have)+' من '+ar(tot)+' مقطع · واللي نزّلته يشتغل بدون إنترنت';
 }catch(e){return 'التنزيل متاح في تطبيق الموبايل'}
};
function juzState(list){
 const N=dlNat();let ok=0,part=0,run=0;
 for(const s of list){
  if(N){try{const t=N.surahTotal(s.n),h=N.surahHave(s.n);if(t&&h>=t)ok++;else if(h>0)part++;if(N.surahBusy(s.n))run++}catch(e){}}
  else if(S.get('dl'+s.n,0))ok++;
 }
 if(run||(window.__jq&&window.__jqJuz===list.map(x=>x.n).join(',')))return 'run';
 if(ok>=list.length&&list.length)return 'ok';
 return (ok||part)?'part':'';
}
window.audJuzList=()=>{
 const L=audioSurahs(),g={};
 for(const s of L){let j='الجزء الثلاثون';try{j=juzOf((s.pg&&s.pg[0])||582)}catch(e){};(g[j]=g[j]||[]).push(s)}
 return Object.keys(g).map(k=>({label:k,surahs:g[k],size:g[k].reduce((a,s)=>a+(ASZB[s.n]||0),0)/1048576,state:juzState(g[k])}));
};
window.hkDlJuz=async ns=>{
 const all=audioSurahs(),list=all.filter(s=>ns.indexOf(s.n)>=0);
 if(!list.length)return;
 const N=dlNat();
 if(!N){for(const s of list){await hkDlSurah(s.n)}return}
 if(list.length>=all.length){try{N.start();toast('بنزّل المصحف كله…')}catch(e){toast('تعذّر بدء التنزيل')}return}
 if(window.__jq){toast('فيه تنزيل شغال دلوقتي');return}
 window.__jq=1;window.__jqJuz=list.map(x=>x.n).join(',');
 try{
  for(const s of list){
   if(dlState(s.n)==='ok')continue;
   await new Promise(res=>{
    try{N.startSurah(s.n)}catch(e){res();return}
    const t=setInterval(()=>{try{if(!N.surahBusy(s.n)){clearInterval(t);res()}}catch(e){clearInterval(t);res()}},700);
   });
  }
  toast('خلص تنزيل الجزء — يشتغل بدون إنترنت');
 }catch(e){toast('تعذّر التنزيل، تأكد من الإنترنت')}
 finally{window.__jq=0;window.__jqJuz='';if(/^#\/set/.test(location.hash||'')){try{R.set()}catch(e){}}}
};
window.hkDlRow=(pct,done,total,state)=>{
 const js=document.getElementById('jst'),jb=document.getElementById('jbtn');
 if(js)js.textContent=state==='ok'?'متنزّل':(state==='dl'?'بينزل '+ar(pct)+'٪':(state==='off'?'مفيش نت':'مش متنزّل'));
 if(jb){
  if(state==='ok'){jb.textContent='امسح';jb.className='jbtn ghost';jb.disabled=false;jb.onclick=function(){hkClearJuz(audioSurahs().map(x=>x.n))}}
  else if(state==='dl'){jb.textContent='بينزل…';jb.className='jbtn on';jb.disabled=true}
  else{jb.textContent='نزّل';jb.className='jbtn on';jb.disabled=false}
 }
};
window.hkClearJuz=ns=>{
 const N=dlNat();
 try{
  if(N){for(const n of ns){try{N.clearSurah(n)}catch(e){}}}
  else{for(const n of ns){S.set('dl'+n,0)}}
  toast('اتمسح صوت الجزء من الجهاز');
 }catch(e){toast('تعذّر المسح')}
 if(/^#\/set/.test(location.hash||'')){try{R.set()}catch(e){}}
};
window.hkDlS=function(sn,done,total,pct,state){
 const b=document.getElementById('dlsb'),m=document.getElementById('dasm'),hb=document.getElementById('dlhb');
 if(hb){
  if(state==='ok'){hb.textContent='✔';hb.className='dlhead ok'}
  else if(state==='dl'){hb.textContent=ar(pct)+'٪';hb.className='dlhead run'}
  else{hb.textContent='⬇';hb.className='dlhead'}
 }
 if(state==='ok'){S.set('dl'+sn,1);if(location.hash=='#/s/'+sn){R.surah(sn)}else{const t=document.getElementById('dlsb');if(t){t.disabled=false;t.style.opacity='1';t.textContent='✔ صوت السورة محفوظ'}}
  if(m)m.textContent='';toast('صوت السورة محفوظ — يعمل بدون إنترنت');return}
 if(state==='off'){if(b){b.disabled=false;b.style.opacity='1'}if(m)m.textContent='مفيش نت';if(b)b.textContent='⬇ نزّل صوت السورة · '+szMB(szOf(sn))+' ميجا';return}
 if(state&&state.indexOf('err')===0){
  if(b){b.disabled=false;b.style.opacity='1'}
  var _r=(state.split(':')[1]||'');var _why='التنزيل ما كملش — اتأكد من النت وجرّب تاني';
  if(/SSL|Cert|Handshake|Trust/i.test(_r))_why='التنزيل ما كملش — الجهاز مش قابض شهادة الموقع، جرّب تحديث النظام أو شبكة تانية';
  else if(/UnknownHost|Connect|Socket|Timeout/i.test(_r))_why='التنزيل ما كملش — مفيش اتصال بالنت';
  if(m)m.textContent=_why;if(b)b.textContent='⬇ نزّل صوت السورة · '+szMB(szOf(sn))+' ميجا';
  try{toast(_why)}catch(e){}
  return}
 if(b){b.disabled=true;b.style.opacity='.7';b.textContent='بنزّل '+ar(done)+' من '+ar(total)}
 if(m)m.textContent=ar(pct)+'٪';
 const js=document.getElementById('jst');
 if(js){js.textContent=state==='ok'?'متنزّل':(state==='dl'?'بينزل '+ar(pct)+'٪':'مش متنزّل')}
 const jb=document.getElementById('jbtn');
 if(jb){if(state==='ok'){jb.textContent='امسح';jb.className='jbtn ghost'}else if(state==='dl'){jb.textContent='بينزل…';jb.className='jbtn on';jb.disabled=true}else{jb.textContent='نزّل';jb.className='jbtn on';jb.disabled=false}}
};
window.hkDlSurah=async n=>{
 const s=SURAHS.find(x=>x.n==n);if(!s)return;
 if(dlState(n)==='ok'){toast('صوت السورة محفوظ بالفعل');return}
 const N=dlNat();
 if(N){try{N.startSurah(n);toast('بنزّل صوت السورة…')}catch(e){toast('تعذّر بدء التنزيل')}return}
 /* الموقع: حفظ في المتصفح */
 if(!window.caches){toast('المتصفح ده مش بيدعم الحفظ');return}
 const b=document.getElementById('dlsb');
 try{const c=await caches.open('hikma-audio');let k=0;
  for(let i=0;i<s.ayat.length;i++){
   const u=new URL(audSrc(n,i),location.href).href;
   if(!(await c.match(u))){const r=await fetch(u,{cache:'reload'});if(!r.ok)throw 0;await c.put(u,r)}
   k++;if(b)b.textContent='بنزّل '+ar(k)+' من '+ar(s.ayat.length);
  }
  S.set('dl'+n,1);toast('صوت السورة محفوظ — يعمل بدون إنترنت');
  if(st.cur&&st.cur.n==n)R.surah(n);
 }catch(e){toast('تعذّر التنزيل، تأكد من الإنترنت وحاول تاني');
  if(b){b.disabled=false;b.style.opacity='1';b.textContent='⬇ نزّل صوت السورة · '+szMB(szOf(n))+' ميجا'}}
};
window.hkDlAll=async()=>{
 const N=dlNat();
 if(N){try{N.start();toast('بنزّل الجزء كامل…')}catch(e){toast('تعذّر بدء التنزيل')}return}
 try{await dlAll()}catch(e){}
};

function dlPanel(s){if(s.noaudio)return `<div class="dlbox soft"><div class="dlr"><span class="dli">♡</span><div class="dlt"><b>الصوت قادم قريبًا بصوت الشيخ</b><small>الآن تقدر تقرأ السورة وتتابع الآيات وتكرّرها كما تحب</small></div></div></div>`;const stt=dlState(s.n),d=stt==='ok'?1:0,mb=ASZ[s.n]?szMB(szOf(s.n))+' ميجا':'';
 return `<div class="dlbox" id="dlbox"><div class="dlr"><span class="dli">${d?'✔':'⬇'}</span><div class="dlt"><b>${d?'صوت السورة محفوظ على جهازك':'صوت السورة للاستماع بدون إنترنت'}</b><small id="dlsm">${d?'يعمل الآن بدون إنترنت':'الحجم '+mb+' • تنزّله وقت ما تحب'}</small></div></div><div class="dlbar"><i id="dlfill" style="width:${d?100:0}%"></i></div>${d?'':`<button class="btn teal" id="dlbtn" onclick="dlSurah(${s.n})">نزّل صوت السورة · ${mb}</button>`}<div class="dlmore">أو <a onclick="dlAll()">نزّل الجزء كامل · ${szMB(ASZ_TOT)} ميجا</a><small id="dasm"></small></div></div>`}
window.dlSurah=n=>hkDlSurah(n);

// ---- تسجيلاتي: حفظ دائم لتسجيلات الطفل على جهازه
function recAll(){try{return JSON.parse(localStorage.getItem('recs')||'{}')}catch(e){return {}}}
function recKey(sn,i){return sn+'-'+i}
function recSave(sn,i,data){const r=recAll();r[recKey(sn,i)]=data;try{localStorage.setItem('recs',JSON.stringify(r))}catch(e){alert('مساحة الجهاز امتلأت، امسح بعض التسجيلات')}}
function recGet(sn,i){return recAll()[recKey(sn,i)]||null}
window.hkRecsBlock=function(){
 try{
  if(location.hash.indexOf('#/learn/')!==0||!st.cur)return '';
  const s=st.cur,r=recAll(),ks=Object.keys(r).filter(k=>k.indexOf(s.n+'-')===0).map(k=>+k.split('-')[1]).sort((a,b)=>a-b);
  let h='<button class="btn white recbtn" onclick="hkToggleRecs()">● تسجيلاتي'+(ks.length?' '+ar(ks.length):'')+'</button>';
  if(st.recsOpen){
   h+=ks.length?('<div class="recbody" style="margin-top:10px"><div class="chips">'+ks.map(i=>'<button class="chip" onclick="playRec('+s.n+','+i+')">▶ آية '+ar(i+1)+'</button>').join('')+ks.map(i=>'<button class="chip" onclick="delRec('+s.n+','+i+')">✕ آية '+ar(i+1)+'</button>').join('')+'</div><button class="btn white" onclick="clearRecs()">مسح الكل</button></div>')
    :'<div class="recbody" style="margin-top:10px"><div class="note">لسه مفيش تسجيلات — دوس «سجّل» وانت بتردّد وهتلاقيها هنا</div></div>';
  }
  return h;
 }catch(e){return ''}
};
window.hkToggleRecs=function(){st.recsOpen=!st.recsOpen;try{repaintMic()}catch(e){}};
function recDel(sn,i){const r=recAll();delete r[recKey(sn,i)];try{localStorage.setItem('recs',JSON.stringify(r))}catch(e){}}
window.playRec=(sn,i)=>{const d=recGet(sn,i);if(!d)return;if(st.prev)st.prev.pause();st.prev=window.regAudio?window.regAudio(new Audio(d)):new Audio(d);st.prev.play().catch(()=>{})};
window.delRec=(sn,i)=>{recDel(sn,i);R.surah(st.cur.n)};
window.clearRecs=()=>{if(confirm('مسح كل التسجيلات؟')){try{localStorage.removeItem('recs')}catch(e){};if(location.hash.indexOf('#/learn/')===0){try{repaintMic()}catch(e){}}else{R.surah(st.cur.n)}}};
function recPanel(s){const r=recAll(),ks=Object.keys(r).filter(k=>k.indexOf(s.n+'-')===0).map(k=>+k.split('-')[1]).sort((a,b)=>a-b);
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex">●</span><b>تسجيلاتي</b><small>${ks.length?ar(ks.length)+' آية سجّلتها':'لسه مفيش تسجيلات — دوس «سجّل» وردّد'}</small></div>${ks.length?`<div class="chips">${ks.map(i=>`<button class="chip" onclick="playRec(${s.n},${i})">▶ آية ${ar(i+1)}</button>`).join('')}</div><div class="chips">${ks.map(i=>`<button class="chip" onclick="delRec(${s.n},${i})">✕ آية ${ar(i+1)}</button>`).join('')}</div><button class="btn white" onclick="clearRecs()">مسح الكل</button>`:''}</div>`}
function repPanel(s){if(!st.sel.size||[...st.sel].some(i=>i>=s.ayat.length))st.sel=new Set([0]);const ix=[...st.sel].sort((a,b)=>a-b),f=ix[0],t=ix[ix.length-1],o=v=>s.ayat.map((_,i)=>`<option value="${i}" ${i==v?'selected':''}>${ar(i+1)}</option>`).join('');
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex"><svg class="rsv" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span><b>التكرار</b><small>اختر من أي آية إلى أي آية</small></div><div class="rr"><label>من الآية<select id="rf" onchange="setRange()">${o(f)}</select></label><label>إلى الآية<select id="rt" onchange="setRange()">${o(t)}</select></label><button class="chip ${ix.length==s.ayat.length?'on':''}" onclick="allSurah()">السورة كلها</button></div><div class="rr" style="margin-top:10px"><label style="font-weight:800;font-size:14px">السرعة</label><div class="chips" style="margin:0">${RATES.map(r=>`<button class="chip rspdchip ${rateNow()==r?'on':''}" onclick="setRate(${r})">${r==0.75?'٠.٧٥×':(r==1?'١×':'١.٢٥×')}</button>`).join('')}</div></div><button class="btn" onclick="location.hash='#/setup'"><span style="display:inline-flex;vertical-align:middle;margin-left:8px"><svg class="rsv" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span>ردّد ${f==t?'الآية '+ar(f+1):(ix.length==s.ayat.length?'السورة كلها':'الآيات '+ar(f+1)+' إلى '+ar(t+1))}</button></div>`}
window.allSurah=()=>{const s=st.cur;st.sel=new Set(s.ayat.map((_,i)=>i));R.surah(s.n)};
window.setRange=()=>{let f=+$('#rf').value,t=+$('#rt').value;if(t<f)t=f;st.sel=new Set();for(let i=f;i<=t;i++)st.sel.add(i);R.surah(st.cur.n)};
window.tog=i=>{if(st.sel.has(i)&&st.sel.size>1)st.sel.delete(i);else st.sel.add(i);R.surah(st.cur.n)};
R.setup=()=>{const idx=[...st.sel].sort((a,b)=>a-b);
 app.innerHTML=head('إعدادات الترديد',idx.length?`من الآية ${ar(idx[0]+1)} إلى ${ar(idx[idx.length-1]+1)}`:'',1)+
 `<div class="sec2">كم مرة نردّد؟</div><div class="chips">${[1,2,3,4,5].map(c=>`<button class="chip ${st.count==c?'on':''}" onclick="st.count=${c};R.setup()">${c==5?'خمس مرات':ar(c)}</button>`).join('')}</div>
 <div class="sec2">إيقاف تلقائي لما أسكت؟</div><div class="chips">${[[true,"نعم"],[false,"لأ"]].map(([v,l])=>`<button class="chip ${!!st.autoStop===v?"on":""}" onclick="st.autoStop=${v};R.setup()">${l}</button>`).join("")}</div>
 <div class="sec2">ماذا أسمع؟</div><div class="chips">${[['both','الشيخ ثم أنا أردّد'],['only','الشيخ فقط']].map(([m,l])=>`<button class="chip ${st.mode==m?'on':''}" onclick="st.mode='${m}';R.setup()">${l}</button>`).join('')}</div>
 ${micOn()&&st.mode=='both'?`<div class="sec2">متى ننتقل للآية التالية؟</div><div class="chips">${[[true,'لما أسكت (بالميكروفون)'],[false,'بعد وقفة ثابتة']].map(([v,l])=>`<button class="chip ${S.get('auto',true)==v?'on':''}" onclick="S.set('auto',${v});R.setup()">${l}</button>`).join('')}</div><div class="note">نسمعك بالميكروفون لنعرف أنك خلصت لما تسكت. الصوت لا يُسجَّل ولا يُرفع.</div>`:''}
 <div style="flex:1"></div><button class="btn" onclick="start()">ابدأ الترديد ▶</button>`+nav('h')};
// ---- audio engine (placeholder timing until real recordings exist)
let aud=null,timer=null;
const AUDV=2,AUDVS={};const AUDVF={78:11,79:11,80:10,81:9,83:6,84:11,85:8,86:7,87:9,88:8,89:9,90:7,91:9,92:7,93:7,94:8,95:7,96:8,97:7,98:9,99:9,100:9,101:7,102:7,103:7,104:7,105:8,106:7,107:8,108:7,109:7,110:7,111:7,112:7,113:8,114:8};Object.assign(AUDVS,AUDVF);function audSrc(sn,i){
 const f='a'+sn+'-'+(i+1)+'.mp3';
 try{
  const N=window.HikmaNative;
  if(N){
   if(!window.__audRemote){
    try{if(N.surahTotal(sn)&&N.surahHave(sn)>=N.surahTotal(sn)){
      var bad=false;
      try{if(N.audioSize&&N.audioSize(f)<10240)bad=true}catch(e){}
      if(bad&&!window.__audRemote){return N.remoteBase()+f+'?r='+(AUDVS[sn]||AUDV)}
      if(window.__audTry===2)return N.localBase()+f;
      try{if(N.audioBase)return N.audioBase()+f}catch(e){}
      return N.localBase()+f;
    }}catch(e){}
   }
   return N.remoteBase()+f+'?r='+(AUDVS[sn]||AUDV);
  }
 }catch(e){}
 return (window.AUD_BASE||'')+f+(window.AUD_BASE?'':'?r='+(AUDVS[sn]||AUDV));
}
function audCb(u){try{if(u.indexOf('file:')===0)return u}catch(e){};return u+(u.indexOf('?')>=0?'&':'?')+'cb='+Date.now()}
const RATES=[1,1.25,1.5,2];
function rateLbl(r){return r==1?'×1':(r==1.25?'×1.25':(r==1.5?'×1.5':'×2'))}
function rateNow(){try{const r=S.get('rate',1);return RATES.indexOf(r)>=0?r:1}catch(e){return 1}}
function volNow(){try{const v=S.get('vol',1);return (typeof v==='number'&&v>=0&&v<=1)?v:1}catch(e){return 1}}
window.setVol=v=>{v=Math.max(0,Math.min(1,+v||0));try{S.set('vol',v)}catch(e){};try{if(aud)aud.volume=v}catch(e){};const el=document.getElementById('volpct');if(el)el.textContent=Math.round(v*100)+'٪'};
window.setRate=r=>{r=+r||1;try{S.set('rate',r)}catch(e){};try{if(aud)aud.playbackRate=r}catch(e){};
 try{document.querySelectorAll('.mspd .chip,.rspdchip,.lspd .chip').forEach(function(b){b.classList.toggle('on',+(b.dataset.r||0)===r)})}catch(e){}
 if(st._paint)paintRun(st._paint.s,st._paint.idx,st._paint.i,st._paint.rep,st._paint.msg,st._paint.auto)};
function playAyah(sn,i,words,onStart,startAt){try{window.__audTry=0}catch(_){};return new Promise(res=>{let done=false,watch=null,fired=false;const fire=()=>{if(!fired){fired=true;try{clearTimeout(window.__hkWd)}catch(_){};window.__audErr=0;try{window.__hl=window.__hl||{};window.__hl.start=performance.now();onStart&&onStart()}catch(_){}}};const fin=()=>{if(!done){done=true;try{clearInterval(watch)}catch(_){};try{clearTimeout(watch)}catch(_){};try{if(window.__audFin===fin)window.__audFin=null}catch(_){};res()}};try{window.__audFin=fin}catch(_){};
 const est=()=>(1200+words*350)/(window.SPEED||1),fail=()=>{
  window.__audErr=(window.__audErr||0)+1;
  try{const b=document.querySelector('.runbox .bubble');if(b)b.textContent='تعذّر تشغيل الصوت — اتأكد من الإنترنت وحاول تاني'}catch(_){}
  try{if(window.toast)toast('تعذّر تشغيل الصوت — اتأكد من الإنترنت وحاول تاني')}catch(_){}
  timer=setTimeout(fin,est())};
 if(SURAHS.find(x=>x.n==sn).noaudio){timer=setTimeout(fin,est());return}
 const a=window.regAudio?window.regAudio(new Audio(audSrc(sn,i))):new Audio(audSrc(sn,i));aud=a;try{window.__diagAud=a;window.__diagLast=String(a.src||'')}catch(_){}
 try{['play','playing','waiting','stalled','ended','emptied','loadstart','error','durationchange','seeking','seeked','pause','canplay'].forEach(function(ev){a.addEventListener(ev,function(){try{window.__hkPush&&window.__hkPush(ev,'ct='+(Math.round((a.currentTime||0)*10)/10))}catch(_){}})})}catch(_){};try{a.addEventListener('playing',function(){setTimeout(function(){try{window.hkBgStart&&window.hkBgStart()}catch(e){}},500)},{once:true})}catch(_){};try{window.__audAll=window.__audAll||[];window.__audAll.push(a)}catch(_){};a.onended=fin;const rt=rateNow();try{a.playbackRate=rt;a.defaultPlaybackRate=rt;a.volume=volNow()}catch(_){};let _rt=0;const srcOf=u=>/^file:|hikma\.local/.test(String(u))?'محلي':'سيرفر';
const logTry=(u,r)=>{try{window.__hkTries=window.__hkTries||[];window.__hkTries.push(srcOf(u)+' · '+r);if(window.__hkTries.length>5)window.__hkTries.shift()}catch(_){}};
const showErr=(code)=>{try{const host=document.getElementById('app');if(!host)return;let el=document.getElementById('auderr');if(!el){el=document.createElement('div');el.id='auderr';el.className='auderr';host.insertBefore(el,host.firstChild)}el.innerHTML='<span>تعذّر التشغيل — المصدر: '+srcOf(a.src)+' — كود: '+code+'</span><button onclick="window.__hkRetry&&window.__hkRetry()">جرّب مصدر تاني</button>'}catch(_){}};
window.__hkRetry=()=>{try{_rt=0;window.__audRemote=1;window.__audTry=3;a.src=audCb(audSrc(sn,i));logTry(a.src,'يدوي');a.play().catch(fail);arm();const e=document.getElementById('auderr');if(e)e.remove()}catch(_){}};
const adv=(why)=>{
  logTry(a.src,why||'فشل');
  if(_rt===0){_rt=1;try{window.__audTry=2;a.src=audCb(audSrc(sn,i));a.play().catch(fail);arm();return}catch(_){}}
  if(_rt===1){_rt=2;try{window.__audRemote=1;a.src=audCb(audSrc(sn,i));a.play().catch(fail);arm();return}catch(_){}}
  showErr((a.error&&a.error.code)?a.error.code:'0');fail();
};
window.__hkWd=setTimeout(function(){if(done||fired)return;try{if(a.currentTime>0||a.readyState>=3)return}catch(_){};adv('تعليق ٢ث')},2000);
a.onerror=()=>{try{clearTimeout(window.__hkWd)}catch(_){};adv('خطأ '+((a.error&&a.error.code)||'?'))};
 const arm=()=>{try{clearInterval(watch)}catch(_){};let lt=-1,la=Date.now();watch=setInterval(()=>{if(done)return;if(a.ended){return fin()}const t=a.currentTime||0;if(t>lt+0.02){lt=t;la=Date.now();return}const lim=(a.duration&&isFinite(a.duration)&&a.duration>0)?Math.max(9000,(a.duration*1000)/rateNow()+4000):Math.max(est()*3,14000);if(Date.now()-la>lim){fin()}},500)};
 a.onplaying=fire;a.ontimeupdate=()=>{try{if(a.currentTime>0)fire();if(a.duration&&isFinite(a.duration)&&a.currentTime>=a.duration-0.25){try{window.__hkPush&&window.__hkPush('near-end','ct='+(Math.round(a.currentTime*100)/100))}catch(_){};fin()}}catch(_){}};a.play().catch(()=>{setTimeout(()=>{a.play().catch(fail)},150)});
 const seekTo=()=>{try{if(startAt>0&&isFinite(a.duration)&&startAt<a.duration-0.25&&Math.abs((a.currentTime||0)-startAt)>0.6){a.currentTime=startAt;window.__hkPush&&window.__hkPush('seek','→'+Math.round(startAt*10)/10)}}catch(_){}};
 try{a.addEventListener('loadedmetadata',seekTo);a.addEventListener('canplay',seekTo)}catch(_){}
 arm();a.onloadedmetadata=()=>{a.dataset.d=a.duration*1000;try{window.__lastDur=(a.duration||0)*1000}catch(_){};try{a.playbackRate=rateNow()}catch(_){};try{if(startAt>0&&isFinite(a.duration)&&startAt<a.duration-0.25)a.currentTime=startAt}catch(_){};try{clearTimeout(window.__hkWd2);window.__hkWd2=setTimeout(function(){if(!done){try{window.__hkPush&&window.__hkPush('timeout-end','')}catch(_){};fin()}},Math.max(3000,((a.duration||8)*1000)+2500))}catch(_){};arm()};try{window.hkPosTick&&hkPosTick()}catch(_){};try{setInterval(function(){try{var A=(window.__audAll||[]).slice(-1)[0];if(!A||A.paused||!isFinite(A.duration)||A.duration<=0)return;var pct=Math.round((A.currentTime/A.duration)*100);var nm=(window.SURAHS||[]).filter(function(x){return x.n==(st.playSn||(st.cur&&st.cur.n))})[0];window.HikmaNative&&window.HikmaNative.bgPos&&window.HikmaNative.bgPos(pct,'سورة '+((nm&&nm.name)||'')+' · آية '+((st.lastAyah!=null?st.lastAyah:0)+1))}catch(_){}},1000)}catch(_){}})}
function stopAll(){try{clearTimeout(window.__hkWd);clearTimeout(window.__hkWd2);window.__hkWd=0;window.__hkWd2=0;if(st._ltRes){try{st._ltRes()}catch(_){};st._ltRes=null}if(st._lt){clearTimeout(st._lt);st._lt=null}}catch(_){};try{window.__hkStopN=(window.__hkStopN||0)+1;if(window.__hkUserStop){window.__hkUserStop=0}else{window.__hkStopAuto=(window.__hkStopAuto||0)+1;try{var L=(new Error()).stack.split('\n')[2]||'';window.__hkStopLast=L.trim().replace(/^at\s+/,'').replace(/^.*\//,'').slice(0,30)}catch(_){}}}catch(_){};setTimeout(function(){try{window.hkBgStop&&window.hkBgStop()}catch(e){}},50);try{if(window.__audFin)window.__audFin()}catch(e){};try{(window.__audAll||[]).forEach(function(x){try{if(x&&!x.paused)x.pause()}catch(_){}});window.__audAll=[]}catch(e){};if(aud){aud.pause();aud=null}try{window.__audAll=[]}catch(_){};window.__playTok=(window.__playTok||0)+1;clearTimeout(timer);if(st.tick){clearInterval(st.tick);st.tick=null}if(st.run)st.run.stop=true}
const sleep=ms=>new Promise(r=>{timer=setTimeout(r,ms/(window.SPEED||1))});
window.playOne=async (i,sn)=>{try{st.lastAyah=+i}catch(_){};try{var _cs=(st.cur&&st.cur.n!=null)?+st.cur.n:null;if(_cs!=null&&(sn==null||+sn!==_cs)){window.__hkPush&&window.__hkPush('sn-fix','asked '+sn+' → '+_cs);sn=_cs}if(sn!=null)st.playSn=+sn}catch(_){};try{if(window.learnState){var LL=learnState();if(LL&&LL.on){window.__hkPush&&window.__hkPush('playOne-blocked','learn');return}}}catch(_){};try{var K=(sn||'')+'/'+i;var N=Date.now();window.__hkOneN=(window.__hkOneN||0)+1;if(window.__hkLastOne===K&&N-(window.__hkLastOneAt||0)<1000){window.__hkOneDup=(window.__hkOneDup||0)+1;window.__hkPush&&window.__hkPush('playOne-dup','#'+window.__hkOneN);return}window.__hkLastOne=K;window.__hkLastOneAt=N;window.__hkPush&&window.__hkPush('playOne','#'+window.__hkOneN)}catch(_){};window.__hkUserStop=1;stopAll();const tok=(window.__playTok||0)+1;window.__playTok=tok;
 let s=st.cur;
 if(sn!=null&&(!s||+s.n!==+sn)){try{const t=await ensure(+sn);if(t&&t.ayat)s=t}catch(e){}}
 if(!s||!s.ayat)return;
 st.playSn=+s.n;try{mark(i)}catch(e){};window.__hl={tap:performance.now()};await playAyah(s.n,i,s.ayat[i].split(' ').length,()=>{if(tok===(window.__playTok||0))mark(i)});if(tok===(window.__playTok||0)){mark(-1);st.playSn=null}};
async function mark(i){st.playing=i>=0?i:undefined;if(i>=0){try{hkPos.sn=(st.playSn!=null?+st.playSn:((st.cur&&st.cur.n)||null));hkPos.i=i;hkPos.t=0}catch(e){}}try{window.hkMarkCur&&window.hkMarkCur()}catch(e){};document.querySelectorAll('.mw.now,.mimg.now').forEach(e=>e.classList.remove('now'));var _bd=document.getElementById('aybadge');if(_bd&&i<0){_bd.removeAttribute('data-on')}if(i<0)return;const c=st.cur,w=$('#mpw');const psn=(st.playSn!=null?+st.playSn:(c?+c.n:null));
 if(w&&w.querySelector('.mimgs')){if(psn!=null&&(!c||psn!==+c.n))return;const p=c.vp[i];const el=p?w.querySelector('.mimg[data-p="'+p+'"]'):null;if(el){el.classList.add('now');const bd=document.getElementById('aybadge');if(bd){bd.setAttribute('data-on','1');bd.textContent='الآية '+ar(i+1)+' من '+ar(c.ayat.length)}if(Math.abs(el.offsetTop-w.offsetTop-w.scrollTop)>12)w.scrollTo({top:el.offsetTop-w.offsetTop,behavior:'smooth'})}return}
 if(w&&isLong(c)&&c.vp[i]&&c.vp[i]!=st.pg){st.pg=c.vp[i];await fontFor(st.pg);paintMp(w,mpHTML(c,st.playing,st.sel,true))}
 const l=[...document.querySelectorAll(`.mw[data-i="${i}"]`)].filter(e=>!e.dataset.sn||psn==null||+e.dataset.sn===psn);l.forEach(e=>e.classList.add('now'));if(l[0])l[0].scrollIntoView({block:'center',behavior:'smooth'})}
window.start=async()=>{stopAll();const s=st.cur,idx=[...st.sel].sort((a,b)=>a-b);st.starting=true;st.playSn=+s.n;
 if(st.mode=='both'&&S.get('auto',true)&&S.get('mic',true))await Promise.race([openSense(),new Promise(r=>setTimeout(r,12000))]);else closeSense();
 if(location.hash!='#/run'){location.hash='#/run';await new Promise(r=>setTimeout(r,60))}
 await Promise.all(idx.map(i=>fontFor(s.vp[i])));const run=st.run={stop:false};st.starting=false;
 for(let rep=1;rep<=st.count&&!run.stop&&st.run===run;rep++){
  for(const i of idx){if(run.stop||st.run!==run)return;paintRun(s,idx,i,rep,s.noaudio?'تابِع الآية…':'يقرأ الشيخ…');const w=s.ayat[i].split(' ').length;
   await playAyah(s.n,i,w,()=>mark(i));if(run.stop||st.run!==run)return;
   if(st.mode=='both'){await turn(s,idx,i,rep,w)}}}
 if(!run.stop){const p=S.get('prog',{});const o=p[s.n]||{stars:0,ayat:[]};o.stars=Math.min(3,o.stars+1);o.ayat=[...new Set([...o.ayat,...idx])];p[s.n]=o;S.set('prog',p);S.set('gs',s.n);
  const d=S.get('days',[]);const t=new Date().toISOString().slice(0,10);if(!d.includes(t))S.set('days',[...d,t]);
  const gain=earn(20*idx.length);const ns=Math.min(idx.length,3);addStars(ns);st.last={n:idx.length,rep:st.count,gain,stars:ns};location.hash='#/praise'}};
function micBanner(){if(st.sense)return '<div class="micb ok">🎤 الميكروفون شغال — رَدِّد بصوت واضح</div>';return '<div class="micb bad"><b>🎤 الميكروفون مش شغال</b><span>'+micHelp()+'</span><button onclick="retryMic()">جرّب الميكروفون تاني</button></div>'}
window.retryMic=async()=>{await openSense();if(st._paint)paintRun(st._paint.s,st._paint.idx,st._paint.i,st._paint.rep,st._paint.msg,st._paint.auto)};
function paintRun(s,idx,i,rep,msg,auto){st.lastAyah=i;st._paint={s,idx,i,rep,msg,auto};if(location.hash!='#/run')return;const tot=st.count*idx.length,done=(rep-1)*idx.length+idx.indexOf(i);
 app.innerHTML=head('الترديد',`المرة ${ar(rep)} من ${ar(st.count)}`)+`<div id="mpwr" style="margin-top:8px;max-height:27vh;overflow:auto">${mpHTML(s,i,new Set(idx),false,i)}</div>
 <div class="runbox"><img class="mas" src="${gender()||'boy'}.jpg" alt=""><div class="bubble">${msg}</div></div><div class="bar"><div style="width:${done/tot*100}%"></div></div><div style="text-align:center;font-size:15px;font-weight:800;color:#1F8A5F;margin:10px 0 0">المرة ${ar(rep)} من ${ar(st.count)}</div><div style="flex:1"></div>
 ${auto?'<div class="lvbar"><i id="lvf"></i></div><div class="autot">نكمل تلقائيًا لما تسكت</div>':''}${auto&&msg.startsWith('دورك')?micBanner():''}<div class="runctl">${auto?'<button class="btn teal" onclick="st.skip=true">خلصت ✓</button>':''}${micOn()&&(msg.startsWith('دورك')||st.rec)?micBtn():''}</div><div style="flex:1"></div>${s.noaudio?'<div class="note">الصوت قادم قريبًا بصوت الشيخ</div>':''}${st.myrec?`<button class="btn teal" onclick="pauseRun();location.hash='#/listen'">استمع لنفسك</button>`:''}<button class="btn white" onclick="window.__hkUserStop=1;stopAll();goBack()">إيقاف</button>`+nav('h');try{window.hkFitWidth&&window.hkFitWidth(document.getElementById('mpwr'))}catch(e){};const nw=document.querySelector('.mw.now');if(nw)nw.scrollIntoView({block:'nearest'})}
R.run=()=>{if(!st.starting&&(!st.run||st.run.stop))location.hash='#/'};
R.praise=()=>{const g=gender()||'boy',P=PRAISE[g],l=st.last||{n:2,rep:5};
 app.innerHTML=`<div class="praise" style="background:${g=='boy'?'#FFF1C9':'#FFE9EC'}"><div style="height:24px"></div><div class="pop"><span class="star">★</span><span class="star">★</span><span class="star">★</span></div>
 <img class="pop" src="${g}.jpg" alt=""><div class="big pop" style="color:${g=='boy'?'#F26B4F':'#7E57C2'}">${P.h}</div>
 <div style="font-size:17px;margin:8px 20px;color:#444">${P.s(ar(l.rep)+' مرات')}</div>${l.gain?`<div class="note" style="background:#fff;color:#7a5a16;font-weight:800">كسبتَ ${fmt(l.gain)} وقت لعب ★</div>`:''}${l.stars?`<div class="note" style="background:#fff;color:#7a5a16;font-weight:800">نجوم جديدة: ${'★'.repeat(l.stars)}</div>`:''}
 <div class="note" style="background:#FFF1C9;color:#7a5a16;font-weight:800">★ رصيدك في رحلة الكنز: ${fmt(S.get('bal',0)||0)}</div><div style="flex:1"></div>
 <button class="btn teal" onclick="location.hash='#/games'">🎮 روح للألعاب</button>
 <button class="btn white" onclick="location.hash='#/s/${(l.sn||st.cur?.n||78)}'">رجوع للسورة</button><div style="height:8px"></div>${nav('h')}</div>`};
function gateQ(){const a=12+Math.floor(Math.random()*40),b=11+Math.floor(Math.random()*40);st.gate={a:a,b:b,ans:a+b};
 return `<div class="gate"><div class="gt2">مساحة الأهل</div><p>للأهل فقط: اكتب ناتج الجمع لتدخل</p><div class="gq">${ar(a)} + ${ar(b)} = ؟</div><input id="gin" class="tin" type="number" inputmode="numeric" autocomplete="off" aria-label="الجواب"><div id="gfb" class="gfb"></div><button class="btn teal" onclick="gateCheck()">دخول</button><button class="lnk" onclick="location.hash='#/'">رجوع للرئيسية</button></div>`}
window.gateCheck=()=>{const el=$('#gin'),v=parseInt(el?el.value:'',10);
 if(v===st.gate.ans){st.pgate=true;return R.parents()}
 const q=document.querySelector('.gate');if(q)q.outerHTML=gateQ();
 const f=$('#gfb');if(f)f.textContent='الإجابة غير صحيحة، جرّب سؤال جديد'}
R.about=()=>{app.className='';
 const row=(t,b)=>`<div class="card aboutc" style="cursor:default"><div class="t"><b>${t}</b><small>${b}</small></div></div>`;
 app.innerHTML=head('عن التطبيق','المصادر والحقوق',1)+
 `<div class="card aboutc" style="cursor:default"><div class="t"><b>${window.LANG=='en'?'How memorisation works':'إزاي الطفل يحفظ؟'}</b><small>${window.LANG=='en'?'Memorising happens on the surah screen: tap Repeat, choose the ayah range and how many times, and the child repeats after the Sheikh. Stars, play credit, games and the certificate are rewards and follow-up, not a replacement for memorising.':'الحفظ بيحصل في شاشة السورة: دوس «ترديد»، حدد من آية لآية وعدد المرات، والطفل يردد ورا تلاوة الشيخ. النجوم ورصيد اللعب والألعاب والشهادة كلها مكافأة ومتابعة، مش بديل عن الحفظ.'}</small></div></div>`+
 `<div class="sec2">التطبيق</div>`+row('المصحف المرتل — مركز الحكمة','للشيخ محمد إبراهيم السكندري • تابع لمركز الحكمة وموقعه <span class="u" dir="ltr">alhikma-center.github.io</span><br>التطبيق مجاني، بلا إعلانات، ويعمل بدون إنترنت بعد أول تحميل. لا نجمع أي بيانات.<br>© مركز الحكمة')+
 `<div class="sec2">نص المصحف وتقسيم الصفحات</div>`+row('DigitalKhatt — نص مصحف المدينة (٦٠٤ صفحات)','الرخصة: MIT • © 2020–present DigitalKhatt contributors<br>المصدر: <span class="u" dir="ltr">github.com/DigitalKhatt/digitalkhatt-js</span><br>نص الرخصة كامل داخل التطبيق: <span class="u" dir="ltr">licenses/DigitalKhatt-MIT.txt</span>')+
 `<div class="sec2">خط المصحف</div>`+row('DigitalKhatt New Madina','الرخصة: SIL Open Font License 1.1 • © 2020–2023 Amine Anane ومساهمو DigitalKhatt<br>المصدر: <span class="u" dir="ltr">github.com/DigitalKhatt/madinafont</span><br>نص الرخصة كامل داخل التطبيق: <span class="u" dir="ltr">licenses/OFL-1.1-DigitalKhatt.txt</span>')+
 `<div class="sec2">خطوط الواجهة</div>`+row('Cairo • Amiri • Aref Ruqaa • Reem Kufi','الرخصة: SIL Open Font License 1.1 • من Google Fonts')+
 `<div class="sec2">الصوت</div>`+row('تلاوة القرآن','بصوت الشيخ محمد إبراهيم السكندري • © مركز الحكمة')+
 `<div style="flex:1"></div>`+(window.hkVerLine?window.hkVerLine():'')+nav('p')};
R.parents=()=>{if(!st.pgate){app.innerHTML=head('ركن الأهل','للأهل فقط • بدون حساب • بدون إعلانات')+(window.hkHint?window.hkHint('gate'):'')+gateQ()+(window.hkVerLine?window.hkVerLine():'')+nav('p');return}
 const p=S.get('prog',{}),d=S.get('days',[]),x=starToday(),g=goalN(),tot=starsTotal(),h=S.get('hist',{}),ch=challenges(),ok=ch.filter(c=>c.ok).length;
 const D7=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 const last7=[...Array(7)].map((_,k)=>{const dt=new Date(Date.now()-(6-k)*864e5);const key=dt.toISOString().slice(0,10);return {n:h[key]||0,lbl:D7[dt.getDay()]}});
 const mx=Math.max(1,...last7.map(o=>o.n));
 const prog=SURAHS.filter(s=>p[s.n]).map(s=>{const o=p[s.n];return `<div class="card"><div class="t"><b>سورة ${s.name}</b><small>${ar(o.ayat.length)} من ${ar(s.count)} آية تم ترديدها</small></div>${(o.stars||0)>0?stars(Math.min(3,o.stars)):''}</div>`}).join('');
 const chip=(on,label,go)=>`<button class="chip ${on?'on':''}" onclick="${go}">${label}</button>`;
 app.innerHTML=head('ركن الأهل','متابعة بسيطة • بدون حساب • بدون إعلانات')+
 `<div class="sec">اليوم</div><div class="pstat"><div><b>${ar(x.s)}</b><small>نجوم اليوم</small></div><div><b>${ar(tot)}</b><small>إجمالي النجوم</small></div><div><b>${ar(d.length)}</b><small>أيام الحفظ</small></div><div><b>${ar(ok)}</b><small>تحديات الشهادة</small></div></div>
 <div class="gbar" style="margin:8px 18px 0"><i style="width:${Math.min(100,Math.round(x.s/g*100))}%"></i></div><div class="note">هدف اليوم ${ar(g)} نجوم • لو ما وصلش الهدف مفيش أي خسارة</div>
 <div class="sec">آخر ٧ أيام</div><div class="week">${last7.map(o=>`<div class="wd"><b>${ar(o.n)}</b><div class="wb"><i style="height:${Math.round(o.n/mx*100)}%"></i></div><small>${o.lbl}</small></div>`).join('')}</div>
 <div class="sec">الشهادة</div><div class="card" onclick="location.hash='#/cert'"><div class="num" style="background:#8E6BE8;color:#fff">★</div><div class="t"><b>شهادة التقدير</b><small>${ar(ok)} من ${ar(ch.length)} تحديات مكتملة</small></div></div>
 <div class="sec">التقدّم</div>${prog||'<div class="note">ابدأ بسورة وردّد آياتها لتظهر هنا</div>'}

 <div class="sec">اسم الطفل (اختياري)</div><input id="kidn" class="tin" value="${(S.get('kid','')||'').replace(/"/g,'&quot;')}" placeholder="يظهر على الشهادة فقط" oninput="S.set('kid',this.value)">
 <div class="sec">الهدف اليومي</div><div class="chips">${[5,10,15].map(n=>chip(g==n,ar(n)+' نجوم','S.set(\'goal\','+n+');R.parents()')).join('')}</div>
 <div class="sec">كلمات التشجيع</div><div class="chips">${chip(gender()=='boy','ولد','setG(\'boy\');R.parents()')}${chip(gender()=='girl','بنت','setG(\'girl\');R.parents()')}</div>
 <div class="sec">الألعاب</div><div class="chips">${chip(gOn(),'مفعّلة','S.set(\'games\',true);R.parents()')}${chip(!gOn(),'متوقفة','S.set(\'games\',false);R.parents()')}</div>
 <div class="sec">تسجيل صوت الطفل (الميكروفون)</div><div class="chips">${chip(S.get('mic',true),'مفعّل','S.set(\'mic\',true);R.parents()')}${chip(!S.get('mic',true),'متوقف','S.set(\'mic\',false);R.parents()')}</div>
 <div class="sec">عمر الطفل (لمستوى الأسئلة)</div><div class="chips">${[[2,'٥-٦'],[3,'٧-٩'],[4,'١٠+']].map(([c,l])=>chip(S.get('lvl',3)==c,l,'S.set(\'lvl\','+c+');R.parents()')).join('')}</div>
 <div class="sec">وضع اللابتوب</div><div class="chips">${chip(S.get('lap',null)===null,'تلقائي','S.set(\'lap\',null);R.parents()')}${chip(S.get('lap',null)===true,'مفعّل','S.set(\'lap\',true);R.parents()')}${chip(S.get('lap',null)===false,'متوقف','S.set(\'lap\',false);R.parents()')}</div><div class="note">وضع اللابتوب بيكبّر الأزرار والخطوط ويوسّع الشاشة، وبيخلي الأسهم ولوحة المفاتيح تشتغل.</div>
 <div class="sec2">عن التطبيق</div><div class="card" onclick="location.hash='#/about'"><div class="num" style="background:#1F8A8A;color:#fff;font-size:20px">ℹ</div><div class="t"><b>عن التطبيق والمصادر</b><small>اسم المصدر ونوع الرخصة وروابطها</small></div></div>`+(window.hkVerLine?window.hkVerLine():'')+nav('p')};
const SUR=()=>SURAHS.find(x=>x.n==S.get('gs',78))||SURAHS[0];
const fe=(x)=>x
function bank(){const bv=+S.get('bal',0)||0;const bt=bv<60?ar(bv)+' ثانية':fmt(bv);return `<div class="card" style="background:#FFF1C9;cursor:default"><div class="num" style="background:#C8A24A;color:#fff;font-size:22px">★</div><div class="t"><b>رحلة الكنز</b><small>رصيدك من وقت اللعب: ${bt} · كل آية تترددها تكسبك ٢٠ ثانية لعب، بحد أقصى ٣ دقائق في اليوم</small></div></div><div class="bar" style="margin:4px 30px"><div style="width:${Math.min(100,S.get('bal',0)/180*100)}%;background:var(--sun)"></div></div>`}
R.games=()=>{const L=learned(),can=L.length>=1&&S.get('bal',0)>0;
 const g=(ic,col,t,sub,go,ok)=>`<div class="card ${ok?'':'lock'}" ${ok?`onclick="${go}"`:''}><div class="num" style="background:${col};color:#fff;font-size:22px">${ic}</div><div class="t"><b>${t}</b><small>${sub}</small></div></div>`;
 app.innerHTML=head('ركن الألعاب',L.length?'ألعاب من الآيات التي حفظتَها':'رَدِّد آيات أولًا لتفتح الألعاب')+(window.hkHint?window.hkHint('games'):'')+bank()+`<div class="sec">اختر لعبة</div>`+
 g('؟','#1F8A8A','أكمل الآية','الكلمة الناقصة في آخر الآية',"startGame('quiz')",can)+g('⇅','#F26B4F','رتّب الآيات','رتّب الآيات المتتالية',"startGame('order')",can&&L.length>=2)+g('✿','#43A047','حديقة النور',`في حديقتك ${ar(L.length)} شجرة`,"location.hash='#/garden'",L.length>0)+g('★','#E8A33D','شهادتي',`${ar(challenges().filter(c=>c.ok).length)} من ${ar(5)} تحديات`,"location.hash='#/cert'",true)+
 (S.get('bal',0)<=0?'<div class="note">انتهى رصيد اللعب. رَدِّد آيات جديدة لتكسب وقتًا</div>':'')+`<div style="flex:1"></div><div style="text-align:center;font-size:11px;color:#777;margin:6px 20px">مفيش نقاط بتتخصم منك • مفيش مؤقّت • مفيش مقارنة بحد تاني</div>`+nav('g')};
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
/* 1.4.70: شيل البسملة من أول الآية بمقارنة شكل الكلمات مش الحروف، لأن رسم المصحف بيستخدم علامات مختلفة */
const BISMW=['بسم','الله','الرحمن','الرحيم'];
const noB=t=>{const w=(t||'').split(' ');let i=0;while(i<4&&i<w.length&&normAr(w[i])===BISMW[i])i++;return i===4?w.slice(4).join(' '):(t||'')};
/* 1.4.70: توحيد شكل الكلمة للمقارنة (من غير تشكيل ولا علامات وقف) عشان مفيش خيارين متطابقين */
function normAr(t){try{return (t||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640\u06DD]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/\s+/g,' ').trim()}catch(e){return (t||'')}}
const QPAD=['ٱلْحَمْدُ','ٱلْعَٰلَمِينَ','ٱلرَّحْمَٰنِ','ٱلْيَوْمِ','ٱلْكِتَٰبَ','يَعْمَلُونَ'];
function quiz(){const A=SUR().ayat,L0=learned(),L=L0.filter(k=>noB(A[k]).split(' ').length>1);
 if(!L.length){location.hash='#/games';return}
 const i=G.fix??L[Math.floor(Math.random()*L.length)],a=noB(A[i]),w=a.split(' '),ans=w.pop(),pre=w.join(' ');
 const seen={},pool=[];seen[normAr(ans)]=1;
 const push=function(x){var k=normAr(x);if(!k||seen[k])return;seen[k]=1;pool.push(x)};
 A.forEach(function(t){var ws=noB(t).split(' ');if(ws.length>1)push(ws[ws.length-1])});
 if(pool.length<3)A.forEach(function(t){noB(t).split(' ').forEach(function(x){push(x)})});
 if(pool.length<3){try{[112,113,114,108,110,103].forEach(function(n){var t=window.TX&&TX[n];if(t)t.forEach(function(ay){var ws=noB(ay).split(' ');if(ws.length>1)push(ws[ws.length-1])})})}catch(e){}}
 if(pool.length<3)QPAD.forEach(push);
 const opts=shuffle([ans,...shuffle(pool).slice(0,3)]);
 G.ans=ans;G.i=i;G.opts=opts;G.done=false;try{window.__hkQ={i:i,ans:ans,opts:opts,pre:pre}}catch(e){}
 try{/* 1.4.70: تحميل مسبق صامت — الصوت يبدأ بضغطة «اسمع الآية» بس */var _pa=new Audio();_pa.preload='auto';_pa.src=audSrc(s.n,G.i);window.__hkPre=window.__hkPre||[];window.__hkPre.push(_pa)}catch(e){}
 const s=SUR(),qs=G.qs||5;
 app.innerHTML=head('أكمل الآية','سورة '+s.name,1)+`<div class="qprog">السؤال ${ar(Math.min(G.n,qs))} من ${ar(qs)}، ${ar(G.got||0)} نجمة</div>
 <div class="listen"><button class="pl big" onclick="playQ()" aria-label="اسمع الآية">▶</button><b>${s.aud?'اسمع الآية':'اقرأ الآية واختر الكلمة الناقصة'}</b></div>
 <div class="q" style="text-align:center;font-size:26px;margin:4px 16px">${pre} <span id="bl" class="blank">&nbsp;</span></div>
 <div id="fb" class="fb"></div><div class="qgrid">`+opts.map((o,k)=>`<button class="qcard" onclick="pick(this,${k})"><span class="qn">${ar(k+1)}</span>${o}</button>`).join('')+`</div>
 <div class="qfoot"><div id="nx"></div><button class="btn white" onclick="charge();location.hash='#/games'">خروج</button></div><div style="flex:1"></div>`+nav('g');
 }   /* 1.4.70: مفيش تشغيل تلقائي — الصوت يبدأ بضغطة صريحة بس */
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
app.innerHTML=`<div class="sph"><div class="sphbg" id="sphBg"></div><img class="sphph" id="sphPh" src="portrait.jpg?v=18" alt=""><div class="sphveil" id="sphVeil"></div><div class="sphmk" id="sphMk"><img src="mark-dome.png?v=18" alt=""><img class="m2" id="sphMk2" src="mark-photo.png?v=18" alt=""></div><div class="sphtxt"><div class="sphctr" id="sphCtr">مركز الحكمة</div><h1 class="sphttl" id="sphTtl">المصحف المرتل</h1><div class="sphline" id="sphLine"></div><div class="sphnm" id="sphNm">الشيخ محمد إبراهيم السكندري</div></div></div>`;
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
 if(t<5.6)requestAnimationFrame(step);};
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
  sp.style.transition='opacity .6s ease-in-out';requestAnimationFrame(()=>{sp.style.opacity='0';});
  setTimeout(()=>{try{sp.parentNode&&sp.parentNode.removeChild(sp)}catch(e){}},750);}catch(e){}
};
const spCheck=()=>{if(spDone)return;const el=spOn?(performance.now()-spT0):0;
 if(spOn&&((el>=5200&&spReady())||el>=9500))return spFinish();
 window.__spT=setTimeout(spCheck,120);};
window.__spT=setTimeout(spCheck,120);};

async function route(){try{var H=location.hash||'#/';try{window.__hkPush&&window.__hkPush('route',H)}catch(_){};try{if(H.indexOf('#/learn/')!==0&&window.hkLearnPause){window.hkLearnPause()}}catch(_){};window.__hkPrevHash=window.__hkPrevHash||'#/';window.__hkLastHash=H;try{setTimeout(window.hkMini,30)}catch(_){}}catch(e){};applyLap();maybeInstall();{const hh=location.hash||'#/';if(hh!='#/run'&&!st.starting)closeSense();if(hh!='#/run'&&hh!='#/listen')cancelRec()}if(!sessionStorage.getItem('splash')&&!qp.get('skip')&&!location.hash.startsWith('#/s')&&!location.hash.startsWith('#/t'))return R.splash();const h=location.hash||'#/';if(!gender()&&!h.startsWith('#/praise'))return R.pick();
 const mt=h.match(/^#\/t\/(\d+)/);if(mt&&R.textpage)return R.textpage(mt[1]);
 const m=h.match(/^#\/s\/(\d+)/);if(m)return R.surah(m[1]);
 const mj=h.match(/^#\/j\/(\d+)/);if(mj)return R.juz(mj[1]);
 if(/^#\/(setup|run|praise|listen|games|garden|play|qdone|cert)/.test(h)){try{await Promise.all([ensure(S.get('gs',78)),st.cur&&ensure(st.cur.n)])}catch(e){}}
 if(h=='#/idx')return R.idx();
 const mln=h.match(/^#\/learn\/(\d+)/);if(mln)return R.learn(mln[1]);
 if(h=='#/setup')return R.setup();if(h=='#/run')return R.run();if(h=='#/praise')return R.praise();if(h=='#/parents')return R.parents();if(h=='#/listen')return R.listen();if(h=='#/about')return R.about();if(h=='#/games'&&gOn())return R.games();if(h=='#/garden')return R.garden();if(h=='#/play')return R.play();if(h=='#/qdone')return R.qdone();if(h=='#/cert')return R.cert();R.home()}
addEventListener('hashchange',route);
if(qp.get('demo')=='listen'){st.lastAyah=0;st.myrec='x';location.hash='#/listen'}
if(qp.get('demo')=='mic'){window.MediaRecorder=window.MediaRecorder||function(){};navigator.mediaDevices=navigator.mediaDevices||{};st.sel=new Set([0,1]);st.count=5;setTimeout(()=>{start()},100)}
if(qp.get('demo')=='quiz'){G.k='quiz';G.t0=Date.now();G.fix=5;G.n=1;location.hash='#/play';quiz()}
if(qp.get('demo')=='order'){G.k='order';G.t0=Date.now();location.hash='#/play';order();G.pos=1;G.sh=shuffle(G.seq);paintOrder()}
if(qp.get('demo')){st.cur=SURAHS.find(x=>x.n==78);if(qp.get('demo')=='sel'){st.sel=new Set([0,1])}if(qp.get('demo')=='setup'){st.sel=new Set([0,1])}if(qp.get('demo')=='run'){st.sel=new Set([0,1]);st.count=5;setTimeout(()=>{start()},100)}}
Promise.race([fetch('audio.json',{cache:'no-store'}).then(r=>r.json()),new Promise((_,no)=>setTimeout(no,2500))]).then(j=>{for(const [n,o] of Object.entries(j.s||{})){const x=SURAHS.find(y=>y.n==+n);if(x){delete x.noaudio;x.aud=true;AUDVS[+n]=o.v||1}}}).catch(()=>{}).then(()=>{try{if(!/^#\/(listen|run|s\/|games)/.test(location.hash||'#/'))route()}catch(e){}});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js?v=23',{updateViaCache:'none'}).catch(()=>{});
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
 <div class="ctext">أتمّ التحديات الخمسة في تطبيق «المصحف المرتل»<br>وردّد ${ar(ay)} آية من كتاب الله<br>وجمع ${ar(starsTotal())} نجمة</div>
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
window.addEventListener('resize',()=>{fitMp($('#mpw'));try{window.hkFitWidth&&window.hkFitWidth()}catch(e){}});
window.addEventListener('orientationchange',()=>setTimeout(()=>{fitMp($('#mpw'));try{window.hkFitWidth&&window.hkFitWidth()}catch(e){}},300));

R.home0=R.home;
R.home=()=>{const prog=S.get('prog',{});const tab=st.tab||'amma';
 const keys=Object.keys(prog).map(Number).filter(n=>SURAHS.some(x=>x.n==n)).sort((a,b)=>b-a);
 const last=keys.length?keys[0]:78,ls=SURAHS.find(x=>x.n==last)||SURAHS[0];
 const done=(prog[last]&&prog[last].ayat)?prog[last].ayat.length:0;
 const pct=Math.round(done/Math.max(1,ls.count)*100);
 const ready=SURAHS.filter(x=>x.ayat&&x.ayat.length).length;
 const tabs=`<div class="tabs" id="hmtabs">${[['amma','جزء عمّ'],['juz','الأجزاء'],['all','كل السور']].map(([k,l])=>`<button class="tb ${tab==k?'on':''}" onclick="setTab('${k}')">${l}</button>`).join('')}</div>`;
 let body='';
 if(tab=='amma')body=`<div class="sec">جزء عمّ • ابدأ من هنا</div><div class="cards">`+SURAHS.filter(x=>x.n>=78).map(x=>scard(x,prog)).join('')+'</div>';
 else if(tab=='juz')body=`<div class="sec">اختر الجزء</div><div class="jgrid">${JUZ.map((_,k)=>`<button class="jt ${k==29?'amma':'lock'}" ${k==29?`onclick="location.hash='#/j/${k+1}'"`:'disabled'}> <b>${ar(k+1)}</b><small>${k==29?'جزء عمّ':'الجزء '+JN[k]}</small></button>`).join('')}</div>`;
 else body=`<div class="sec">سور القرآن الكريم (١١٤)</div><div class="cards">`+SURAHS.map(x=>scard(x,prog)).join('')+'</div>';
 const hh=`<div class="hh"><div class="glow"></div><div class="glow2"></div>
  <div class="hd"><div class="mono mk"><img src="icon.png?v=18" alt=""><img class="d" src="icon-dome.png?v=18" alt=""></div><div class="t">مركز الحكمة</div></div>
  <h1>المصحف المرتل</h1>
  <div class="hero"><img src="portrait.jpg?v=17" alt=""><div class="nm arname">الشيخ محمد إبراهيم السكندري</div><div class="nm enl">Sheikh Mohamed Ibrahim Al-Sakandari</div></div>
  ${done>0?`<div class="qrow"><div class="qc" onclick="location.hash='#/s/${ls.n}'"><span class="qci qplay"><svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span><span class="qt"><b>كمّل من حيث وقفت</b><small>سورة ${ls.name} · الآية ${ar(done+1>ls.count?ls.count:done+1)}</small></span></div></div>`:''}
  <div class="stats"><div class="s"><b>${ar(30)}</b><span>جزء</span></div><div class="s"><b>${ar(114)}</b><span>سورة</span></div><div class="s"><b>${ar(ready)}</b><span>بصوت الشيخ</span></div></div>
  <button class="cta" onclick="location.hash='#/s/${ls.n}'">▶ ابدأ الحفظ</button>
 </div>`;
 app.className='hm';
 app.innerHTML=hh+tabs+(tab==='juz'?'':'<div class="starleg">★ نجوم الحفظ: نجمة لكل مرة تتمّ فيها السورة كاملة (حتى ٣ نجوم)</div>')+body+(lapOn()?`<div class="kbdhint">⌨ الأسهم للتنقل بين الصفحات • ١-٤ لاختيار الإجابة • Esc للرجوع</div>`:'')+`<div style="flex:1"></div><div style="text-align:center;font-size:10px;color:rgba(255,255,255,.4);margin:10px 16px">© جميع الحقوق محفوظة لمركز الحكمة وموقعه<span data-hkv="1" style="display:block;font-size:9px;opacity:.8;letter-spacing:.3px;padding:6px" dir="ltr">${window.__HKV||''}</span></div><div style="text-align:center;font-size:10px;color:rgba(255,255,255,.35);margin:0 16px 10px;line-height:1.7">نص الصفحات: <span class="u" dir="ltr">DigitalKhatt</span> (رخصة MIT) • الخط: <span class="u" dir="ltr">DigitalKhatt New Madina</span> (رخصة OFL)<br>نص الرخصة الكامل مضمّن داخل التطبيق في مجلد licenses</div>`+nav('h')};

/* ---------- معاينة الثيمات (باراميتر ?th=1..4 و ?crop=1) ---------- */
(function(){var q=new URLSearchParams(location.search),t=q.get('th'),cr=q.get('crop');
 if(cr==='1'){document.documentElement.setAttribute('data-crop','1');var cs=document.createElement('style');cs.id='cropcss';
  cs.textContent='html[data-crop="1"] #mpw .mimg{overflow:hidden}html[data-crop="1"] #mpw .mimg img{width:114%!important;max-width:none!important;margin:0 0 0 -7.5%!important}';
  document.head.appendChild(cs)}
 if(!t)return;
 var P={
 1:{n:'حبر وورق',bg:'#FBF7EE',bg2:'#F6EFDF',head:'#F1E6CE',line:'#E3D3AE',card:'#FFFFFF',accent:'#0F6E5C',chip:'#FFFFFF',text:'#22302C',muted:'#7A6A45',nav:'#FFFFFF',title:'#3A2E14'},
 2:{n:'ليل هادي',bg:'#0B1720',bg2:'#0F2029',head:'#12242E',line:'#1E3A46',card:'#162A34',accent:'#5ED3A6',chip:'#1B323C',text:'#E6F0F2',muted:'#9FB6BE',nav:'#10212A',title:'#EAF4F5'},
 3:{n:'زيتوني',bg:'#EEF2DE',bg2:'#E4EACB',head:'#DCE4C0',line:'#C3CFA0',card:'#FAFCF2',accent:'#3F5C24',chip:'#FFFFFF',text:'#1F2A14',muted:'#5F6E42',nav:'#F7FAEE',title:'#2A3618'},
 4:{n:'أزرق ملكي',bg:'#E9F0FB',bg2:'#DCE7F8',head:'#D2E0F6',line:'#B4C9EA',card:'#F8FBFF',accent:'#24437E',chip:'#FFFFFF',text:'#14243D',muted:'#54688C',nav:'#F6FAFF',title:'#16263F'}
 }[t];
 if(!P)return;document.documentElement.setAttribute('data-th',t);window.THNAME=P.n;
 var css='body{background:'+P.bg+'!important}'
 +'html[data-th] #app{background:linear-gradient('+P.bg+' 0,'+P.bg2+' 340px)!important;color:'+P.text+'!important}'
 +'html[data-th] #app header.top{background:'+P.head+'!important;box-shadow:0 5px 0 '+P.line+'!important;border-bottom:1px solid '+P.line+'!important}'
 +'html[data-th] #app header.top h1{color:'+P.title+'!important}'
 +'html[data-th] #app .strip .hint{color:'+P.muted+'!important}'
 +'html[data-th] #app.lt .reppanel,html[data-th] #app.dk .reppanel{background:'+P.card+'!important;border-color:'+P.accent+'!important;box-shadow:0 4px 0 '+P.line+'!important}'
 +'html[data-th] #app .reppanel .rh b,html[data-th] #app .reppanel label{color:'+P.text+'!important}'
 +'html[data-th] #app .reppanel .rh small{color:'+P.muted+'!important}'
 +'html[data-th] #app .chipS{background:'+P.chip+'!important;color:'+P.text+'!important;box-shadow:0 3px 0 '+P.line+'!important}'
 +'html[data-th] #app .chipS.on{background:'+P.accent+'!important;color:#fff!important;box-shadow:0 3px 0 '+P.line+'!important}'
 +'html[data-th] #app .nav{background:'+P.nav+'!important;border-top:1px solid '+P.line+'!important}'
 +'html[data-th] #app .nav a{color:'+P.muted+'!important}'
 +'html[data-th] #app .nav a.on{color:'+P.accent+'!important}'
 +'html[data-th] #app .reppanel select{background:'+P.chip+'!important;color:'+P.text+'!important;border-color:'+P.line+'!important}'
 +'html[data-th] #app .reppanel .btn{background:'+P.accent+'!important;color:#fff!important}'
 +'html[data-th] #app .reppanel .chip{background:'+P.chip+'!important;color:'+P.text+'!important;border-color:'+P.line+'!important}'
 +'html[data-th] #app .reppanel .chip.on{background:'+P.accent+'!important;color:#fff!important}';
 var st=document.createElement('style');st.id='thcss';st.textContent=css;document.head.appendChild(st)})();



/* ---- شريط «بيشتغل» لما تخرج من شاشة المشغّل والصوت شغال ---- */
window.hkMini=function(){
 try{
  var playing=window.hkIsPlaying?window.hkIsPlaying():false;
  var isP=/^#\/(s\/|idx|listen|run)/.test(location.hash||'#/');
  var el=document.getElementById('hkmini');
  if(!playing||isP){ if(el)el.remove(); return }
  if(!el){ el=document.createElement('div'); el.id='hkmini'; document.body.appendChild(el) }
  var sn=null;try{sn=(st.playSn||(st.cur&&st.cur.n))}catch(e){}
  var s=null;try{s=(window.SURAHS||[]).filter(function(x){return x.n==sn})[0]}catch(e){}
  var ai=null;try{ai=st.lastAyah}catch(e){}
  el.innerHTML='<span>بيشتغل: '+(s?('سورة '+(s.name||s.n)):'القرآن')+(ai!=null?(' · آية '+ar(ai+1)):'')+'</span><span style="display:flex;gap:6px"><button type="button" data-a="cont">كمّل</button><button type="button" data-a="stop">إيقاف</button></span>';
  el.onclick=function(ev){
   try{
    var act=ev&&ev.target&&ev.target.getAttribute&&ev.target.getAttribute('data-a');
    if(act==='stop'){window.__hkUserStop=1;window.stopAll&&window.stopAll();el.remove();return}
    if(act==='cont'){if(sn)location.hash='#/s/'+sn;return}
    if(sn)location.hash='#/s/'+sn;
   }catch(e){}
  };
 }catch(e){}
};
['playing','pause','ended','play'].forEach(function(ev){
 try{document.addEventListener(ev,function(e){try{if(e.target&&e.target.tagName==='AUDIO')setTimeout(window.hkMini,20)}catch(_){}},true)}catch(_){}
});

/* ---- سجل أحداث الميديا الحي (آخر ١٠) ---- */
(function(){
 try{
  window.__hkLog=[];window.__hkSessionId=window.__hkSessionId||Date.now();window.__hkSrcN=0;window.__hkPauses=[];window.__hkT0=0;
  window.__hkStopN=0;window.__hkStopAuto=0;window.__hkStopLast='';window.__hkEvt='—';
  window.__hkAutoN=0;
  try{window.__hkSession=new Date().toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit',second:'2-digit'})}catch(_){window.__hkSession='—'}
  var P=HTMLMediaElement.prototype.pause;
  function push(ev,x){
   try{
    if(!window.__hkT0)window.__hkT0=performance.now();
    var t=Math.round(performance.now()-window.__hkT0);
    window.__hkLog.push(ev+(x?(' '+x):'')+' @'+t+'ms');
    if(window.__hkLog.length>500)window.__hkLog.shift();
    window.__hkEvt=ev+' @'+Math.round(t/100)/10+'s';
   }catch(_){}
  }
  window.__hkPush=push;
  try{
   try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){};
 window.hkVol=function(){try{var a=(window.__audAll||[]).filter(function(x){return x&&!x.paused})[0]||window.__diagAud;return a?Math.round((a.volume||0)*100)/100:null}catch(e){return null}};
 window.hkIsPlaying=function(){try{if(aud&&!aud.paused)return true;var L=window.__audAll||[];for(var i=0;i<L.length;i++){if(L[i]&&!L[i].paused)return true}return false}catch(e){return false}};
 window.hkState=function(){try{return {lastAyah:st.lastAyah,playing:(st.playing==null?null:st.playing),listening:st.listening,playSn:st.playSn,lreps:st.lreps,lgap:st.lgap,run:!!(st.run&&!st.run.stop),aud:!!aud,paused:aud?aud.paused:null,audAll:(window.__audAll||[]).length}}catch(e){return {err:''+e}}};
   window.regAudio=function(a){
    try{
     window.__audAll=window.__audAll||[];
     if(window.__audAll.indexOf(a)<0)window.__audAll.push(a);
     var drop=function(){try{var i=window.__audAll.indexOf(a);if(i>=0)window.__audAll.splice(i,1)}catch(_){}};
     a.addEventListener('ended',drop);a.addEventListener('error',drop);
     a.addEventListener('pause',function(){try{if(a.duration&&isFinite(a.duration)&&(a.currentTime||0)>=a.duration-0.35)drop()}catch(_){}});
    }catch(_){}
    return a;
   };
  }catch(_){}
  try{setInterval(function(){try{var A=(window.__diagAud&&!window.__diagAud.paused)?window.__diagAud:(window.__audAll||[]).filter(function(x){return x&&!x.paused}).slice(-1)[0];if(!A)return;push('snap','ct='+(Math.round((A.currentTime||0)*10)/10)+' p='+A.paused+' r='+A.readyState+' n='+A.networkState+' src=…'+String(A.src||'').slice(-12))}catch(_){}},1000)}catch(_){}
  HTMLMediaElement.prototype.pause=function(){
   try{
    var stk=(new Error()).stack||'';
    var parts=stk.split('\n').slice(2,5).map(function(x){
      x=x.trim().replace(/^at\s+/,'');var p=x.indexOf(' (');if(p>0)x=x.substring(0,p);
      return x.replace(/^.*\//,'').slice(0,40);
    }).filter(Boolean).join(' < ');
    push('pause',(window.__hkNativePause?'[native] ':'')+parts+' ct='+(Math.round((this.currentTime||0)*10)/10)+' hash='+(location.hash||'#/')+' prev='+(window.__hkPrevHash||'-'));
    window.__hkNativePause=0;
   }catch(_){}
   return P.apply(this,arguments);
  };
  try{
   var d=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
   if(d&&d.set){
    Object.defineProperty(HTMLMediaElement.prototype,'src',{
     configurable:true,
     get:function(){return d.get.call(this)},
     set:function(v){
      try{window.__hkSrcN++;push('src',String(d.get.call(this)||'').slice(-16)+'→'+String(v).slice(-16))}catch(_){}
      return d.set.call(this,v);
     }
    });
   }
  }catch(_){}
  ['play','playing','waiting','stalled','ended','emptied','loadstart','error'].forEach(function(ev){
   try{
    document.addEventListener(ev,function(e){
     try{var t=e.target;if(!t||t.tagName!=='AUDIO')return;push(ev,'ct='+(Math.round((t.currentTime||0)*10)/10))}catch(_){}
    },true);
   }catch(_){}
  });
 }catch(_){}
})();

window.hkReport=function(){
 var o=[];
 try{
  o.push('=== تقرير الحكمة ===');
  o.push('الإصدار: '+(window.__HKV||'—')+' · بداية الجلسة: '+(window.__hkSession||'—'));
  o.push('إيقافات: '+(window.__hkStopN||0)+' (تلقائي '+(window.__hkStopAuto||0)+') · انتقالات: '+(window.__hkTransN||0)+' · playOne: '+(window.__hkOneN||0)+' (مكرر '+(window.__hkOneDup||0)+')');
  o.push('تغييرات src: '+(window.__hkSrcN||0)+' · listenAll: '+(window.__hkListenN||0)+' · autoListen: '+(window.__hkAutoN||0));
  try{var L=(window.__hkLog||[]).filter(function(x){return x.indexOf('pause')===0}).slice(-3);o.push('آخر أسباب الإيقاف: '+(L.length?L.join(' | '):'—'))}catch(e){}
  try{if(window.HikmaNative&&window.HikmaNative.deviceInfo)o.push('الجهاز: '+window.HikmaNative.deviceInfo())}catch(e){}
  try{o.push('الرابط الحالي: '+(location.hash||'#/'))}catch(e){}
  o.push('');o.push('--- الأحداث ('+((window.__hkLog||[]).length)+') ---');
  (window.__hkLog||[]).forEach(function(l,i){o.push((i+1)+'. '+l)});
 }catch(e){o.push('ERR '+e.message)}
 return o.join('\n');
};

/* ---- شاشة تشخيص مخفية: ٥ ضغطات على شعار التطبيق ---- */
(function(){
 var taps=0,last=0;
 document.addEventListener('click',function(e){
  try{
   var t=e.target; if(!t||!t.closest)return;
   if(!t.closest('.mono')&&!t.closest('.hd'))return;
   var now=Date.now(); if(now-last>2500)taps=0; last=now; taps++;
   if(taps>=5){taps=0;window.hkDiag()}
  }catch(_){}
 },true);
 try{
  document.addEventListener('pointerdown',function(e){
   try{var t=e.target;if(!t||!t.closest)return;
    var v=t.closest('[data-hkv]');if(!v)return;
    window.__hkLp=setTimeout(function(){try{window.hkDiag()}catch(_){}},700);
   }catch(_){}
  },true);
  document.addEventListener('pointerup',function(){try{clearTimeout(window.__hkLp)}catch(_){}},true);
  document.addEventListener('pointercancel',function(){try{clearTimeout(window.__hkLp)}catch(_){}},true);
 }catch(_){}
 window.hkDiagInfo=function(){
  var o=[],N=null;
  try{N=window.HikmaNative||null}catch(e){}
  o.push('الإصدار: '+(window.__HKV||'—'));
  o.push('الجسر الأصلي: '+(N?'موجود':'مش موجود'));
  if(N){
   try{o.push('localBase: '+N.localBase())}catch(e){o.push('localBase: خطأ')}
   try{o.push('remoteBase: '+N.remoteBase())}catch(e){}
   try{o.push('audioBase: '+N.audioBase())}catch(e){}
   try{o.push('النبأ: '+N.surahHave(78)+' من '+N.surahTotal(78)+' ملف')}catch(e){o.push('surahHave: خطأ')}
  }
  o.push('بداية الجلسة: '+(window.__hkSession||'—'));
  o.push('آخر حدث: '+(window.__hkEvt||'—'));
  o.push('آخر رابط: '+(window.__diagLast||'—'));
  try{var T=window.__hkTries||[];o.push('آخر المحاولات: '+(T.length?T.join(' | '):'—'))}catch(e){}
  try{if(N&&N.rangeLog)o.push('آخر Range: '+N.rangeLog())}catch(e){}
  try{if(N&&N.focusLog)o.push('آخر تغيير تركيز: '+N.focusLog())}catch(e){}
  try{var LG=window.__hkLog||[];o.push('');o.push('— أحداث الميديا (آخر ١٠) —');if(LG.length){for(var q=0;q<LG.length;q++)o.push((q+1)+'. '+LG[q])}else o.push('—');o.push('تغييرات src: '+(window.__hkSrcN||0)+' · autoListen: '+(window.__hkAutoN||0)+' · playOne: '+(window.__hkOneN||0)+' (مكرر '+(window.__hkOneDup||0)+') · انتقالات: '+(window.__hkTransN||0));o.push('')}catch(e){}
  try{o.push('stopAll: '+(window.__hkStopN||0)+' مرة · تلقائي '+(window.__hkStopAuto||0)+(window.__hkStopLast?' · آخر مصدر: '+window.__hkStopLast:''))}catch(e){}
  o.push('محاولة: '+(window.__diagTry||'—')+' | خطأ: '+(window.__diagErr||'—'));
  var a=window.__diagAud;
  if(a){o.push('العنصر: paused='+a.paused+' ready='+a.readyState+' net='+a.networkState+' err='+(a.error?a.error.code:'-'));o.push('الوقت: '+(Math.round((a.currentTime||0)*10)/10)+' من '+(a.duration||0))}
  else o.push('مفيش عنصر صوت لسه');
  return o.join('\n');
 };
 window.hkDiag=function(){
  try{
   var old=document.getElementById('hkdiag'); if(old){old.remove();return}
   var d=document.createElement('div'); d.id='hkdiag';
   d.style.cssText='position:fixed;inset:auto 8px 8px 8px;max-height:70vh;overflow:auto;z-index:99999;background:#0b1f26;color:#d9f5e8;border:1px solid #2FA36B;border-radius:14px;padding:12px;font:12px/1.6 monospace;white-space:pre-wrap;direction:ltr;text-align:left;box-shadow:0 12px 40px rgba(0,0,0,.6)';
   d.textContent=window.hkDiagInfo();
   var bar=document.createElement('div'); bar.style.cssText='margin-top:10px;display:flex;gap:6px;flex-wrap:wrap';
   var b1=document.createElement('button'); b1.textContent='test a78-1'; b1.style.cssText='flex:1;padding:8px;border-radius:9px;border:0;background:#2FA36B;color:#fff;font-weight:700';
   b1.onclick=function(){try{var a=window.regAudio?window.regAudio(new Audio(audSrc(78,0))):new Audio(audSrc(78,0));window.__diagAud=a;window.__diagLast=String(a.src);a.play().catch(function(e){window.__diagErr='play rejected'});d.textContent=window.hkDiagInfo()}catch(e){window.__diagErr=''+e}};
   var b2=document.createElement('button'); b2.textContent='تحديث'; b2.style.cssText='flex:1;padding:8px;border-radius:9px;border:0;background:#334; color:#fff;font-weight:700';
   b2.onclick=function(){d.textContent=window.hkDiagInfo()};
   var bc=document.createElement('button'); bc.textContent='انسخ التقرير'; bc.style.cssText='flex:1;padding:8px;border-radius:9px;border:0;background:#1f6f5a;color:#fff;font-weight:800';
   bc.onclick=function(){try{var t=window.hkReport();navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).then(function(){bc.textContent='اتنسخ ✓'},function(){bc.textContent='مش متاح'}):(function(){var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();bc.textContent='اتنسخ ✓'})()}catch(e){bc.textContent='فشل'}};
   var bsh=document.createElement('button'); bsh.textContent='شارك التقرير'; bsh.style.cssText='flex:1;padding:8px;border-radius:9px;border:0;background:#8a6a1e;color:#fff;font-weight:800';
   bsh.onclick=function(){try{var t=window.hkReport();if(window.HikmaNative&&window.HikmaNative.shareText){window.HikmaNative.shareText(t);bsh.textContent='اتفتح ✓'}else{bc.onclick()}}catch(e){}};
   var b3=document.createElement('button'); b3.textContent='✕'; b3.style.cssText='width:44px;padding:8px;border-radius:9px;border:0;background:#5a2020;color:#fff;font-weight:700';
   b3.onclick=function(){d.remove()};
   bar.appendChild(b1);bar.appendChild(b2);bar.appendChild(bc);bar.appendChild(bsh);bar.appendChild(b3);d.appendChild(bar);
   document.body.appendChild(d);
  }catch(e){}
 };
})();
