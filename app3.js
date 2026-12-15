/* ===== v56: شاشة السورة الجديدة (الموك أب المعتمد ١٥/١٢) + الوضع الليلي/النهاري ===== */
(function(){
const SUN='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>';
const MOON='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z"/></svg>';
const PLAY='<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
const STOP='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
const DLIC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/></svg>';
const OKIC='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';

/* ---------- الثيم ---------- */
const isDay=()=>S.get('theme','night')==='day';
window.themeIsDay=isDay;
function applyTheme(){try{document.documentElement.setAttribute('data-theme',isDay()?'day':'night')}catch(e){}}
window.themeApply=applyTheme;applyTheme();
window.themeBtn=()=>`<button class="themebtn" onclick="setTheme('${isDay()?'night':'day'}')" aria-label="${isDay()?'الوضع الليلي':'الوضع النهاري'}">${isDay()?MOON:SUN}</button>`;
window.setTheme=t=>{
 S.set('theme',t);applyTheme();
 const h=location.hash||'#/';
 if(/^#\/s\//.test(h)&&st.cur){R.surah(st.cur.n)}
 else if(h==='#/'||h===''||h==='#'){R.home()}
 else{const b=document.querySelector('.themebtn');if(b)b.innerHTML=isDay()?MOON:SUN}
};

/* ---------- توست ---------- */
let tmo=null;
window.toast=m=>{let d=document.getElementById('hktoast');if(!d){d=document.createElement('div');d.id='hktoast';document.body.appendChild(d)}
 d.textContent=m;d.classList.add('on');clearTimeout(tmo);tmo=setTimeout(()=>d.classList.remove('on'),2600)};

/* ---------- الهيدر ---------- */
window.headD=(t,s,b)=>{
 const day=isDay();
 const h=head(t,s,b).replace('<header class="top">','<header class="top '+(day?'lt':'dk')+'">')
  .replace('<img class="pf" src="face2.jpg?v=16" alt="">','<img class="pf" src="face2.jpg?v=16" alt="">'+themeBtn());
 app.className=day?'lt':'dk';
 return h;
};

/* ---------- الرئيسية ---------- */
const home0=R.home;
R.home=()=>{
 home0();
 if(isDay())app.className='lt';
 try{const hd=document.querySelector('#app .hh .hd');
  if(hd&&!hd.querySelector('.themebtn')){const m=hd.querySelector('.menu');const b=document.createElement('button');
   b.className='themebtn hb';b.setAttribute('aria-label',isDay()?'الوضع الليلي':'الوضع النهاري');b.innerHTML=isDay()?MOON:SUN;
   b.onclick=()=>setTheme(isDay()?'night':'day');hd.insertBefore(b,m||null)}}catch(e){}
};

/* ---------- الشريط ---------- */
function strip(s){
 const all=!!(s.ayat&&st.sel&&st.sel.size===s.ayat.length),d=S.get('dl'+s.n,0);
 let ctl;
 if(s.noaudio||!s.ayat)ctl=`<span class="soonlbl">الصوت قادم قريبًا بصوت الشيخ</span>`;
 else ctl=`<button class="chipS ${all?'on':''}" onclick="allSurah()">السورة كلها</button>`+
  `<div class="splitbtn"><button class="sb-l" id="sbl" onclick="listenAll()">${PLAY}<span>استماع للسورة كاملة</span></button><span class="sb-div"></span>`+
  `<button class="sb-r ${d?'done':''}" id="sbdl" onclick="dlTap()" aria-label="تحميل السورة">${d?OKIC:DLIC}</button></div>`;
 return `<div class="strip"><span class="hint">اضغط على أي آية تسمعها لوحدها</span><div class="ctrls">${ctl}</div></div>`;
}
function paintListen(on){const b=document.getElementById('sbl');if(!b)return;b.classList.toggle('on',on);
 b.innerHTML=on?STOP+'<span>إيقاف الاستماع</span>':PLAY+'<span>استماع للسورة كاملة</span>'}

/* ---------- شاشة السورة ---------- */
R.surah=async n=>{
 n=+n;const s0=SURAHS.find(x=>x.n==n);st.cur=s0;
 if(!s0.vp){app.innerHTML=headD('سورة '+s0.name,'جارٍ التحميل…',1)+'<div class="note" style="margin-top:40px">جارٍ تحميل صفحات السورة…</div>'+nav('h')}
 let s;try{s=await ensure(n)}catch(e){console.log('ENSURE',e&&e.message);
  app.innerHTML=headD('سورة '+s0.name,'',1)+'<div class="note" style="margin-top:30px">تعذّر تحميل السورة. تأكد من الإنترنت وحاول مرة أخرى. السور التي فتحتها من قبل تعمل بدون إنترنت.</div><button class="btn teal" onclick="R.surah('+n+')">حاول مرة أخرى</button>'+nav('h');return}
 if(location.hash!='#/s/'+n)return;
 if(st.pgFor!=n){st.pg=s.pg[0];st.pgFor=n;st.sel=new Set([0])}
 await Promise.all(pgs(s).map(fontFor));
 const hdr=headD('سورة '+s.name,'',1);
 app.className=(isDay()?'lt':'dk')+' sr';
 app.innerHTML=hdr+strip(s)+`<div id="mpw">${mpHTML(s,st.playing,st.sel,true)}</div>`+repPanel(s)+nav('h');
 fitMp(document.getElementById('mpw'));
 if(document.fonts)document.fonts.ready.then(()=>fitMp(document.getElementById('mpw')));
};

/* ---------- كارت التكرار + تسجيلاتي ---------- */
window.toggleRecs=()=>{st.recsOpen=!st.recsOpen;if(st.cur)R.surah(st.cur.n)};
window.repPanel=s=>{
 if(!st.sel.size||[...st.sel].some(i=>i>=s.ayat.length))st.sel=new Set([0]);
 const ix=[...st.sel].sort((a,b)=>a-b),f=ix[0],t=ix[ix.length-1];
 const o=v=>s.ayat.map((_,i)=>`<option value="${i}" ${i==v?'selected':''}>${ar(i+1)}</option>`).join('');
 const r=recAll(),ks=Object.keys(r).filter(k=>k.indexOf(s.n+'-')===0).map(k=>+k.split('-')[1]).sort((a,b)=>a-b);
 const recs=st.recsOpen?`<div class="recbody">${ks.length?
   `<div class="chips">${ks.map(i=>`<button class="chip" onclick="playRec(${s.n},${i})">▶ آية ${ar(i+1)}</button>`).join('')}${ks.map(i=>`<button class="chip" onclick="delRec(${s.n},${i})">✕ آية ${ar(i+1)}</button>`).join('')}</div><button class="btn white" onclick="clearRecs()">مسح الكل</button>`
   :`<div class="note">لسه مفيش تسجيلات — دوس «سجّل» وانت بتردّد وهتلاقيها هنا</div>`}</div>`:'';
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex"><svg class="rsv" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span><b>التكرار</b><small>اختر من أي آية إلى أي آية</small>`+
  `<button class="recmini ${st.recsOpen?'open':''}" onclick="toggleRecs()" aria-label="تسجيلاتي"><i></i>تسجيلاتي${ks.length?' '+ar(ks.length):''}</button></div>`+recs+
  `<div class="rr"><label>من الآية<select id="rf" onchange="setRange()">${o(f)}</select></label><label>إلى الآية<select id="rt" onchange="setRange()">${o(t)}</select></label></div>`+
  `<button class="btn" onclick="location.hash='#/setup'"><span style="display:inline-flex;vertical-align:middle;margin-left:8px"><svg class="rsv" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span>ردّد ${f==t?'الآية '+ar(f+1):(ix.length==s.ayat.length?'السورة كلها':'الآيات '+ar(f+1)+' إلى '+ar(t+1))}</button></div>`;
};

/* ---------- استماع للسورة كاملة ---------- */
function playFile(src){return new Promise(res=>{const a=new Audio(src);aud=a;a.onended=res;a.onerror=res;a.play().catch(()=>res())})}
window.listenAll=async()=>{
 const s=st.cur;if(!s||s.noaudio||!s.ayat)return;
 if(st.listening){stopAll();return}
 stopAll();st.listening=true;paintListen(true);
 try{
  if(s.full){await playFile(s.full)}
  else{for(let i=0;i<s.ayat.length;i++){if(!st.listening)break;await playAyah(s.n,i,s.ayat[i].split(' ').length)}}
 }catch(e){}
 st.listening=false;paintListen(false);
};
const stop0=window.stopAll;
window.stopAll=()=>{st.listening=false;paintListen(false);stop0()};

/* ---------- التحميل من الزرار الصغير ---------- */
window.dlTap=()=>{const s=st.cur;if(!s||s.noaudio)return;
 if(S.get('dl'+s.n,0)){toast('السورة محمّلة — بتعمل بدون إنترنت');return}
 dlSurah(s.n)};
window.dlSurah=async n=>{
 const s=SURAHS.find(x=>x.n==n),b=document.getElementById('sbdl');
 if(!window.caches){toast('المتصفح ده مش بيدعم الحفظ');return}
 if(!b)return;
 b.innerHTML='<i class="dlp">٠٪</i>';
 try{
  const c=await caches.open('hikma-audio');let k=0;
  for(let i=0;i<s.ayat.length;i++){
   const u=new URL(audSrc(n,i),location.href).href;
   if(!(await c.match(u))){const r=await fetch(u,{cache:'reload'});if(!r.ok)throw 0;await c.put(u,r)}
   k++;b.innerHTML='<i class="dlp">'+ar(Math.round(k/s.ayat.length*100))+'٪</i>';
  }
  S.set('dl'+n,1);b.classList.add('done');b.innerHTML=OKIC;toast('تم تحميل السورة — تعمل بدون إنترنت');
 }catch(e){b.innerHTML=DLIC;toast('تعذّر التحميل، تأكد من الإنترنت وحاول تاني')}
};
})();
