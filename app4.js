/* ==== وضع القراءة: صفحة مطبوعة ١٥ سطر من طبقة نص DigitalKhatt (MIT) ==== */
(function(){
 const QP=window.QPAGES||[]; if(!QP.length)return;
 const ARI='٠١٢٣٤٥٦٧٨٩';
 const toEn=s=>+[...s].map(c=>ARI.indexOf(c)).join('');
 const arN=n=>String(n).split('').map(c=>ARI[+c]).join('');
 const nmOf=n=>{const s=(window.SURAHS||[]).find(x=>x.n==+n);return s?s.name:''};
 const dayNow=()=>{try{return window.themeIsDay?window.themeIsDay():true}catch(e){return true}};
 let META=null, HL='', CUR=0, FS=0, W=0, H=0, K=1, REP=1, LEFT=1, Q=[], QSN=0, QI=0, AUD=null, STOP=true, PN=null;

 /* ---- فهرس السور على الصفحات ---- */
 const nrm=t=>(t||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0354\u0355\u200B-\u200F]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,'').trim();
 function meta(){
  if(META)return META;
  const m=[];let s=0;
  for(const lines of QP){
   const row=[];
   for(const ln of lines){
    const t=(ln||'').trim();
    const wc=t?t.split(' ').length:0;
    if(/^سُورَة/.test(t)&&wc<=4&&t.indexOf('۝')<0){
     const q=nrm(t).replace(/^سوره/,'');
     const hit=(window.SURAHS||[]).find(x=>nrm(x.name)===q||nrm(x.name).replace(/^ال/,'')===q.replace(/^ال/,''));
     if(hit)s=hit.n; else s++;
     row.push({s,head:t})}
    else if(s&&/^بِسْمِ/.test(t)&&t.indexOf('۝')<0)row.push({s,bas:1});
    else row.push({s});
   }
   m.push(row);
  }
  META=m;return m;
 }
 function pageTitle(p){const ss=pageSurahs(p);return ss.length?nmOf(ss[0]):''}
 function pageSurahs(p){const rows=meta()[p-1]||[];const out=[];rows.forEach(r=>{if(out[out.length-1]!==r.s)out.push(r.s)});return out.filter(Boolean)}

 /* ---- رسم الصفحة: نفس تقسيم سطور الملف، من غير أي إعادة ترتيب ---- */
 function pageHTML(p){
  const rows=meta()[p-1]||[], lines=QP[p-1]||[];
  const parsed=lines.map((line,li)=>{
   const info=rows[li]||{};
   if(info.head)return {info,raw:line,kind:'h',toks:null};
   if(info.bas)return {info,raw:line,kind:'b',toks:null};
   const ws=(line||'').split(' ').filter(Boolean);
   const toks=ws.map(w=>{const m=w.match(/^۝([٠-٩]+)$/);return m?{m:toEn(m[1]),raw:w}:{t:w}});
   return {info,toks};
  });
  let pend=null;
  for(let li=parsed.length-1;li>=0;li--){const tk=parsed[li].toks;if(!tk)continue;
   for(let i=tk.length-1;i>=0;i--){if(tk[i].m!=null)pend=tk[i].m;else tk[i].a=pend}}
  let out='';
  parsed.forEach(o=>{
   if(o.kind==='h'){out+='<div class="tln thead"><span>'+o.info.head+'</span></div>';return}
   if(o.kind==='b'){out+='<div class="tln tbasm">'+o.raw+'</div>';return}
   const arr=[];let i=0;
   while(i<o.toks.length){
    const t=o.toks[i];
    if(t.m!=null){arr.push('<span class="tnum">'+t.raw+'</span>');i++;continue}
    const k=o.info.s+':'+t.a;let j=i,words=[];
    while(j<o.toks.length&&o.toks[j].m==null&&(o.info.s+':'+o.toks[j].a)===k){words.push(o.toks[j].t);j++}
    arr.push('<span class="tw'+(HL===k?' on':'')+'" data-k="'+k+'" onclick="tTap(this)">'+words.join(' ')+'</span>');
    i=j;
   }
   out+='<div class="tln">'+arr.join(' ')+'</div>';
  });
  return out;
 }

 window.hkReadModeGet=function(){try{return S.get('readmode','text')==='image'?'image':'text'}catch(e){return 'text'}};
window.hkReadMode=function(v){
 S.set('readmode',v==='image'?'image':'text');
 try{R.set()}catch(e){}
 try{toast(v==='image'?'شكل القراءة: صفحة المصحف':'شكل القراءة: الصفحة النصية')}catch(e){}
};
 window.hkFitAll=function(w){
  try{
   w = w || document.getElementById('mpw');
   if(!w)return;
   var blocks=[].slice.call(w.querySelectorAll('.hkp'));
   if(!blocks.length)return;
   // منقيسش على خط بديل قبل ما خط المصحف يتحمّل، وإلا المقاس يطلع غلط
   try{if(document.fonts&&document.fonts.status!=='loaded')return}catch(e){}
   // عرض كل صفحة = عرض الحاوية الحقيقية (مش عرض الشاشة) عشان مفيش سطر يخرج بره الإطار
   blocks.forEach(function(pg){
    var pw=(pg.parentElement&&pg.parentElement.clientWidth)||w.clientWidth;
    if(pw>0)pg.style.width=pw+'px';
    pg.style.height='auto'; pg.style.paddingBottom='0';
   });
   var setF=function(pg,f){pg.style.setProperty('--hkfs',f+'px')};
   var ink=function(e){try{var r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width}catch(_){return 0}};
   var need=function(pg){var mx=0;[].slice.call(pg.children).forEach(function(e){var v=ink(e);if(v>mx)mx=v});return mx};
   var avail=function(pg){var mn=0;[].slice.call(pg.children).forEach(function(e){var cw=e.clientWidth;if(cw>0&&(!mn||cw<mn))mn=cw});return mn};
   var sizes=[];
   blocks.forEach(function(pg){
    var a=avail(pg);
    if(!a||a<120)return; // الصفحة لسه مش مرسومة، منقيسهاش دلوقتي
    var f=18;setF(pg,f);
    for(var k=0;k<6;k++){
     var n=need(pg);if(!n)break;
     var sc=a/n;
     if(Math.abs(sc-1)<=0.004)break;
     f=+(f*sc*0.998).toFixed(2);
     if(f<9){f=9;setF(pg,f);break}
     if(f>44){f=44;setF(pg,f);break}
     setF(pg,f);
    }
    sizes.push(f);
   });
   if(!sizes.length)return;
   // مقاس واحد لكل صفحات السورة عشان الحجم ميتغيّرش من صفحة لصفحة
   var best=Math.min.apply(null,sizes);
   blocks.forEach(function(pg){setF(pg,best);try{window.hkWrapFix&&window.hkWrapFix(pg)}catch(e){}});
   try{window.__hkfs=best}catch(e){}
  }catch(e){}
 };
 try{
  if(!window.__hkFontHook){window.__hkFontHook=1;
   if(document.fonts&&document.fonts.addEventListener){document.fonts.addEventListener('loadingdone',function(){try{window.hkFitAll&&window.hkFitAll()}catch(e){}})}
  }
 }catch(e){}
 window.hkPageHTML=pageHTML;
 window.tOpen=function(n){const m=meta();let p=0;for(let i=0;i<m.length;i++){if(m[i].some(r=>r.s==+n)){p=i+1;break}}if(p)location.hash='#/t/'+p};

 /* ---- القائمة العايمة على الآية ---- */
 let mT0=0;
 function closeMenu(){const m=document.getElementById('tpmenu');if(m&&m.parentNode)m.parentNode.removeChild(m)}
 function ayahText(k){return [].map.call(document.querySelectorAll('#tprpg2 .tw[data-k="'+k+'"]'),e=>e.textContent).join(' ')}
 window.tTap=function(el){
  const k=el.getAttribute('data-k')||''; if(!k)return;
  const same=(HL===k&&document.getElementById('tpmenu'));
  document.querySelectorAll('#tprpg2 .tw.on').forEach(e=>e.classList.remove('on'));
  closeMenu();
  if(same){HL='';return}
  HL=k;
  document.querySelectorAll('#tprpg2 .tw[data-k="'+k+'"]').forEach(e=>e.classList.add('on'));
  const m=document.createElement('div'); m.id='tpmenu'; m.className='tpmenu';
  m.innerHTML='<div class="tpcaret"></div>'+
   '<button class="tpmi" onclick="tpAct(\'play\')"><span class="tpic">▶</span><b>تشغيل الآية</b></button>'+
   '<button class="tpmi" onclick="tpAct(\'copy\')"><span class="tpic">⧉</span>نسخ</button>'+
   '<button class="tpmi" onclick="tpAct(\'share\')"><span class="tpic">↗</span>مشاركة</button>'+
   '<button class="tpmi" onclick="tpAct(\'save\')"><span class="tpic">☆</span>حفظ</button>';
  document.body.appendChild(m);
  mT0=Date.now();
  const r=el.getBoundingClientRect(), mw=182, mh=m.offsetHeight, pw=document.documentElement.clientWidth;
  const ayahRight=pw-r.right;
  m.style.right=Math.max(8,Math.min(ayahRight,pw-mw-8))+'px';
  let top=r.bottom+6, up=false;
  if(top+mh>window.innerHeight-56){top=r.top-mh-10;up=true}
  if(top<8)top=8;
  m.style.top=top+'px';
  const c=m.querySelector('.tpcaret');
  c.style.right=Math.max(12,Math.min(mw-26,(pw-r.right)-parseFloat(m.style.right)-6))+'px';
  if(up)c.className='tpcaret up';
 };
 window.tpAct=function(a){
  const k=HL; if(!k)return;
  const p=k.split(':'), sn=+p[0], an=+p[1], txt=ayahText(k);
  closeMenu();
  if(a==='play'){tpPlayOne(sn,an);return}
  if(a==='copy'){try{navigator.clipboard.writeText(txt);toast('اتنقلت الآية')}catch(e){toast('مش قادر أنسخ')}return}
  if(a==='share'){
   if(navigator.share){navigator.share({text:txt}).catch(function(){})}
   else{try{navigator.clipboard.writeText(txt);toast('اتنقلت الآية')}catch(e){}}
   return;
  }
  if(a==='save'){
   try{let arr=S.get('tpmarks',[]);const key=CUR+':'+an;
    if(arr.indexOf(key)>=0){arr=arr.filter(x=>x!==key);toast('اتشالت من المحفوظ')}
    else{arr.push(key);toast('اتحفظت: صفحة '+arN(CUR)+' آية '+arN(an))}
    S.set('tpmarks',arr)}catch(e){}
  }
 };

 /* ---- الصوت ---- */
 function pageQueue(){
  const sn=(pageSurahs(CUR)[0]||1), seen={}, out=[];
  document.querySelectorAll('#tprpg2 .tw[data-k]').forEach(function(e){
   const p=(e.getAttribute('data-k')||'').split(':');
   if(+p[0]!==sn)return;
   const a=+p[1]; if(a&&!seen[a]){seen[a]=1;out.push(a)}
  });
  return {sn:sn,list:out};
 }
 function markAyah(sn,a){
  document.querySelectorAll('#tprpg2 .tw.on').forEach(e=>e.classList.remove('on'));
  document.querySelectorAll('#tprpg2 .tw[data-k="'+sn+':'+a+'"]').forEach(e=>e.classList.add('on'));
  HL=sn+':'+a;
 }
 function prog(i,n){const b=document.getElementById('tprpi');if(b)b.style.width=(n?Math.round(i/n*100):0)+'%'}
 function tpStop(){
  STOP=true;
  if(AUD){try{AUD.onended=null;AUD.onerror=null;AUD.pause()}catch(e){}AUD=null}
  const b=document.getElementById('tprpl'); if(b)b.textContent='▶';
  prog(0,1);
 }
 function step(){
  if(STOP){return}
  if(QI>=Q.length){
   LEFT--;
   if(LEFT>0){QI=0;setTimeout(step,260);return}
   tpStop();return;
  }
  const a=Q[QI];
  markAyah(QSN,a); prog(QI,Q.length);
  try{AUD=window.regAudio?window.regAudio(new Audio(audSrc(QSN,a-1))):new Audio(audSrc(QSN,a-1))}catch(e){tpStop();return}
  AUD.onended=function(){QI++;step()};
  AUD.ontimeupdate=function(){try{if(AUD&&AUD.duration)prog(QI+AUD.currentTime/AUD.duration,Q.length)}catch(_){}};
  AUD.onerror=function(){toast('الصوت مش متاح للصفحة دي');tpStop()};
  AUD.play().catch(function(){toast('مش قادر يشغّل الصوت');tpStop()});
 }
 function tpPlayOne(sn,a){
  tpStop();STOP=false;QSN=sn;Q=[a];QI=0;LEFT=1;
  const b=document.getElementById('tprpl'); if(b)b.textContent='❚❚';
  markAyah(sn,a);
  try{AUD=window.regAudio?window.regAudio(new Audio(audSrc(sn,a-1))):new Audio(audSrc(sn,a-1))}catch(e){tpStop();return}
  AUD.onended=function(){QI++;step()};
  AUD.ontimeupdate=function(){try{if(AUD&&AUD.duration)prog(QI+AUD.currentTime/AUD.duration,Q.length)}catch(_){}};
  AUD.onerror=function(){toast('الصوت مش متاح');tpStop()};
  AUD.play().catch(function(){toast('مش قادر يشغّل الصوت');tpStop()});
 }
 window.tpPlay=function(){
  if(!STOP){tpStop();return}
  const q=pageQueue(); if(!q.list.length){toast('الصوت مش متاح');return}
  QSN=q.sn;Q=q.list;QI=0;LEFT=REP;STOP=false;
  const b=document.getElementById('tprpl'); if(b)b.textContent='❚❚';
  step();
 };
 window.tpRep=function(){
  REP=REP>=3?1:REP+1; LEFT=REP;
  const b=document.getElementById('tprrp'); if(b)b.textContent=arN(REP)+'×';
  toast('تكرار: '+arN(REP)+' مرة');
 };

 /* ---- التكبير ---- */
 const getK=()=>{const v=parseFloat(S.get('tpzoom',1));return (isFinite(v)&&v>=1&&v<=2.4)?v:1};
 function fitPage(){
  const vp=document.getElementById('tprvp'), pg=document.getElementById('tprpg2');
  if(!vp||!pg)return;
  W=vp.clientWidth; H=vp.clientHeight;
  pg.style.width=W+'px'; pg.style.height=H+'px';
  const els=[].slice.call(pg.children);
  const setF=f=>els.forEach(e=>{const head=e.classList.contains('thead')||e.classList.contains('tbasm');e.style.fontSize=(head?f*0.62:f)+'px'});
  const ok=f=>{setF(f);for(let i=0;i<els.length;i++){const e=els[i];const lh=parseFloat(getComputedStyle(e).lineHeight)||f*1.42;if(e.scrollHeight>lh*1.4)return false}return true};
  let lo=9,hi=40;
  for(let i=0;i<18;i++){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m}
  setF(lo); FS=lo; window.__tfs=lo;
 }
 function tpApply(k,keep){
  const vp=document.getElementById('tprvp'),pg=document.getElementById('tprpg2'),sz=document.getElementById('tprsz');
  if(!pg||!vp)return;
  const ratio=(keep&&vp.scrollHeight)?vp.scrollTop/vp.scrollHeight:0;
  K=Math.max(1,Math.min(2.4,Math.round(k*100)/100));
  pg.style.transform='scale('+K+')';
  sz.style.width=(W*K)+'px'; sz.style.height=(H*K)+'px';
  if(keep&&vp.scrollHeight)vp.scrollTop=ratio*vp.scrollHeight;
  try{S.set('tpzoom',K)}catch(e){}
 }
 window.tpZoom=function(d){tpApply(K*(d>0?1.1:1/1.1),true)};
 const MOON='<svg viewBox="0 0 24 24" width="13" height="13"><path d="M20 14.6A8.6 8.6 0 0 1 9.4 4 8.6 8.6 0 1 0 20 14.6z" fill="currentColor"/></svg>';
 const SUN='<svg viewBox="0 0 24 24" width="13" height="13"><circle cx="12" cy="12" r="4.3" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.6v2.1M12 19.3v2.1M2.6 12h2.1M19.3 12h2.1M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/></g></svg>';
 window.tpTheme=function(){
  const next=dayNow()?'night':'day';
  try{setTheme(next)}catch(e){try{S.set('theme',next);document.documentElement.setAttribute('data-theme',next)}catch(_){}}
  const app=document.getElementById('app');
  if(app){app.classList.toggle('dkn',!dayNow());}
  const b=document.getElementById('tptb'); if(b)b.innerHTML=dayNow()?MOON:SUN;
 };

 /* ---- الشاشة ---- */
 R.textpage=function(n){
  n=Math.max(1,Math.min(QP.length,+n||1)); CUR=n;
  tpStop(); closeMenu();
  const app=document.getElementById('app');
  const sur=(pageSurahs(n)[0]||1);
  app.className='tpr'+(dayNow()?'':' dkn');
  app.innerHTML=
   '<div class="tprhd"><span class="tprpg">صفحة '+arN(n)+'</span>'+
    '<div class="tprgrp">'+
     '<button class="tpri" onclick="tpZoom(1)" aria-label="تكبير">+</button>'+
     '<button class="tpri" onclick="tpZoom(-1)" aria-label="تصغير">−</button>'+
     '<button class="tpri" id="tptb" onclick="tpTheme()" aria-label="نهاري/ليلي">'+(dayNow()?MOON:SUN)+'</button>'+
     '<button class="tpri" onclick="goBack()" aria-label="رجوع">›</button>'+
    '</div></div>'+
   '<div class="tprgold"></div>'+
   '<div class="tprvp" id="tprvp"><div class="tprsz" id="tprsz"><div class="tprpg2" id="tprpg2">'+pageHTML(n)+'</div></div></div>'+
   '<div class="tprbar"><div class="tprprog"><i id="tprpi"></i></div>'+
    '<button class="tprpl" id="tprpl" onclick="tpPlay()">▶</button>'+
    '<button class="tprrp" id="tprrp" onclick="tpRep()">'+arN(REP)+'×</button>'+
    '<span style="flex:1 1 auto"></span><span class="tprsur">سورة '+nmOf(sur)+'</span></div>';
  HL=''; REP=1; LEFT=1;
  fitPage(); K=getK(); tpApply(K);
  if(document.fonts&&document.fonts.ready){document.fonts.ready.then(function(){try{fitPage();tpApply(K);window.__tfs=FS}catch(e){}})}
  const vp=document.getElementById('tprvp');
  vp.addEventListener('touchstart',function(e){if(e.touches.length===2){PN={d:tdist(e.touches),k:K};e.preventDefault()}},{passive:false});
  vp.addEventListener('touchmove',function(e){if(PN&&e.touches.length===2){tpApply(PN.k*(tdist(e.touches)/PN.d),true);e.preventDefault()}},{passive:false});
  vp.addEventListener('touchend',function(e){if(e.touches.length<2)PN=null});
  vp.addEventListener('scroll',function(){if(Date.now()-mT0>500)closeMenu()},{passive:true});
  vp.addEventListener('click',function(e){try{if(!e.target.closest('.tw')&&!e.target.closest('#tpmenu'))closeMenu()}catch(_){}});
  try{S.set('lastpg',n)}catch(e){}
 };
 function tdist(t){const dx=t[0].clientX-t[1].clientX,dy=t[0].clientY-t[1].clientY;return Math.sqrt(dx*dx+dy*dy)||1}

 window.tGo=function(d){const n=Math.max(1,Math.min(QP.length,CUR+d));if(n!==CUR)location.hash='#/t/'+n};
 window.tPaper=function(n){
  const ss=pageSurahs(n);const s=ss[0]||1;
  try{st.fullMushaf=1;st.pgJump=n}catch(e){}
  location.hash='#/s/'+s;
  setTimeout(function(){try{window.onPg&&onPg(n,true)}catch(e){}},500);
 };

 /* ---- زر «وضع النص» في شاشة السورة ---- */
 function currentPage(){
  const now=document.getElementById('pgnow');
  const m=now&&now.textContent.match(/[٠-٩]+/);
  if(m)return toEn(m[0]);
  try{if(st.cur&&st.cur.vp&&st.pg)return st.pg}catch(e){}
  return 1;
 }
 function addTextBtn(){
  let tries=0;
  (function place(){
   const row=document.querySelector('#app .noterow');
   if(row){
    if(!row.querySelector('.ttext')){
     const b=document.createElement('button');
     b.className='ttext';b.type='button';b.textContent='وضع النص';
     b.onclick=function(){location.hash='#/t/'+currentPage()};
     row.appendChild(b);
    }
    return;
   }
   if(tries++<25)setTimeout(place,120);
  })();
 }
 const surah0=R.surah;
 R.surah=async function(n){
  const r=await surah0(n);
  try{addTextBtn()}catch(e){}
  return r;
 };
 /* زر «نص» على كارت كل سورة في الفهرس */
 function decorate(){return;}
 function _decorateOld(){
  document.querySelectorAll('#app .cards .card').forEach(function(card){
   if(card.querySelector('.topen'))return;
   const m=(card.getAttribute('onclick')||'').match(/#\/s\/(\d+)/); if(!m)return;
   const su=(window.SURAHS||[]).find(x=>x.n==+m[1]);
   const pg=su&&su.pg?su.pg[0]:1;
   const b=document.createElement('button');
   b.className='topen';b.type='button';b.textContent='نص';
   b.onclick=function(ev){ev.stopPropagation();ev.preventDefault();location.hash='#/t/'+pg};
   card.appendChild(b);
  });
 }
 let dtm=null;
 const obs=new MutationObserver(function(){clearTimeout(dtm);dtm=setTimeout(decorate,60)});
 obs.observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
 setTimeout(decorate,300);

 /* توقيف الصوت والقائمة عند الخروج من الشاشة */
 addEventListener('hashchange',function(){
  if(!/^#\/t\//.test(location.hash||'')){try{tpStop()}catch(e){};closeMenu();}
 });

 /* لو الصفحة اتفتحت مباشرة على رابط نصي */
 const m0=(location.hash||'').match(/^#\/t\/(\d+)/);
 if(m0){try{R.textpage(m0[1])}catch(e){}}
})();
