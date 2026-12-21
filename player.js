/* ===== طبقة الصوت الواحدة (HKP) — مشغّل واحد لكل التطبيق =====
   كل الشاشات بتطلب منه، وأي طلب جديد يلغي اللي قبله. عنصر صوت واحد بس. */
(function(){
 if(window.HKP)return;
 var el=null, fin=null, tok=0, cur=null, wd=null;

 function get(){
  if(!el){
   el=new Audio();
   try{el.preload='auto';el.setAttribute('playsinline','');el.setAttribute('webkit-playsinline','')}catch(e){}
   try{window.__audAll=window.__audAll||[];if(window.__audAll.indexOf(el)<0)window.__audAll.push(el)}catch(e){}
  }
  return el;
 }
 function clearWd(){try{clearTimeout(wd)}catch(e){};wd=null}

 function finish(){
  clearWd();
  var f=fin;fin=null;
  try{if(window.__audFin===f)window.__audFin=null}catch(e){}
  if(f){try{f()}catch(e){}}
 }

 function stop(){
  tok++;
  var a=get();
  try{if(a&&cur&&isFinite(a.currentTime)&&a.currentTime>0){localStorage.setItem('hk_pos',JSON.stringify({sn:cur.sn,i:cur.i,t:a.currentTime,ts:Date.now()}));if(window.hkPos){window.hkPos.sn=cur.sn;window.hkPos.i=cur.i;window.hkPos.t=a.currentTime}}}catch(e){}
  try{a.pause()}catch(e){}
  finish();
  cur=null;
 }

 function play(sn,i,startAt,onStart){
  var my=++tok;
  var a=get();
  try{window.__audAll=window.__audAll||[];if(window.__audAll.indexOf(a)<0)window.__audAll.push(a)}catch(e){}
  finish();
  clearWd();
  cur={sn:+sn,i:+i};
  try{if(window.hkPos){window.hkPos.sn=+sn;window.hkPos.i=+i;window.hkPos.t=+(startAt||0)}}catch(e){}
  return new Promise(function(res){
   var done=false;
   fin=res;
   function finOnce(){
    if(done)return;done=true;
    clearWd();
    try{a.onended=null;a.onerror=null;a.onloadedmetadata=null;a.onplaying=null;a.ontimeupdate=null}catch(e){}
    if(fin===res)fin=null;
    try{if(window.__audFin===finOnce)window.__audFin=null}catch(e){}
    res();
   }
   window.__audFin=finOnce;
   try{a.pause()}catch(e){}
   try{a.playbackRate=rateNow();a.volume=volNow()}catch(e){}
   a.onloadedmetadata=function(){
    try{if(startAt>0&&isFinite(a.duration)&&startAt<a.duration-0.6)a.currentTime=startAt}catch(e){}
    try{a.playbackRate=rateNow()}catch(e){}
    try{if(window.hkPos)window.hkPos.t=a.currentTime||0}catch(e){}
   };
   a.onplaying=function(){try{onStart&&onStart()}catch(e){};try{if(my===tok&&!done)armWd()}catch(e){}};
   a.onended=finOnce;
   a.onerror=function(){
    if(my!==tok||done)return;
    /* محاولة واحدة من السيرفر، وبعدها نفشل بهدوء */
    try{
     if(!window.__hkTriedRemote&&window.HikmaNative&&window.HikmaNative.remoteBase){
      window.__hkTriedRemote=1;
      a.src=window.HikmaNative.remoteBase()+'a'+sn+'-'+(i+1)+'.mp3?r='+(AUDVS[sn]||2)+'&cb='+Date.now();
      a.play().catch(finOnce);
      return;
     }
    }catch(e){}
    try{window.__hkPush&&window.__hkPush('audio-error','a'+sn+'-'+(i+1))}catch(e){}
    finOnce();
   };
   try{a.src=audSrc(sn,i)}catch(e){finOnce();return}
   function armWd(){clearWd();wd=setTimeout(function(){if(my===tok&&!done){if(a.paused){armWd();return}try{window.__hkPush&&window.__hkPush('audio-timeout','a'+sn+'-'+(i+1))}catch(e){};finOnce()}},9000)}
   try{a.ontimeupdate=function(){if(my===tok&&!done){armWd();try{if(window.hkPos)window.hkPos.t=a.currentTime;var _n=Date.now();if(_n-(window.__hkPosW||0)>2000){window.__hkPosW=_n;try{localStorage.setItem('hk_pos',JSON.stringify({sn:+sn,i:+i,t:a.currentTime||0,ts:_n}))}catch(_){}}}catch(_){}}}}catch(e){}
   armWd();
   a.play().catch(function(){
    setTimeout(function(){if(my===tok&&!done)a.play().catch(finOnce)},220);
   });
  });
 }

 window.HKP={
  play:play,
  stop:stop,
  get element(){return get()},
  get current(){return cur},
  playing:function(){try{var a=get();return !!a&&!a.paused&&a.currentTime>0}catch(e){return false}}
 };

 /* كل استدعاءات playAyah في التطبيق بقت على المشغّل الواحد */
 window.playAyah=function(sn,i,words,onStart,startAt){
  return window.HKP.play(sn,i,startAt||0,onStart);
 };
 window.hkPlayAyahNative=window.playAyah;
})();
