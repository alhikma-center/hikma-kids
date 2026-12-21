/* ===== شاشة السورة الواحدة: استماع مستمر + تكرار ===== */
(function(){
 if(window.HK)return;
 var G='#3E8E6E', GD='#347a5f', H='#C4695C', HD='#a8564a';
 var RGB='31,95,91';
 var elBar=null, elSheet=null, tok=0, rep={on:false,from:0,to:0,count:3}, lpTimer=null, lpDone=false;

 function st_(){try{return window.hkState?hkState():{}}catch(e){return {}}}
 function curS(){try{return st.cur}catch(e){return null}}
 function nameOf(n){try{var s=(SURAHS||[]).filter(function(x){return x.n==n})[0];return s?s.name:(''+n)}catch(e){return ''+n}}
 function lastOf(n){try{var s=(SURAHS||[]).filter(function(x){return x.n==n})[0];return s&&s.ayat?s.ayat.length-1:0}catch(e){return 0}}
 function nextSurah(n){
  try{
   var l=(SURAHS||[]).filter(function(x){return +x.n>+n&&!x.noaudio}).sort(function(a,b){return a.n-b.n});
   return l.length?+l[0].n:null;
  }catch(e){return null}
 }
 function n2ar(n){try{return ar(n)}catch(e){return ''+n}}
 function logEv(k,v){try{window.__hkPush&&window.__hkPush(k,v)}catch(e){}}

 /* ---------- الستايل ---------- */
 function css(){
  if(document.getElementById('hkcss'))return;
  var s=document.createElement('style');s.id='hkcss';
  s.textContent=
   'body.hkrep{--hkr:'+RGB+';--hkrbg:#12211F;--hkrtitle:#BFE3DC;--hkrbtn:#07110F;--hkrtx:#EAF7F5}'
  +'#hkbar{position:fixed;left:0;right:0;bottom:0;z-index:65;background:#12222C;border-top:1px solid #1E3340;padding:10px 14px calc(12px + env(safe-area-inset-bottom));direction:rtl;box-shadow:0 -6px 18px rgba(0,0,0,.28);transition:background .25s,border-color .25s}'
  +'#hkbar .hkr1{display:flex;align-items:center;gap:12px}'
  +'#hkbar .hkbtn{flex:0 0 auto;min-width:96px;height:46px;padding:0 16px;border-radius:16px;border:0;font-family:inherit;font-size:15px;font-weight:800;color:#fff;background:'+G+';display:inline-flex;align-items:center;justify-content:center;gap:7px;box-shadow:0 2px 6px rgba(0,0,0,.22);transition:background .25s}'
  +'#hkbar .hkbtn.on{background:#1F5F5B}'
  +'#hkbar .hkt{flex:1 1 auto;min-width:0}'
  +'#hkbar .hkt b{display:block;font-size:15px;font-weight:800;color:#EAF2F4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'#hkbar .hkt span{display:block;font-size:12px;color:#9DB3BC;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  +'#hkbar .hkpg{margin-top:8px;height:4px;border-radius:6px;background:#1B303C;overflow:hidden}'
  +'#hkbar .hkpg i{display:block;height:100%;width:0;background:'+G+';transition:width .3s}'
  +'#hkbar .hksp{display:flex;gap:6px;margin-top:9px}'
  +'#hkbar .hksp b{flex:1 1 0;text-align:center;padding:6px 0;border-radius:12px;font-size:12.5px;font-weight:800;border:1px solid #243B48;background:#172B36;color:#C6D8E0}'
  +'#hkbar .hksp b.on{border-color:'+G+';background:rgba(62,142,110,.2);color:#BEE8D6}'
  +'body.hkrep #hkbar{background:var(--hkrbg);border-top-color:rgba(var(--hkr),.45)}'
  +'body.hkrep #hkbar .hkpg i{background:rgba(var(--hkr),1)}'
  +'body.hkrep #hkbar .hksp b.on{border-color:rgba(var(--hkr),1);background:rgba(var(--hkr),.22);color:var(--hkrtitle)}'
  +'body.hkrep #mpw .tw.on{background:rgba(var(--hkr),.5)!important;color:var(--hkrtx)!important;box-shadow:0 0 0 1px rgba(var(--hkr),.6)!important}'
  +'#hksheet{position:fixed;left:10px;right:10px;bottom:132px;z-index:66;background:var(--hkrbg);border:1px solid rgba(var(--hkr),.45);border-radius:20px;padding:12px;direction:rtl;box-shadow:0 -8px 22px rgba(0,0,0,.32)}'
  +'#hksheet .hkhd{font-size:14px;font-weight:800;color:var(--hkrtitle);margin-bottom:9px}'
  +'#hksheet .hkrw{display:flex;gap:8px;margin-bottom:9px}'
  +'#hksheet label{flex:1 1 0;display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--hkrtitle);opacity:.82}'
  +'#hksheet select{font-family:inherit;font-size:14px;color:var(--hkrtitle);background:rgba(0,0,0,.22);border:1px solid rgba(var(--hkr),.4);border-radius:12px;padding:8px 10px}'
  +'#hksheet .hkcs{display:flex;gap:6px;margin-bottom:11px}'
  +'#hksheet .hkcs b{flex:1 1 0;text-align:center;padding:7px 0;border-radius:12px;font-size:13px;font-weight:800;border:1px solid rgba(var(--hkr),.4);background:rgba(0,0,0,.22);color:var(--hkrtitle)}'
  +'#hksheet .hkcs b.on{border-color:rgba(var(--hkr),1);background:rgba(var(--hkr),.24);color:var(--hkrtitle)}'
  +'#hksheet .hkgo{width:100%;border:0;font-family:inherit;font-weight:800;font-size:14.5px;padding:11px;border-radius:14px;background:rgba(var(--hkr),1);color:var(--hkrbtn);box-shadow:0 2px 7px rgba(0,0,0,.2)}'
  +'#hksheet .hkgo.on{background:#1F5F5B;color:#fff}'
  +'body.hkbar-on #hktoast{bottom:158px!important}'
  +'#mpw .tw{scroll-margin-top:64px}'
  +'#hksheet .hkx{position:absolute;top:8px;left:10px;border:0;background:transparent;color:var(--hkrtitle);opacity:.8;font-size:17px;font-family:inherit}';
  document.head.appendChild(s);
 }

 /* ---------- الشريط السفلي ---------- */
 function paint(){
  if(!elBar)return;
  var s=curS(),i=(window.hkState&&hkState().lastAyah);
  /* 1.4.70: الاسم والعدّاد من السورة المعروضة نفسها، والآية محصورة في عدد آياتها */
  var live=(window.HK&&HK.listening&&HK.sn!=null)?+HK.sn:null;
  var sn=(live!=null)?live:((s&&s.n!=null)?+s.n:((window.HK&&HK.sn!=null)?+HK.sn:null));
  var meta=(SURAHS||[]).filter(function(x){return x.n==sn})[0];
  var n=(meta&&meta.count)?+meta.count:((s&&s.ayat)?s.ayat.length:0);
  if(n&&i!=null&&(i<0||i>n-1))i=(i<0?0:n-1);
  var on=window.HK&&HK.listening;
  var busy=on||rep.on;
  var b=elBar.querySelector('.hkbtn');
  b.className='hkbtn'+(busy?' on':'');
  b.style.background=busy?'#1F5F5B':'#3E8E6E';
  b.innerHTML=busy?'<span style="font-size:11px">■</span> إيقاف':'<span style="font-size:13px">▶</span> استماع';
  elBar.querySelector('.hkt b').textContent='سورة '+nameOf(sn);
  elBar.querySelector('.hkt span').textContent='الآية '+n2ar((i==null?0:i)+1)+' من '+n2ar(n)+(on?' · مستمر ← الناس':'');
  var pc=n?Math.round((((i==null?0:i)+(on?1:0))/n)*100):0;
  elBar.querySelector('.hkpg i').style.width=Math.max(0,Math.min(100,pc))+'%';
  var rn=rateNow();
  elBar.querySelectorAll('.hksp b').forEach(function(x){x.classList.toggle('on',+(x.dataset.r||0)===rn)});
 }
 function bar(){
  css();
  if(elBar)return;
  elBar=document.createElement('div');elBar.id='hkbar';
  elBar.innerHTML='<div class="hkr1"><button class="hkbtn">▶ استماع</button>'
   +'<div class="hkt"><b>سورة</b><span>—</span></div></div>'
   +'<div class="hkpg"><i></i></div>'
   +'<div class="hksp">'+(RATES||[1,1.25,1.5,2]).map(function(r){return '<b data-r="'+r+'">×'+r+'</b>'}).join('')+'</div>';
  document.body.appendChild(elBar);document.body.classList.add('hkbar-on');
  try{
   if(!window.hkToastPatch){
    window.hkToastPatch=1;
    var ot=window.toast;
    window.toast=function(){
     try{ot&&ot.apply(null,arguments)}catch(e){}
     try{placeToast()}catch(e){}
    };
   }
  }catch(e){}
  elBar.querySelector('.hkbtn').onclick=function(){HK.toggle()};
  elBar.querySelectorAll('.hksp b').forEach(function(x){x.onclick=function(){try{setRate(+x.dataset.r)}catch(e){};paint()}});
  paint();
 }
 function killBar(){if(elBar){elBar.remove();elBar=null};document.body.classList.remove('hkbar-on')}

 /* ---------- شريط التكرار ---------- */
 function sheet(){
  css();
  if(elSheet)return elSheet;
  elSheet=document.createElement('div');elSheet.id='hksheet';
  document.body.appendChild(elSheet);
  document.body.classList.add('hkrep');
  return elSheet;
 }
 function fillSheet(){
  if(!elSheet)return;
  var s=curS();if(!s||!s.ayat)return;
  var L=s.ayat.length-1;
  rep.from=Math.max(0,Math.min(L,rep.from));
  rep.to=Math.max(rep.from,Math.min(L,rep.to));
  var o=function(v){var h='';for(var k=0;k<=L;k++)h+='<option value="'+k+'"'+(k===v?' selected':'')+'>'+n2ar(k+1)+'</option>';return h};
  elSheet.innerHTML='<button class="hkx" aria-label="قفل">✕</button><div class="hkhd" style="color:var(--hkrtitle);font-size:14px;font-weight:800;margin-bottom:9px">التكرار</div>'
   +(window.hkHint?window.hkHint('repeat').replace('color:#7C8B86','color:var(--hkrtitle);opacity:.8').replace('font-size:11.5px','font-size:10.5px').replace('margin:8px 12px 2px','margin:4px 0 8px'):'')
   +'<div class="hkrw"><label>من الآية<select id="hkrf">'+o(rep.from)+'</select></label>'
   +'<label>إلى الآية<select id="hkrt">'+o(rep.to)+'</select></label></div>'
   +'<div style="font-size:11.5px;color:var(--hkrtitle);opacity:.78;margin-bottom:6px">التكرارات</div>'
   +'<div class="hkcs">'+[1,2,3,5,10].map(function(c){return '<b data-c="'+c+'"'+(c===rep.count?' class="on"':'')+'>'+n2ar(c)+'</b>'}).join('')+'</div>'
   +'<button class="hkgo'+(rep.on?' on':'')+'">'+(rep.on?'■ إيقاف الترديد':'▶ ابدأ الترديد')+'</button>';
  elSheet.querySelector('.hkx').onclick=function(){HK.closeRepeat()};
  elSheet.querySelector('#hkrf').onchange=function(e){rep.from=+e.target.value;if(rep.to<rep.from)rep.to=rep.from;fillSheet()};
  elSheet.querySelector('#hkrt').onchange=function(e){rep.to=+e.target.value;if(rep.to<rep.from)rep.from=rep.to;fillSheet()};
  elSheet.querySelectorAll('.hkcs b').forEach(function(x){x.onclick=function(){rep.count=+x.dataset.c;fillSheet()}});
  elSheet.querySelector('.hkgo').onclick=function(e){try{e&&e.stopPropagation&&e.stopPropagation()}catch(_){};if(rep.on)HK.stopRepeat();else HK.startRepeat()};
 }


 function placeToast(){
  try{
   var t=document.getElementById('hktoast');if(!t)return;
   var barH=elBar?elBar.getBoundingClientRect().height:0;
   var sheetH=elSheet?elSheet.getBoundingClientRect().height+16:0;
   t.style.bottom=(barH+sheetH+16)+'px';
  }catch(e){}
 }
 function keepVisible(i){
  try{
   if(!rep.on)return;
   var el=document.querySelector('#mpw .tw[data-i="'+(i==null?0:i)+'"]');if(!el)return;
   var barH=elBar?elBar.getBoundingClientRect().height:0;
   var sheetH=elSheet?elSheet.getBoundingClientRect().height+14:0;
   var top=76, bottom=window.innerHeight-barH-sheetH-12;
   var r=el.getBoundingClientRect();
   if(r.top>=top&&r.bottom<=bottom)return;
   var p=el.parentNode,cont=null;
   while(p&&p!==document.body){var st=getComputedStyle(p);if(/(auto|scroll)/.test(st.overflowY)&&p.scrollHeight>p.clientHeight+4){cont=p;break}p=p.parentNode}
   if(!cont)cont=document.scrollingElement||document.documentElement;
   var delta=(r.top<top)?(r.top-top-8):(r.bottom-bottom+8);
   var before=cont.scrollTop;
   cont.scrollTop+=delta;
   try{window.hkScrollMark&&window.hkScrollMark('repeat',before,cont.scrollTop,i)}catch(e){}
  }catch(e){}
 }

 /* ---------- الاستماع ---------- */
 function waitCur(n,ms){
  return new Promise(function(res){
   var t0=Date.now();
   (function poll(){
    var s=curS();
    if(s&&+s.n===+n)return res(true);
    if(Date.now()-t0>ms)return res(false);
    setTimeout(poll,120);
   })();
  });
 }
 async function loop(){
  var my=++tok;
  HK.listening=true;rep.on=false;fillSheet();paint();
  try{window.__hkPush&&window.__hkPush('listen-start','')}catch(e){}
  while(HK.listening&&my===tok){
   var s=curS();if(!s||!s.ayat)break;
   var from=(HK.i==null?0:HK.i);
   for(var i=from;i<s.ayat.length;i++){
    if(!HK.listening||my!==tok)return;
    HK.i=i;HK.sn=+s.n;try{st.lastAyah=i;st.listening=true;st.playSn=+s.n}catch(e){}
    try{mark(i)}catch(e){};paint();
    await playAyah(s.n,i,s.ayat[i].split(' ').length,function(){try{mark(i)}catch(e){}},(i===from?(HK.resumeT||0):0));
    try{HK.resumeT=0}catch(e){}
    if(!HK.listening||my!==tok)return;
   }
   var nx=nextSurah(s.n);
   if(nx==null){HK.listening=false;HK.i=null;try{window.__hkUserStop=1;window.stopAll&&stopAll()}catch(e){};paint();try{window.toast&&toast('خلص الجزء — أحسنت')}catch(e){};return}
   try{st.playSn=nx;st.lastAyah=0}catch(e){}
   HK.sn=nx;HK.i=0;
   HK.i=0;
   location.replace('#/s/'+nx);
   var ok=await waitCur(nx,6000);
   if(!ok){HK.listening=false;paint();return}
   try{window.__hkPush&&window.__hkPush('next-surah','→'+nx)}catch(e){}
  }
 }

 /* ---------- الترديد ---------- */
 async function repeatLoop(){
  var my=++tok;
  rep.on=true;HK.listening=false;fillSheet();paint();
  var s=curS();
  if(!s||!s.ayat){rep.on=false;logEv('repeat-abort','no-surah sn='+(HK.sn==null?'-':HK.sn));try{window.toast&&toast('افتح السورة الأول')}catch(e){};return}
  var f=rep.from,t=rep.to,c=Math.max(1,rep.count);
  var total=(t-f+1)*c, done=0;
  logEv('repeat-start','من '+(f+1)+' إلى '+(t+1)+' ×'+c+' = '+total+' تشغيل');
  for(var i=f;i<=t;i++){
   for(var r=1;r<=c;r++){
    if(!rep.on||my!==tok){logEv('repeat-stop','بعد '+done+'/'+total+(rep.on?' · استبدلها تشغيل جديد':' · المستخدم وقّف'));return}
    done++;
    logEv('repeat-cycle',done+'/'+total+' · آية '+(i+1)+' · تكرار '+r+'/'+c);
    try{st.lastAyah=i;st.playSn=+s.n}catch(e){}
    try{mark(i)}catch(e){};paint();keepVisible(i);
    await playAyah(s.n,i,s.ayat[i].split(' ').length,function(){try{mark(i)}catch(e){}});
   }
  }
  rep.on=false;fillSheet();
  logEv('repeat-end','خلص '+done+'/'+total);
  try{reward(f,t,c)}catch(e){logEv('reward-err',''+e)}
 }


 /* ---------- حلقة المكافأة: نجوم + رصيد لعب ---------- */
 function reward(f,t,c){
  try{
   var s=curS();if(!s)return;
   var idx=[];for(var i=f;i<=t;i++)idx.push(i);
   var p=S.get('prog',{})||{},o=p[s.n]||{stars:0,ayat:[]};
   o.stars=Math.min(3,(o.stars||0)+1);
   o.ayat=[].concat(o.ayat||[]).concat(idx);
   o.ayat=o.ayat.filter(function(v,k,arr){return arr.indexOf(v)===k}).sort(function(a,b){return a-b});
   p[s.n]=o;S.set('prog',p);S.set('gs',s.n);
   var d=S.get('days',[])||[];var td=new Date().toISOString().slice(0,10);
   if(d.indexOf(td)<0)S.set('days',d.concat([td]));
   var gain=(typeof earn==='function')?earn(20*idx.length):0;
   var ns=Math.min(idx.length,3);
   try{if(typeof addStars==='function')addStars(ns)}catch(e){}
   st.last={n:idx.length,rep:c,gain:gain,stars:ns,sn:+s.n,from:f,to:t,bal:S.get('bal',0)||0};
   logEv('reward','آيات '+idx.length+' · نجوم '+ns+' · وقت '+gain+'ث · رصيد '+(S.get('bal',0)||0)+'ث');
   location.hash='#/praise';
  }catch(e){logEv('reward-err',''+e)}
 }

 /* ---------- اللمس المطوّل ---------- */
 function bindLongPress(){
  document.addEventListener('pointerdown',function(e){
   var t=e.target&&e.target.closest?e.target.closest('#mpw .tw'):null;
   if(!t)return;
   var i=+t.dataset.i;
   lpDone=false;
   clearTimeout(lpTimer);
   lpTimer=setTimeout(function(){lpDone=true;HK.openRepeat(i)},480);
  },true);
  ['pointerup','pointercancel','pointermove','scroll'].forEach(function(ev){
   document.addEventListener(ev,function(){clearTimeout(lpTimer)},true);
  });
  document.addEventListener('click',function(e){
   if(lpDone){lpDone=false;e.stopPropagation();e.preventDefault();return}
  },true);
 }

 /* ---------- الواجهة ---------- */
 window.HK={
  listening:false,i:null,sn:null,
  toggle:function(){
   if(HK.rep&&HK.rep.on){HK.stopRepeat();return}
   if(HK.listening){HK.stop()}
   else{var _rp=null;try{var _c=curS();if(_c&&window.hkPosGet)_rp=hkPosGet(_c.n)}catch(e){};HK.i=(_rp&&_rp.i>0)?+_rp.i:0;HK.resumeT=(_rp?Math.max(0,+(_rp.t||0)):0);loop()}
  },
  stop:function(){
   tok++;HK.listening=false;rep.on=false;
   try{window.__hkUserStop=1}catch(e){}
   try{window.stopAll&&stopAll()}catch(e){}
   paint();if(elSheet)fillSheet();
  },
  openRepeat:function(i){
   if(!curS())return;
   try{if(HK.listening){tok++;HK.listening=false;try{window.stopAll&&stopAll()}catch(e){}}}catch(e){}
   var cs=curS();if(!cs||!cs.ayat)return;
  rep.from=(i==null?0:i);rep.to=Math.min((cs.ayat.length-1),rep.from+3);rep.on=false;
   var sh=sheet();fillSheet();paint();placeToast();
   try{keepVisible(i)}catch(e){}
   try{window.__hkPush&&window.__hkPush('repeat-open','آية '+(rep.from+1)+'→'+(rep.to+1))}catch(e){}
  },
  closeRepeat:function(){
   if(elSheet){elSheet.remove();elSheet=null}
   document.body.classList.remove('hkrep');
   HK.stopRepeat();paint();
  },
  startRepeat:function(){
   try{window.__hkRepGuard=Date.now()}catch(e){}
   try{
    if(elSheet){
     var sh=elSheet;elSheet=null;
     sh.style.transition='transform .26s ease,opacity .26s';
     sh.style.transform='translateY(150%)';sh.style.opacity='0';
     setTimeout(function(){try{sh.remove()}catch(e){}},320);
    }
   }catch(e){}
   placeToast();
   repeatLoop();
  },
  stopRepeat:function(){tok++;rep.on=false;try{window.__hkUserStop=1}catch(e){};logEv('repeat-stop','المستخدم ضغط إيقاف');try{window.stopAll&&stopAll()}catch(e){};if(elSheet)fillSheet();paint()},
  palette:function(rgb,bg,title,btn,tx){
   try{
    var b=document.body;
    if(rgb!=null)b.style.setProperty('--hkr',rgb);
    if(bg)b.style.setProperty('--hkrbg',bg);
    if(title)b.style.setProperty('--hkrtitle',title);
    if(btn)b.style.setProperty('--hkrbtn',btn);
    if(tx)b.style.setProperty('--hkrtx',tx);
   }catch(e){}
  },
  nextSurah:nextSurah,
  reward:function(f,t,c){reward(f,t,c)},
  playing:function(){try{return window.HKP&&window.HKP.playing()}catch(e){return false}},
  rep:rep
 };

 /* ---------- ربط الشاشة ---------- */
 function hookSurah(){
  try{
   var o=R.surah;
   R.surah=async function(){
    var r=await o.apply(window.R,arguments);
    try{
     var mb=document.querySelector('#app .mbar');if(mb)mb.style.display='none';
     var nr=document.querySelector('#app .noterow');if(nr)nr.style.display='none';
    }catch(e){}
    bar();paint();
    return r;
   };
  }catch(e){}
 }
 hookSurah();

 try{
  window.addEventListener('hashchange',function(){
   var h=location.hash||'#/';
   if(h.indexOf('#/s/')!==0){killBar();if(elSheet){elSheet.remove();elSheet=null};document.body.classList.remove('hkrep');rep.on=false}
   else{paint()}
  });
 }catch(e){}
 bindLongPress();

 /* الدوسة على آية تلغي أي استماع أو ترديد شغال قبل ما تشغّل */
 try{
  var po=window.playOne;
  if(typeof po==='function')window.playOne=function(){
   try{if(window.__hkRepGuard&&Date.now()-window.__hkRepGuard<800){logEv('tap-ignored','بعد بدء الترديد بـ'+(Date.now()-window.__hkRepGuard)+'ms');return}}catch(e){}
   try{if(HK.listening||rep.on){tok++;HK.listening=false;rep.on=false;try{window.stopAll&&stopAll()}catch(e){};paint();if(elSheet)fillSheet()}}catch(e){}
   return po.apply(this,arguments);
  };
 }catch(e){}

 /* شاشة التعلّم اتشالت كمسار: أي #/learn/N يروح لشاشة السورة */
 try{
  R.learn=function(n){location.replace('#/s/'+n)};
 }catch(e){}
 try{setInterval(function(){if(HK.listening||rep.on)paint()},900)}catch(e){}

 /* شاشة التعلّم اتشالت خالص: مفيش وضع تعلّم ولا مسار بيرسمها */
 try{
  st.hmode='read';
  try{S.set('hmode','read')}catch(e){}
  window.setHMode=function(){try{st.hmode='read';S.set('hmode','read')}catch(e){};try{R.home()}catch(e){}};
 }catch(e){}
})();
