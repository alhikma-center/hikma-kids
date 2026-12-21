/* ===== v69: شاشة السورة الجديدة (الموك أب المعتمد ١٥/١٢) + الوضع الليلي/النهاري ===== */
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
 app.className=(day?'lt':'dk')+(app.classList.contains('sr')?' sr':'');
 return h;
};

/* ---------- الرئيسية ---------- */
const home0=R.home;
R.home=()=>{
 home0();
 /* كارت استمع/تعلّم اتشال من الرئيسية — الوضع بقى استماع دايمًا */
 try{
  if(typeof gOn!=='function'||gOn()){
   const tabs=document.querySelector('#app .tabs');
   if(tabs&&tabs.parentNode&&!document.getElementById('hbal')){
    const bv=+(S.get('bal',0)||0);
    const r=document.createElement('div');r.id='hbal';
    r.style.cssText='margin:8px 14px 0;padding:9px 12px;border-radius:13px;display:flex;align-items:center;gap:8px;background:rgba(230,195,106,.14);border:1px solid rgba(230,195,106,.45);color:#C8A24A;font-size:13px;font-weight:800;cursor:pointer';
    r.innerHTML='<span style="font-size:15px">★</span><span>رحلة الكنز · رصيدك '+(bv<60?(ar(bv)+' ثانية'):(ar(Math.floor(bv/60))+' د '+(bv%60?(ar(bv%60)+' ث'):'')))+'</span><span style="margin-inline-start:auto;font-size:12px;opacity:.85">افتح الألعاب ←</span>';
    r.onclick=function(){location.hash='#/games'};
    tabs.parentNode.insertBefore(r,tabs.nextSibling);
   }
  }
 }catch(e){}
 if(isDay())app.className='lt';
 try{const hd=document.querySelector('#app .hh .hd');
  if(hd&&!hd.querySelector('.themebtn')){const m=hd.querySelector('.menu');const b=document.createElement('button');
   b.className='themebtn hb';b.setAttribute('aria-label',isDay()?'الوضع الليلي':'الوضع النهاري');b.innerHTML=isDay()?MOON:SUN;
   b.onclick=()=>setTheme(isDay()?'night':'day');hd.insertBefore(b,m||null);const g=document.createElement('button');g.className='setbtn hb';g.setAttribute('aria-label','الإعدادات');g.textContent='⚙';g.onclick=()=>{location.hash='#/set'};hd.insertBefore(g,m||null);const q=document.createElement('button');q.className='setbtn hb';q.setAttribute('aria-label','البحث');q.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg>';q.onclick=()=>{location.hash='#/search'};hd.insertBefore(q,m||null)}}catch(e){}
};

/* ---------- الشريط ---------- */
function strip(s){
 const all=!!(s.ayat&&st.sel&&st.sel.size===s.ayat.length),d=S.get('dl'+s.n,0);
 let ctl;
 if(s.noaudio||!s.ayat)ctl=`<span class="soonlbl">الصوت قادم قريبًا بصوت الشيخ</span>`;
 else ctl=`<button class="chipS ${all?'on':''}" onclick="allSurah()">السورة كلها</button>`;
 return `<div class="strip"><div class="ctrls">${ctl}</div></div>`;
}
function paintListen(on){const b=document.getElementById('sbl');if(!b)return;b.classList.toggle('on',on);
 b.innerHTML=on?'■ إيقاف الاستماع':'▶ استماع للسورة'}

/* ---------- تنزيل اختياري: سورة واحدة أو الجزء كامل ---------- */
window.dlSurahStrip=n=>hkDlSurah(n);
window.dlAllStrip=async()=>{
 const b=document.getElementById('dlallb');
 if(b){b.disabled=true;b.style.opacity='.7';b.textContent='بنزّل الجزء…'}
 try{await hkDlAll()}catch(e){}
 if(b){b.disabled=false;b.style.opacity='1';b.textContent='الجزء كامل · '+szMB(ASZ_TOT)+' ميجا'}
};

/* ---------- شاشة السورة ---------- */
R.surah=async n=>{try{if(st.listening&&+st.playSn!==+n){window.__hkUserStop=1;window.__hkPush&&window.__hkPush('switch-surah','from '+st.playSn+' to '+n);stopAll();try{window.hkPosClear&&hkPosClear()}catch(_){}}}catch(_){};
 n=+n;const s0=SURAHS.find(x=>x.n==n);st.cur=s0;
 if(!s0.vp){app.innerHTML=headD('سورة '+s0.name,'جارٍ التحميل…',1)+'<div class="note" style="margin-top:40px">جارٍ تحميل صفحات السورة…</div>'+nav('h')}
 let s;try{s=await ensure(n)}catch(e){console.log('ENSURE',e&&e.message);
  app.innerHTML=headD('سورة '+s0.name,'',1)+'<div class="note" style="margin-top:30px">تعذّر تحميل السورة. تأكد من الإنترنت وحاول مرة أخرى. السور التي فتحتها من قبل تعمل بدون إنترنت.</div><button class="btn teal" onclick="R.surah('+n+')">حاول مرة أخرى</button>'+nav('h');return}
 if(location.hash!='#/s/'+n)return;
 if(st.pgFor!=n){st.pg=s.pg[0];st.pgFor=n;st.sel=new Set([0])}
 await Promise.all(pgs(s).map(fontFor));
 let hdr=headD('سورة '+s.name,'',1);if(!s.noaudio)hdr=hdr.replace('</header>',dlHeadBtn(s.n)+'</header>');
 app.className=(isDay()?'lt':'dk')+' sr';
 const noteBg=isDay()?'rgba(15,110,92,.10)':'rgba(94,211,166,.14)',noteFg=isDay()?'#0F6E5C':'#9FE8C9';
 const note='';
 const chip='';
 const _wasJump=!!st.pgJump;st.pgJump=0;const _qp=+((new URLSearchParams(location.search)).get('pg')||0);const _last=_qp||S.get('lastpg',0),_curPg=(_qp&&_qp>=582&&_qp<=604)?_qp:((_last>=s.pg[0]&&_last<=s.pg[1])?_last:s.pg[0]);
 st.fullMushaf=(_wasJump&&(_curPg<s.pg[0]||_curPg>s.pg[1]))?1:0;
 const pgb=`<div class="pgbar"><div class="pgtop"><b class="pgno" id="pgnow">صفحة ${ar(_curPg)}</b><span class="pgjz">${juzOf(_curPg)}</span></div>`+
  `</div>`;
 const dlb='';
 const mbar=`<div class="mbar"><button id="sbl" class="mplay" onclick="listenAll()">▶ استماع للسورة</button><div class="mspd">${RATES.map(r=>`<button class="chip ${rateNow()==r?'on':''}" data-r="${r}" onclick="setRate(${r})">${rateLbl(r)}</button>`).join('')}</div></div>`;
 app.innerHTML=hdr+mbar+`<div class="noterow" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 14px 0">`+note.replace('margin:8px 14px 0;','margin:0;flex:1 1 auto;min-width:0;').replace('<span>تابع','<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">تابع')+chip+`</div><div id="mpw">${mpHTML(s,st.playing,st.sel,true)}</div>`+pgb+dlb+nav('h');
 try{var _nr=document.querySelector('#app .noterow');if(_nr)_nr.remove()}catch(e){}
 try{var _mb=document.querySelector('#app .mbar');if(_mb&&!document.querySelector('#app .hkhl'))_mb.insertAdjacentHTML('afterend',hkHint('surah'))}catch(e){}
 try{surahNav(s)}catch(e){}
 try{mountRepBtn()}catch(e){}
 try{var _lb=document.getElementById('langbtn'),_hd=document.querySelector('#app header')||document.querySelector('#app .hh');if(_lb&&_hd){_lb.classList.add('inhead');_hd.parentNode.insertBefore(_lb,_hd.nextSibling)}}catch(e){}
 if(!st.pgJump){setTimeout(function(){if(window.goPage)window.goPage(_curPg,false)},80)}
 fitMp(document.getElementById('mpw'));
 try{if(window.hkFitAll)hkFitAll()}catch(e){}
 setTimeout(function(){try{if(window.hkFitAll)hkFitAll()}catch(e){}},420);
 setTimeout(function(){try{if(window.hkFitAll)hkFitAll()}catch(e){}},1300);
 if(document.fonts)document.fonts.ready.then(()=>{fitMp(document.getElementById('mpw'));try{if(window.hkFitAll)hkFitAll()}catch(e){}});
 (function(){const w=document.getElementById('mpw');if(w&&w.querySelector('.mimgs')){w.addEventListener('scroll',()=>{if(window.pgLabel)pgLabel(w)},{passive:true});if(window.pgLabel)pgLabel(w)}})();
};

/* ---------- كارت التكرار + تسجيلاتي ---------- */
window.toggleRecs=()=>{st.recsOpen=!st.recsOpen;try{repaintMic()}catch(e){}};
window.repPanel=s=>{
 if(!st.sel.size||[...st.sel].some(i=>i>=s.ayat.length))st.sel=new Set([0]);
 const ix=[...st.sel].sort((a,b)=>a-b),f=ix[0],t=ix[ix.length-1];
 const o=v=>s.ayat.map((_,i)=>`<option value="${i}" ${i==v?'selected':''}>${ar(i+1)}${(s.n===82&&i===18)?' (جزئين)':''}</option>`).join('');
 const r=recAll(),ks=Object.keys(r).filter(k=>k.indexOf(s.n+'-')===0).map(k=>+k.split('-')[1]).sort((a,b)=>a-b);
 const recs=st.recsOpen?`<div class="recbody">${ks.length?
   `<div class="chips">${ks.map(i=>`<button class="chip" onclick="playRec(${s.n},${i})">▶ آية ${ar(i+1)}</button>`).join('')}${ks.map(i=>`<button class="chip" onclick="delRec(${s.n},${i})">✕ آية ${ar(i+1)}</button>`).join('')}</div><button class="btn white" onclick="clearRecs()">مسح الكل</button>`
   :`<div class="note">لسه مفيش تسجيلات — دوس «سجّل» وانت بتردّد وهتلاقيها هنا</div>`}</div>`:'';
 return `<div class="reppanel"><div class="rh"><span class="ric" style="color:var(--coral);display:flex"><svg class="rsv" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span><b>التكرار</b><small>اختر من أي آية إلى أي آية</small>`+
  `</div>`+
  `<div class="rr"><label>من الآية<select id="rf" onchange="setRange()">${o(f)}</select></label><label>إلى الآية<select id="rt" onchange="setRange()">${o(t)}</select></label></div>`+
  `<button class="btn" onclick="location.hash='#/setup'"><span style="display:inline-flex;vertical-align:middle;margin-left:8px"><svg class="rsv" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/></svg></span>ردّد ${f==t?('الآية '+ar(f+1)+((s.n===82&&f===18)?' (جزئين)':'')):(ix.length==s.ayat.length?'السورة كلها':'الآيات '+ar(f+1)+' إلى '+ar(t+1))}</button></div<div class="rr spdrow" style="margin-top:12px"><label style="font-weight:800;font-size:14px">السرعة</label><div class="chips" style="margin:0">${RATES.map(r=>`<button class="chip rspdchip ${rateNow()==r?'on':''}" data-r="${r}" onclick="setRate(${r})">${rateLbl(r)}</button>`).join('')}</div><div class="rr spdrow" style="margin-top:10px"><label style="font-weight:800;font-size:14px;flex:none">الصوت <span id="volpct" style="font-size:13px;color:var(--coral)">${Math.round(volNow()*100)}٪</span></label><input type="range" min="0" max="100" step="5" value="${Math.round(volNow()*100)}" oninput="setVol(this.value/100)" aria-label="مستوى الصوت" style="flex:1 1 auto;min-width:0;accent-color:var(--coral)"></div></div></div>`;
};

/* ---------- زر «ترديد» ظاهر في صفحة السورة (نسختين للمعاينة) ---------- */
function repBtn(){
 var en=(window.LANG=='en');
 var b=document.createElement('button');b.type='button';b.id='rbtn';
 b.textContent=en?'Repeat':'ترديد';
 b.style.cssText='flex:0 0 auto;border:2px solid #2FA36B!important;background:#fff!important;color:#0F6E5C!important;font-family:inherit!important;font-weight:800!important;font-size:13px!important;padding:8px 16px!important;border-radius:12px!important;cursor:pointer;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.10)';
 b.onclick=function(e){try{e.stopPropagation()}catch(_){};try{var i=0;try{i=(window.hkState&&hkState().lastAyah)||0}catch(_){};window.HK&&HK.openRepeat(i)}catch(_){}};
 return b;
}
function mountRepBtn(){
 try{
  if(document.getElementById('rbtn'))return;
  var sn=document.querySelector('#app .snav');
  if(sn){var b=repBtn();b.style.flex='1 1 0';b.style.maxWidth='170px';b.style.height='44px';sn.insertBefore(b,sn.children[1]||null);setTimeout(function(){try{window.hkFitAll&&window.hkFitAll()}catch(e){}},60);return}
  var mb=document.querySelector('#app .mbar');
  if(mb){
   var btn=repBtn();
   mb.insertBefore(btn,mb.querySelector('.mspd'));
   mb.style.setProperty('flex-wrap','wrap','important');
   var sp=mb.querySelector('.mspd');if(sp){sp.style.setProperty('flex','1 1 100%','important');sp.style.setProperty('justify-content','flex-start','important')}
  }
  setTimeout(function(){try{window.hkFitAll&&window.hkFitAll()}catch(e){}},60);
 }catch(e){}
}
window.hkMountRep=mountRepBtn;

/* ---------- سطر تلميح قصير في كل شاشة ---------- */
var HINTS={
 surah:['للحفظ: دوس على الآية اللي عايز تبدأ منها، وبعدها «ترديد».','To memorise: tap the ayah you want to start from, then Repeat.'],
 repeat:['الطفل يردد ورا كل آية، ولما يسكت بننتقل لوحدنا.','The child repeats after each ayah; when they stop, we move on.'],
 games:['اختبر حفظك بالأسئلة.','Test your memorisation with the questions.'],
 gate:['متابعة نجوم ابنك وأيام حفظه.','Follow your child\'s stars and memorisation days.']
};
function hkHint(k){
 try{var h=HINTS[k];if(!h)return '';var t=(window.LANG=='en')?h[1]:h[0];
  return '<div class="hkhl" dir="auto" style="font-size:11.5px;line-height:1.55;font-weight:700;color:#7C8B86;text-align:center;margin:8px 12px 2px;opacity:.92">'+t+'</div>'}catch(e){return ''}
}
window.hkHint=hkHint;

/* ---------- تنقّل بين السور في هيدر المصحف ---------- */
function surahNav(s){
 try{
  var hdr=document.querySelector('#app header.top');if(!hdr||hdr.querySelector('.snav'))return;
  var P=function(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}};
  P(hdr,'flex-wrap','wrap');P(hdr,'flex','0 0 auto');P(hdr,'height','auto');P(hdr,'min-height','64px');P(hdr,'padding','6px 10px 10px');P(hdr,'row-gap','6px');
  var en=(window.LANG=='en');
  var prev=(SURAHS||[]).filter(function(x){return +x.n<+s.n}).sort(function(a,b){return b.n-a.n})[0];
  var next=(SURAHS||[]).filter(function(x){return +x.n>+s.n}).sort(function(a,b){return a.n-b.n})[0];
  var d=document.createElement('div');d.className='snav';
  d.style.cssText='order:9;flex:1 0 100%;display:flex;gap:8px;justify-content:center;margin-top:9px';
  var mk=function(lbl,to,dis){var b=document.createElement('button');b.type='button';
   b.style.cssText='flex:1 1 0;max-width:170px;height:44px;border-radius:14px;border:0;font-family:inherit;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center;gap:7px;background:#fff;color:#123239;box-shadow:0 2px 0 rgba(0,0,0,.16);padding:0 10px'+(dis?';opacity:.38':'');
   b.innerHTML=lbl;
   if(dis){b.disabled=true}else{b.onclick=function(){try{window.__hkUserStop=1;window.stopAll&&window.stopAll()}catch(e){};location.hash='#/s/'+to}};
   return b};
  d.appendChild(mk(en?'‹ Previous':'→ السابقة',prev?prev.n:null,!prev));
  d.appendChild(mk(en?'Next ›':'التالية ←',next?next.n:null,!next));
  hdr.appendChild(d);
 }catch(e){}
}
window.hkSurahNav=surahNav;

/* ---------- سطر الإصدار ---------- */
function verLine(){var v=window.__HKVNAME||'1.4.69';var t=(window.LANG=='en')?'Version '+v:('الإصدار '+v);
 return '<div class="verline" dir="auto" style="text-align:center;font-size:11.5px;font-weight:700;color:#8a8a8a;margin:14px 0 4px;letter-spacing:.2px">'+t+'</div>'}
window.hkVerLine=verLine;

/* ---------- استماع للسورة كاملة ---------- */
function playFile(src){return new Promise(res=>{const a=window.regAudio?window.regAudio(new Audio(src)):new Audio(src);aud=a;try{a.addEventListener('playing',function(){setTimeout(function(){try{window.hkBgStart&&window.hkBgStart()}catch(e){}},500)},{once:true})}catch(_){};try{const rt=rateNow();a.playbackRate=rt;a.defaultPlaybackRate=rt;a.volume=volNow()}catch(_){};a.onended=res;a.onerror=res;a.onloadedmetadata=()=>{try{a.playbackRate=rateNow()}catch(_){}};a.play().catch(()=>res())})}
window.listenAll=async()=>{
 try{window.__hkListenN=(window.__hkListenN||0)+1;var _st=(new Error()).stack||'';var _f=_st.split('\n').slice(2,4).map(function(x){x=x.trim().replace(/^at\s+/,'');var p=x.indexOf(' (');if(p>0)x=x.substring(0,p);return x.replace(/^.*\//,'').slice(0,34)}).filter(Boolean).join(' < ');window.__hkPush&&window.__hkPush('listenAll','#'+window.__hkListenN+' from '+_f)}catch(_){};
 const s=st.cur;if(!s||s.noaudio||!s.ayat)return;
 if(st.listening){window.__hkUserStop=1;window.__hkPush&&window.__hkPush('stop-btn','user');stopAll();return}
 try{if((window.__audAll||[]).some(function(x){return x&&!x.paused})){window.__hkUserStop=1;stopAll()}}catch(_){};st.listening=true;st.playSn=+s.n;window.__hkPlayedSn=+s.n;st.lastSurah=+s.n;paintListen(true);
 let rp=null;try{rp=(window.hkPosGet?hkPosGet(s.n):null)}catch(e){}   /* 1.4.68: الرجوع يكمّل من نفس الآية والثانية */
 try{
  if(s.full){await playFile(s.full)}
  else{const myRun={stop:false};st.run=myRun;for(let i=((rp&&rp.i>0&&rp.i<s.ayat.length)?rp.i:0);i<s.ayat.length;i++){
    if(myRun.stop||st.run!==myRun||!st.listening)break;
    const off=(rp&&i===rp.i)?Math.max(0,+(rp.t||0)):0;
    try{st.lastAyah=i;window.hkPosSet2&&window.hkPosSet2(s.n,i,0)}catch(_){}
    await playAyah(s.n,i,s.ayat[i].split(' ').length,()=>mark(i),off);
    /* لو stopAll أنهى الآية مفيش انتقال: لا موضع ولا مسح لتعليم الآية ولا سطر next وهمي */
    if(myRun.stop||st.run!==myRun||!st.listening)break;
    try{st.lastAyah=i;window.hkPosSet2&&window.hkPosSet2(s.n,i+1,0)}catch(_){}
    try{window.__hkTransN=(window.__hkTransN||0)+1;window.__hkPush&&window.__hkPush('next','#'+window.__hkTransN+' i_played='+(st.lastAyah!=null?st.lastAyah:'-')+' next_i='+(i+1))}catch(_){}
    mark(-1);
  }}
 }catch(e){}
 const finished=(st.listening&&!st._ltStopped);
 st.listening=false;st.playSn=null;paintListen(false);
 if(finished){try{window.hkPosClear&&hkPosClear()}catch(e){}}
};
const stop0=window.stopAll;
window.stopAll=()=>{try{var A=(window.__audAll||[]).slice(-1)[0];if(A&&window.hkPosSet2&&st.lastAyah!=null&&st.lastAyah>=0)window.hkPosSet2(st.playSn||(st.cur&&st.cur.n),st.lastAyah,A.currentTime||0);else if(window.hkPosSave)hkPosSave()}catch(e){};st.listening=false;paintListen(false);stop0()};

/* ---------- التحميل من الزرار الصغير ---------- */
window.dlTap=()=>{const s=st.cur;if(!s||s.noaudio)return;
 if(S.get('dl'+s.n,0)){toast('السورة محمّلة — بتعمل بدون إنترنت');return}
 dlSurah(s.n)};
window.dlSurah=n=>hkDlSurah(n);


/* ---------- فهرس سور الجزء ---------- */
window.idxPlay=async n=>{
 if(st.idxPlay==n){stopAll();st.idxPlay=null;if(location.hash=='#/idx')R.idx();return}
 const s=await ensure(n);if(!s||!s.ayat||s.noaudio){toast('الصوت مش متاح للسورة دي');return}
 st.cur=s;st.sel=new Set(s.ayat.map((_,i)=>i));st.idxPlay=n;if(location.hash=='#/idx')R.idx();
 await listenAll();
 st.idxPlay=null;if(location.hash=='#/idx')R.idx();
};
window.idxDl=async(n,btn)=>{
 const s=SURAHS.find(x=>x.n==n);if(!s)return;
 if(!window.caches){toast('المتصفح ده مش بيدعم الحفظ');return}
 if(S.get('dl'+n,0)){toast('السورة محمّلة — بتعمل بدون إنترنت');return}
 try{const c=await caches.open('hikma-audio');let k=0;
  for(let i=0;i<s.ayat.length;i++){const u=new URL(audSrc(n,i),location.href).href;
   if(!(await c.match(u))){const r=await fetch(u,{cache:'reload'});if(!r.ok)throw 0;await c.put(u,r)}
   k++;if(btn)btn.textContent=ar(Math.round(k/s.ayat.length*100))+'٪'}
  S.set('dl'+n,1);if(btn){btn.textContent='✔';btn.style.color='#2FA36B';btn.style.background='rgba(47,163,107,.16)'}
  toast('تم تحميل السورة — تعمل بدون إنترنت');
 }catch(e){if(btn)btn.textContent='⬇';toast('تعذّر التحميل، تأكد من الإنترنت وحاول تاني')}
};
R.idx=()=>{
 const _th=document.documentElement.getAttribute('data-th');const day=isDay()||(_th&&_th!=='2');app.className=(day?'lt':'dk')+(app.classList.contains('sr')?' sr':'');
 const C=day?{card:'#FFFFFF',line:'#E6D3AC',text:'#22302C',muted:'#7A6A45',icon:'#2FA36B',iconBg:'rgba(47,163,107,.14)',dl:'#5B6B63',dlBg:'rgba(0,0,0,.05)'}
            :{card:'#16262F',line:'#20323C',text:'#EAF2F4',muted:'#9DB3BC',icon:'#5ED3A6',iconBg:'rgba(94,211,166,.16)',dl:'#CFE0E6',dlBg:'rgba(255,255,255,.08)'};
 const TRI='<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
 const STP='<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
 const DLI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/></svg>';
 const OKI='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>';
 const list=SURAHS.filter(x=>x.n>=78).sort((a,b)=>a.n-b.n);
 const row=x=>{const d=S.get('dl'+x.n,0),pl=st.idxPlay==x.n;
  return `<div style="display:flex;align-items:center;gap:8px;background:${C.card};border-radius:16px;padding:12px 12px;margin:9px 14px;box-shadow:0 3px 0 ${C.line};color:${C.text};min-height:66px">
   <button onclick="idxPlay(${x.n})" style="flex:1 1 auto;display:flex;align-items:center;gap:10px;background:transparent;border:0;font-family:inherit;text-align:start;color:${C.text};cursor:pointer;padding:0">
    <span style="flex:0 0 42px;width:42px;height:42px;border-radius:50%;background:${pl?'#F26B4F':C.icon};color:#fff;display:inline-flex;align-items:center;justify-content:center">${pl?STP:TRI}</span>
    <span style="display:flex;flex-direction:column;min-width:0"><b style="font-size:17px;font-weight:800;color:${C.text}">سورة ${x.name}</b><small style="font-size:12.5px;font-weight:700;color:${C.muted}">${ar(x.count)} آية${(x.noaudio||!x.aud)?' • الصوت قادم':''}</small></span>
   </button>
   <button onclick="idxDl(${x.n},this)" aria-label="تحميل سورة ${x.name}" style="flex:0 0 50px;width:50px;height:48px;border-radius:14px;border:0;background:${d?C.iconBg:C.dlBg};color:${d?C.icon:C.dl};display:inline-flex;align-items:center;justify-content:center;cursor:pointer">${d?OKI:DLI}</button>
  </div>`};
 app.innerHTML=headD('فهرس جزء عمّ','اضغط على اسم السورة تشغّلها كاملة • زر ⬇ يحمّلها للاستماع بدون إنترنت',1)
  +`<div style="flex:1 1 auto;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-bottom:78px">${list.map(row).join('')}</div>`+nav('h');
};

document.addEventListener('click',function(e){if((st.hmode||'read')!=='learn')return;const c=e.target&&e.target.closest?e.target.closest('.card'):null;if(!c)return;const t=c.getAttribute('onclick')||'';const m=t.match(/#\/s\/(\d+)/);if(m){e.preventDefault();e.stopPropagation();location.hash='#/learn/'+m[1]}},true);
/* ---------- وضع تعلّم ---------- */
st.hmode=S.get('hmode','read');st.lreps=S.get('lreps',1);st.lgap=S.get('lgap',0);
window.setHMode=m=>{st.hmode=m;try{S.set('hmode',m)}catch(e){};R.home()};
window.setLearnReps=r=>{st.lreps=+r||1;try{S.set('lreps',st.lreps)}catch(e){};paintLearn()};
window.setLearnGap=g=>{st.lgap=+g||0;try{S.set('lgap',st.lgap)}catch(e){};paintLearn()};
function learnState(){st.learn=st.learn||{on:false,stop:true,sn:0,i:0,rep:1};return st.learn}
window.learnState=learnState;
function paintLearn(){
 const s=st.cur,L=learnState();if(!s)return;
 const a=document.getElementById('lnum'),r=document.getElementById('lrep'),b=document.getElementById('lbtn'),p=document.getElementById('lfill');
 if(a)a.textContent='الآية '+ar(L.i+1)+' من '+ar(s.ayat.length);
 if(r)r.textContent='التكرار '+ar(L.rep)+' من '+ar(Math.max(1,+st.lreps||1));
 if(b){b.innerHTML=L.on?'■ إيقاف':'▶ ابدأ';b.classList.toggle('on',!!L.on)}
 if(p)p.style.width=Math.round(((L.i+(L.on?1:0))/Math.max(1,s.ayat.length))*100)+'%';
 document.querySelectorAll('.lrepchip').forEach(c=>c.classList.toggle('on',+c.dataset.r===+(st.lreps||1)));
}
window.learnStep=d=>{const L=learnState(),s=st.cur;if(!s)return;if(L.run)L.run.stop=true;L.running=false;
 const j=Math.max(0,Math.min(s.ayat.length-1,(L.i||0)+d));L.i=j;L.rep=1;st.lastAyah=j;
 try{mark(j)}catch(e){};try{repaintMic()}catch(e){};paintLearn();
 try{const w=document.getElementById('mpw');const el=w&&w.querySelector('.hkp .tw[data-i="'+j+'"]');if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}};
window.learnToggle=()=>{const L=learnState();if(L.on){if(L.run)L.run.stop=true;L.running=false;L.stop=true;L.on=false;window.__hkUserStop=1;try{stopAll()}catch(e){};paintLearn();return}
 L.to=null;L.rep=1;L.on=true;L.stop=false;learnLoop()};
window.learnResume=()=>{const L=learnState();if(L.on||!st.cur)return;L.on=true;L.stop=false;learnLoop()};
window.hkLearnPause=()=>{try{const L=learnState();if(L&&L.on){L.on=false;L.stop=true;window.__hkUserStop=1;try{stopAll()}catch(e){};paintLearn()}}catch(e){}};
function lGoLbl(f,t){if(f==null)return 'ردّد من الآية الحالية';return f===t?('ردد الآية '+ar(f+1)):('ردد الآيات '+ar(f+1)+' إلى '+ar(t+1))}
window.lRange=()=>{const s=st.cur;if(!s)return;const f=document.getElementById('lf'),t=document.getElementById('lt');if(!f||!t)return;
 if(f.value===''){st.lrFrom=null;try{S.set('lrfrom',null)}catch(e){};const g=document.getElementById('lrgo');if(g)g.textContent=lGoLbl(null,null);return}
 let a=+f.value||0,b=(t.value===''?a:+t.value||0);if(b<a){b=a;t.value=String(a)}
 st.lrFrom=a;st.lrTo=b;try{S.set('lrfrom',a);S.set('lrto',b)}catch(e){}
 const g=document.getElementById('lrgo');if(g)g.textContent=lGoLbl(a,b)};
window.learnRepeat=()=>{const L=learnState();if(L.run)L.run.stop=true;L.running=false;if(L.on){L.stop=true;L.on=false;try{stopAll()}catch(e){};paintLearn();return}
 L.i=(st.lrFrom==null?(st.lastAyah||0):st.lrFrom);L.to=(st.lrTo==null?L.i:st.lrTo);if(L.to<L.i)L.to=L.i;L.rep=1;L.on=true;L.stop=false;learnLoop()};
async function learnLoop(){
 const L=learnState(),s=st.cur;if(!s)return;
 if(L.running){window.__hkPush&&window.__hkPush('learn-dup','blocked');return}
 const myRun={stop:false};L.run=myRun;L.running=true;
 L.on=true;L.stop=false;paintLearn();
 const end=Math.min(s.ayat.length-1,(L.to==null?s.ayat.length-1:L.to));
 for(let i=Math.min(L.i,end);i<=end;i++){
  if(L.stop||L.run!==myRun||(location.hash||'').indexOf('#/learn/')!==0||!st.cur||+st.cur.n!==+s.n){L.running=false;return}
  L.i=i;try{st.lastAyah=i}catch(_){};
  const reps=Math.max(1,+st.lreps||1);
  for(let rep=1;rep<=reps;rep++){
   if(L.stop)return;
   L.rep=rep;paintLearn();
   const w=s.ayat[i].split(' ').length;
   let off=0;try{const rp=(window.hkPosGet?hkPosGet(s.n):null);if(rp&&rp.i===i&&rep===1)off=rp.t}catch(e){}
   try{await playAyah(s.n,i,w,()=>mark(i),off)}catch(e){}
   if(L.stop||L.run!==myRun||(location.hash||'').indexOf('#/learn/')!==0){L.running=false;return}
   if(rep<reps)continue;
   const d=Math.max(0,+st.lgap||0);
   if(d>0){await new Promise(res=>{const t=setTimeout(res,d);st._lt=t;st._ltRes=res})}
   if(L.stop)return;
  }
 }
 L.on=false;L.stop=true;L.running=false;L.i=0;L.to=null;try{window.hkPosClear&&hkPosClear()}catch(e){};try{toast('خلصت السورة — أحسنت')}catch(e){};paintLearn();
}
R.learn=async n=>{
 n=+n;const s0=SURAHS.find(x=>x.n==n);if(!s0)return;
 try{if(st.listening){window.__hkUserStop=1;stopAll();window.__hkPush&&window.__hkPush('learn-stops-listen','')}}catch(_){};
 let s;try{s=await ensure(n)}catch(e){toast('تعذّر تحميل السورة');return}
 st.cur=s;const L=learnState();L.sn=n;L.i=0;L.rep=1;L.on=false;L.stop=true;L.to=null;
 const nA=s.ayat.length;
 var _lf=S.get('lrfrom',null),_lt=S.get('lrto',null);
 st.lrFrom=(_lf==null?null:Math.max(0,Math.min(nA-1,+_lf||0)));
 st.lrTo=(_lt==null?null:Math.max(st.lrFrom==null?0:st.lrFrom,Math.min(nA-1,+_lt||0)));
 const opts=sel=>`<option value=""${sel==null?' selected':''} disabled>— اختر —</option>`+s.ayat.map((_,i)=>`<option value="${i}"${i===sel?' selected':''}>${ar(i+1)}</option>`).join('');
 const hd=headD('تعلّم سورة '+s.name,'',1);
 app.className=(isDay()?'lt':'dk')+' sr lrn';
 app.innerHTML=hd
  +`<div class="lstartrow"><button class="lstart2" id="lbtn" onclick="learnToggle()">▶ ابدأ</button><span class="lsep" aria-hidden="true"></span>`
  +`<div class="lcard"><div class="lnum" id="lnum">الآية ١ من ${ar(nA)}</div><div class="lrep" id="lrep">التكرار ١ من ${ar(Math.max(1,+st.lreps||1))}</div><div class="lbar"><i id="lfill" style="width:0%"></i></div></div></div>`
  +`<div class="lctl lrepsrow"><div class="lrepbox"><div class="lreplbl">عدد التكرار لكل آية</div><div class="chips lreps">${[1,2,3,4,5].map(r=>`<button class="chip lrepchip ${(+st.lreps||1)===r?'on':''}" data-r="${r}" onclick="setLearnReps(${r})">${ar(r)}</button>`).join('')}</div></div></div>`
  +`<div class="lctl lrepsrow"><div class="lrepbox"><div class="lreplbl">وقفة بعد الآية</div><div class="chips lreps">${[[0,'بدون'],[300,'٠٫٣ث'],[600,'٠٫٦ث'],[1000,'١ث']].map(([g,t])=>`<button class="chip lrepchip ${(+st.lgap||0)===g?'on':''}" data-g="${g}" onclick="setLearnGap(${g})">${t}</button>`).join('')}</div></div></div>`
  +`<div class="lnext"><button class="btn white" onclick="learnStep(-1)">الآية السابقة</button><button class="btn teal" onclick="learnStep(1)">الآية اللي بعدها</button></div>`
  +`<div class="lrc"><div class="lrch"><b>التكرار</b><small>اختر من أي آية إلى أي آية</small></div>`
  +`<div class="lrcsel"><label><span>من الآية</span><select id="lf" onchange="lRange()">${opts(st.lrFrom)}</select></label><label><span>إلى الآية</span><select id="lt" onchange="lRange()">${opts(st.lrTo)}</select></label></div>`
  +`<button class="lrgo" id="lrgo" onclick="learnRepeat()">${lGoLbl(st.lrFrom,st.lrTo)}</button>`
  +`<div class="lrcrow"><span class="lrcl">السرعة</span><div class="chips lspd">${RATES.map(r=>`<button class="chip ${rateNow()==r?'on':''}" data-r="${r}" onclick="setRate(${r})">${rateLbl(r)}</button>`).join('')}</div></div>`
  +`<div class="lrcrow"><span class="lrcl">الصوت <b id="volpct">${Math.round(volNow()*100)}٪</b></span><input type="range" min="0" max="100" step="5" value="${Math.round(volNow()*100)}" oninput="setVol(this.value/100)" aria-label="مستوى الصوت"></div></div>`
  +`<div id="mpw">${mpHTML(s,-1,new Set(),false)}</div>`
  +nav('h');
 // ضبط صفحة السورة على عرض الشاشة (نفس ضبط شاشة القراءة) عشان مفيش سطر يتقطع
 try{if(window.hkFitAll)hkFitAll()}catch(e){}
 setTimeout(function(){try{if(window.hkFitAll)hkFitAll()}catch(e){}},420);
 setTimeout(function(){try{if(window.hkFitAll)hkFitAll()}catch(e){}},1300);
 if(document.fonts)document.fonts.ready.then(()=>{try{if(window.hkFitAll)hkFitAll()}catch(e){}});
 if(window.goPage)setTimeout(()=>goPage(s.pg[0],false),80);
};
})();

/* ===== وضع عرض صفحة المصحف: 0 عادي، 1 تعتيم دافي، 2 عكس كامل ===== */
(function(){
 function ap(){var v=0;try{v=+((typeof st!=='undefined'&&st.pf)||0)}catch(e){}
  var d=document.documentElement;d.classList.remove('pf1','pf2');
  if(v===1)d.classList.add('pf1');else if(v===2)d.classList.add('pf2')}
 try{var q=new URLSearchParams(location.search).get('pf');if(q!=null&&typeof st!=='undefined')st.pf=+q||0}catch(e){}
 window.pfApply=ap;
 window.setPf=function(v){try{st.pf=+v||0}catch(e){};try{S.set('pf',+v||0)}catch(e){};ap()};
 ap();window.addEventListener('DOMContentLoaded',ap);window.addEventListener('hashchange',ap);
})();

/* ===== شاشة الإعدادات + إضاءة الخط + بيانات الصفحة + صفحتان + إبقاء الشاشة ===== */
(function(){
 const isDay=()=>{try{return window.themeIsDay?window.themeIsDay():true}catch(e){return true}};
 const LIT=()=>+S.get('lit',150);
 function litFilter(){
  const lit=LIT(), b=(0.45+lit/300*1.15).toFixed(3), c=(0.80+lit/300*0.55).toFixed(3);
  return isDay()? `brightness(${b}) contrast(${c})`
   : `invert(.93) hue-rotate(180deg) saturate(.12) brightness(${b}) contrast(${c})`;
 }
 function applyAll(){
  const d=document.documentElement;
  d.classList.toggle('nodata',!+S.get('pdata',1));
  d.classList.toggle('spread',!!+S.get('spread',0));
  let st0=document.getElementById('litcss');
  if(!st0){st0=document.createElement('style');st0.id='litcss';(document.head||document.documentElement).appendChild(st0)}
  st0.textContent='#mpw .mimg img{filter:'+litFilter()+'!important}';
 }
 window.hkApply=applyAll;
 window.hkLit=v=>{S.set('lit',Math.max(0,Math.min(300,+v||0)));applyAll();
  const a=document.getElementById('litv');if(a)a.textContent=ar(+v);
  const b=document.getElementById('litval');if(b)b.textContent=ar(+v)};
 window.hkTheme=()=>{setTheme(isDay()?'night':'day');applyAll();setTimeout(()=>{if((location.hash||'')==='#/set')R.set()},30)};
 window.hkTog=k=>{const dflt=k==='pdata'?1:0;S.set(k,+S.get(k,dflt)?0:1);applyAll();wakeUpd();R.set()};

 let wl=null;
 async function wakeUpd(){try{
  if(+S.get('awake',0)){if(!wl&&navigator.wakeLock&&navigator.wakeLock.request)wl=await navigator.wakeLock.request('screen')}
  else if(wl){try{wl.release()}catch(e){}wl=null}}catch(e){wl=null}}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&+S.get('awake',0)){wl=null;wakeUpd()}});

 const sw=(k,d)=>`<button class="sw ${+S.get(k,d)?'on':''}" role="switch" aria-checked="${+S.get(k,d)?'true':'false'}" onclick="hkTog('${k}')"></button>`;
 R.set=()=>{
  const day=isDay();
  const rm=(window.hkReadModeGet?window.hkReadModeGet():'text');
  app.className=(day?'lt':'dk');
  app.innerHTML=headD('الإعدادات','اضبط القراءة على مزاجك',1)+
  `<div class="setwrap">
   <div class="setgrp">القراءة</div>
   <div class="setrow"><div class="si"><b>القراءة الليلية</b><small>خلفية سوداء ونص فاتح لصفحة المصحف</small></div><button class="sw ${day?'':'on'}" role="switch" aria-checked="${day?'false':'true'}" onclick="hkTheme()"></button></div>
   <div class="setgrp">الصوت</div>
   <div class="setrow"><div class="si"><b>حالة الصوت</b><small>${(window.audHealth?audHealth():'شغال من النت')}</small></div></div>
   <div class="setrow col"><div class="sr"><div class="si"><b>تنزيل الصوت</b><small>${(window.audSetState?window.audSetState():'التنزيل متاح في تطبيق الموبايل')}</small></div></div>
    <div class="jlist">${(window.audJuzList?audJuzList():[]).map(j=>{const ids=j.surahs.map(x=>x.n);
      return `<div class="jrow"><div class="jn"><b>${j.label}</b><small>${szMB(Math.round(j.size*10)/10)} ميجا · <span id="jst">${j.state==='ok'?'متنزّل':(j.state==='run'?'بينزل…':'مش متنزّل')}</span></small></div>`+
      (j.state==='ok'
        ? `<button class="jbtn ghost" onclick="hkClearJuz([${ids}])">امسح</button>`
        : `<button class="jbtn on" id="jbtn" onclick="hkDlJuz([${ids}])">${j.state==='part'?'كمّل':'نزّل'}</button>`+(j.state==='part'?`<button class="jbtn ghost" onclick="hkClearJuz([${ids}])">امسح</button>`:''))+
      `</div>`}).join('')}
     <div class="jrow lock"><div class="jn"><b>باقي الأجزاء</b><small>صوتها لسه بيجهز</small></div><span class="jlock">قريبًا</span></div>
    </div>
    <div class="rmc"><button class="on" onclick="hkDlAll()">تنزيل المصحف كله · ${szMB(ASZ_TOT)} ميجا</button></div></div>
   <div class="setgrp">العرض</div>
   <div class="setrow"><div class="si"><b>بيانات الصفحة</b><small>اسم السورة ورقم الصفحة والجزء تحت الصفحة</small></div>${sw('pdata',1)}</div>
   <div class="setgrp">أثناء القراءة</div>
   <div class="setrow"><div class="si"><b>الإبقاء على الشاشة مفتوحة</b><small>الشاشة ما تقفلش وانت بتقرأ</small></div>${sw('awake',0)}</div>
   <div class="setnote">الإعدادات تتحفظ تلقائيًا وتفضل زي ما هي بعد ما تقفل التطبيق.</div>
  </div>`+nav('h');
  applyAll();
 };
 const h0=R.home;
 R.home=()=>{ if((location.hash||'#/')==='#/set'){return R.set()} return h0() };
 applyAll();
 if((location.hash||'')==='#/set'){try{R.set()}catch(e){}}
 if(/^#\/s\/\d+/.test(location.hash||'')){try{if(st.cur)R.surah(st.cur.n)}catch(e){}
  setTimeout(function(){if(/^#\/s\/\d+/.test(location.hash||'')){try{if(st.cur)R.surah(st.cur.n)}catch(e){}}},600)}
})();

/* ===== أزرار قنوات الشيخ في هيدر ركن الأهل ===== */
(function(){
 var LINKS={
  ytT:'https://www.youtube.com/@imam.mohmmed.ibrahim',
  ytH:'https://www.youtube.com/@AlHikmaCenterEgypt',
  ytE:'https://www.youtube.com/@ImamMohamedIbrahim',
  fbA:'https://www.facebook.com/shi5mo7mmad',
  fbT:'',
  fbE:'https://www.facebook.com/profile.php?id=61596910272845',
  fbH:'https://www.facebook.com/AzhryHekma'   /* صفحة «الحكمة لتعليم القرآن وعلومه» — اتحقق منها من رابط الشيخ */
 };
 function icon(k){
  var c=k=='yt'?'#E02B20':'#1877F2';
  return k=='yt'
   ?'<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="1.7" stroke-linejoin="round"><rect x="2.2" y="5.4" width="19.6" height="13.2" rx="4"/><path d="M10.2 9.2l5.2 2.8-5.2 2.8z" fill="'+c+'" stroke="none"/></svg>'
   :'<svg width="15" height="15" viewBox="0 0 24 24"><path d="M14.6 8.6h2.2V5.9h-2.5c-2.4 0-3.9 1.4-3.9 3.9v1.4H8.2v2.8h2.2V21h3v-7h2.3l.4-2.8h-2.7V10c0-.9.4-1.4 1.2-1.4z" fill="'+c+'"/></svg>';
 }
 function set(){
  if(window.LANG=='en')return[
   {k:'yt',u:LINKS.ytE,l:'YouTube',nm:'YouTube'},
   {k:'fb',u:LINKS.fbE,l:'Facebook',nm:'Facebook'}];
  return[
   {k:'yt',u:LINKS.ytT,l:'تلاوات',nm:'قناة التلاوات'},
   {k:'yt',u:LINKS.ytH,l:'الحكمة',nm:'قناة الحكمة'},
   {k:'fb',u:LINKS.fbH,l:'الحكمة',nm:'صفحة الحكمة على فيسبوك'},
   {k:'fb',u:LINKS.fbA,l:'العربية',nm:'صفحته العربية'}];
  /* زر فيسبوك «التلاوات» مش منزّل في 1.4.67 — الرابط مش مؤكد. يرجع أول ما الرابط يوصل. */
 }
 function dialog(it){
  try{
   if(document.getElementById('chdlg'))return;
   var en=(window.LANG=='en');
   if(!it.u){try{window.toast&&window.toast(en?'This link is not confirmed yet':'الرابط لسه مش متأكد منه')}catch(e){}return}
   var plat=it.k=='yt'?(en?'YouTube':'يوتيوب'):(en?'Facebook':'فيسبوك');
   var q=en?('Open '+plat+'?'):('تفتح '+plat+'؟');
   var sub=en?(it.nm+' — this opens outside the app in your browser.'):(it.nm+' — هتخرجك من التطبيق وتفتح الرابط في المتصفح.');
   var ok=en?'Open':'فتح', no=en?'Cancel':'إلغاء';
   var w=document.createElement('div');w.id='chdlg';
   w.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(8,16,20,.55);display:flex;align-items:center;justify-content:center;padding:24px';
   w.innerHTML='<div style="width:100%;max-width:330px;background:#12211F;border:1px solid rgba(191,227,220,.35);border-radius:18px;padding:16px;box-shadow:0 10px 30px rgba(0,0,0,.45)">'
    +'<div style="display:flex;align-items:center;gap:9px;margin-bottom:8px">'+icon(it.k)+'<b style="font-size:15.5px;color:#EAF7F5">'+q+'</b></div>'
    +'<div style="font-size:12.5px;color:#BFE3DC;opacity:.85;line-height:1.7;margin-bottom:12px">'+sub+'</div>'
    +'<button id="chgo" style="width:100%;border:0;border-radius:13px;padding:11px;margin-bottom:8px;font-family:inherit;font-weight:800;font-size:13.5px;background:#1F5F5B;color:#EAF7F5">'+ok+'</button>'
    +'<button id="chcancel" style="width:100%;border:1px solid rgba(191,227,220,.35);border-radius:13px;padding:10px;font-family:inherit;font-weight:800;font-size:13px;background:transparent;color:#BFE3DC">'+no+'</button></div>';
   w.onclick=function(e){if(e.target===w)w.remove()};
   document.body.appendChild(w);
   document.getElementById('chcancel').onclick=function(){w.remove()};
   document.getElementById('chgo').onclick=function(){w.remove();try{location.href=it.u}catch(e){}};
  }catch(e){}
 }
 function build(){
  var hdr=document.querySelector('#app header.top');
  if(!hdr||document.getElementById('chwrap'))return;
  var en=(window.LANG=='en');
  var P=function(el,k,v){try{el.style.setProperty(k,v,'important')}catch(e){}};
  hdr.classList.add('chanhdr');
  P(hdr,'height','auto');P(hdr,'min-height',(en?'78px':'120px'));P(hdr,'box-sizing','border-box');
  P(hdr,'flex-shrink','0');P(hdr,'display','flex');P(hdr,'align-items','center');
  P(hdr,'justify-content','flex-start');P(hdr,'gap','12px');P(hdr,'padding','10px 14px');
  var hh=hdr.querySelector('h1'),pp=hdr.querySelector('p'),pf=hdr.querySelector('.pf');
  if(hh){P(hh,'order','2');P(hh,'flex','0 0 auto');P(hh,'margin','0');P(hh,'text-align','start');
         P(hh,'font-size',(en?'20px':'22px'));P(hh,'max-width','none');P(hh,'max-height','none');
         P(hh,'white-space','nowrap');P(hh,'overflow','visible');P(hh,'display','block');P(hh,'text-overflow','clip')}
  if(pp){P(pp,'display','none')}
  if(pf){P(pf,'order','0');P(pf,'position','static');P(pf,'top','auto');P(pf,'transform','none')}
  var list=set();
  var wrap=document.createElement('div');wrap.id='chwrap';
  wrap.style.cssText='order:3;margin-inline-start:auto;display:flex;flex-direction:column;gap:8px;align-items:center;flex:0 0 auto';
  var rows=list.length>2?[list.slice(0,3),list.slice(3)]:[list];
  rows.forEach(function(rw){
   var row=document.createElement('div');row.className='chr';row.style.cssText='display:flex;gap:8px;justify-content:center';
   rw.forEach(function(it){
    var b=document.createElement('button');b.type='button';b.className='chb';
    b.setAttribute('aria-label',it.nm);
    b.style.cssText='width:'+(en?'92px':'88px')+';height:44px;display:flex;align-items:center;justify-content:center;background:transparent;border:0;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent';
    b.innerHTML='<span style="display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:34px;border-radius:999px;background:#fff;box-shadow:0 2px 0 rgba(0,0,0,.18);padding:0 8px;box-sizing:border-box">'
      +icon(it.k)+'<span style="font-size:11px;line-height:1;font-weight:800;color:#123239;white-space:nowrap;font-family:inherit">'+it.l+'</span></span>';
    b.onclick=function(e){e.stopPropagation();dialog(it)};
    row.appendChild(b);
   });
   wrap.appendChild(row);
  });
  hdr.appendChild(wrap);
  try{
   var fit=function(){
    try{
     var wr=document.getElementById('chwrap');if(!wr)return;
     P(hdr,'flex-wrap','nowrap');P(hdr,'row-gap','0');P(hdr,'padding','10px 14px');P(hdr,'min-height',(en?'78px':'120px'));
     if(hh){P(hh,'flex','0 0 auto');P(hh,'min-width','0');P(hh,'overflow','visible');P(hh,'text-overflow','clip')}
     P(wr,'flex-basis','auto');P(wr,'width','auto');P(wr,'margin-inline-start','auto');P(wr,'justify-content','flex-start');
     if(hdr.scrollWidth>hdr.clientWidth+1){
      P(hdr,'flex-wrap','wrap');P(hdr,'row-gap','6px');P(hdr,'padding','8px 12px');P(hdr,'min-height','0');
      if(hh){P(hh,'flex','1 1 auto');P(hh,'min-width','0');P(hh,'overflow','hidden');P(hh,'text-overflow','ellipsis')}
      P(wr,'flex-basis','100%');P(wr,'width','100%');P(wr,'margin-inline-start','0');P(wr,'justify-content','center');
     }
    }catch(e){}
   };
   var fixLb=function(){var lb=document.getElementById('langbtn');if(lb){var H=Math.round(hdr.getBoundingClientRect().height)||(en?78:120);P(lb,'top',(H+8)+'px');P(lb,'inset-inline-start','14px');P(lb,'inset-inline-end','auto');P(lb,'width','max-content')}};
   var refit=function(){fit();fixLb()};
   refit();setTimeout(refit,300);setTimeout(refit,900);
   if(!window.__chRs){window.__chRs=1;window.addEventListener('resize',function(){clearTimeout(window.__chRt);window.__chRt=setTimeout(function(){try{window.__chRefresh&&window.__chRefresh()}catch(e){}},250)})}
  }catch(e){}
 }
 var p0=R.parents;
 R.parents=function(){
  var r=p0.apply(R,arguments);
  try{build()}catch(e){}
  return r;
 };
 window.__chRefresh=function(){try{var w=document.getElementById('chwrap');if(w)w.remove();build()}catch(e){}};
 try{window.addEventListener('hashchange',function(){if((location.hash||'').indexOf('#/parents')!==0){var lb=document.getElementById('langbtn');if(lb){lb.style.removeProperty('top');}}})}catch(e){}
})();
