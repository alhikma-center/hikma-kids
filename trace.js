/* ===== وضع التتبع الكامل — v1 (تصميم الشيخ ٢٢/١٢) =====
   يسجّل: عمليات الصوت + المؤقتات + أحداث النظام، ويطلع خلاصة آلية:
   إيه اللي بدأ التشغيل، إيه اللي وقّفه، وهل المستخدم طلبه ولا لأ.
   آخر ٢٠٠٠ حدث صوت/نظام + ٢٠٠٠ مؤقت. التقرير نص صغير، والملف الكامل من زر التصدير. */
(function(){
 if(window.HKTR)return;
 var MAX=2000, TMAX=2000;
 var ev=[], tev=[], seq=0, tseq=0, t0=performance.now(), opn=0, cur=null, on=true;
 var sid='S'+Date.now().toString(36).slice(-5);
 try{var v=localStorage.getItem('hktrace');if(v==='0')on=false}catch(e){}

 function T(){return Math.round(performance.now()-t0)}
 function now(){var d=new Date();return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')+':'+String(d.getSeconds()).padStart(2,'0')+'.'+String(d.getMilliseconds()).padStart(3,'0')}
 function push(o){if(!on)return null;o.t=T();o.n=++seq;ev.push(o);if(ev.length>MAX)ev.shift();return o}
 function tpush(o){if(!on)return null;o.t=T();o.n=++tseq;tev.push(o);if(tev.length>TMAX)tev.shift();return o}

 /* إطارات الستاك: نشيل إطارات الملف ده نفسه ونختار أول إطار من كود التطبيق */
 var SELFF=/^(frames|appFrame|cause|st8|app8|push|tpush|T|now|w|hkCauseMark|summarize|dur|fmtSt)$/;
 function frames(n){
  var s='';try{s=(new Error()).stack||''}catch(e){}
  return s.split('\n').slice(1).map(function(x){
   x=x.trim().replace(/^at\s+/,'');
   var name='',loc='';
   var p=x.indexOf(' (');
   if(p>0){name=x.substring(0,p).replace(/^new /,'');loc=x.substring(p+2).replace(/\)$/,'')}
   else if(/^[\w$.<>]+$/.test(x)){name=x}
   else {loc=x}
   if(loc.indexOf('trace.js')>=0)return '';
   if(!name&&SELFF.test(loc))return '';
   if(!name&&/^[\w$.]+$/.test(loc)&&SELFF.test(loc))return '';
   loc=loc.replace(/^.*\//,'');
   var m=loc.match(/^([^:?]+)(?:\?[^:]*)?:(\d+)/);
   var short=m?(m[1]+':'+m[2]):'';
   if(name&&name.indexOf('<anonymous>')>=0)name='';
   return name?(short?(name+'@'+short):name):short;
  }).filter(Boolean);
 }
 function appFrame(f){
  f=f||[];
  for(var i=0;i<f.length;i++){if(/^(app\d\.js|index\.html|i18n\.js|qpages\.js|search\.js)/.test(f[i])&&/\d+$/.test(f[i]))return f[i]}
  return f[0]||'';
 }

 /* ---- تصنيف المتسبب ---- */
 var mark={c:'',at:-1e9};
 window.hkCauseMark=function(c){mark={c:c,at:T()}};
 try{['pointerdown','click','touchstart','keydown'].forEach(function(e){document.addEventListener(e,function(){window.hkCauseMark('user')},{capture:true,passive:true})})}catch(e){}
 function cause(f){
  var s=(f||[]).join(' ');
  if(mark.c&&T()-mark.at<700)return mark.c;
  if(/hkInterruptPause|hkInterruptResume|visibilitychange|pageshow|pagehide|freeze|resume|hkNative|mediaSession|hkBg/i.test(s))return 'system';
  if(/^tfire|^tset/.test(s))return 'timer';
  if(/onclick|addEventListener|pointer|click|touch|listener/i.test(s))return 'user';
  return 'internal';
 }
 var CAUSE_AR={user:'المستخدم',timer:'مؤقت',system:'النظام',internal:'داخلي',end:'نهاية آية'};

 /* ---- حالة الصوت والحالة العامة ---- */
 function st8(a){
  try{return {src:String(a.currentSrc||a.src||'').slice(-16),ct:Math.round((a.currentTime||0)*100)/100,p:!!a.paused,rs:a.readyState,ns:a.networkState,v:Math.round((a.volume||0)*100)/100,m:!!a.muted}}
  catch(e){return {err:1}}
 }
 function app8(){
  var h='';try{h=location.hash||'#/'}catch(e){}
  var o={h:h};
  try{var st=window.hkState?window.hkState():null;if(st){o.i=(st.lastAyah!=null?st.lastAyah:null);o.ls=!!st.listening;o.sn=(st.playSn!=null?st.playSn:null)}}catch(e){}
  try{o.rp=window.st&&window.st.lreps;o.gp=window.st&&window.st.lgap}catch(e){}
  try{if(window.learnState){var L=window.learnState();o.ln=L&&L.on?'on':'off';o.li=L?L.i:null;o.lrep=L?L.rep:null}}catch(e){}
  return o;
 }

 /* ---- عمليات الصوت ---- */
 try{
  var P=HTMLMediaElement.prototype;
  var oPlay=P.play,oPause=P.pause,oLoad=P.load;
  P.play=function(){
   var f=frames(12),c=cause(f),b=st8(this),ap=app8(),self=this;
   opn++;cur={op:opn,at:T(),cause:c,stack:f};
   push({k:'play',op:opn,cause:c,st:b,ap:ap,f:f});
   var r=oPlay.apply(this,arguments);
   Promise.resolve().then(function(){var e=ev[ev.length-1];if(e&&e.k==='play')e.after=st8(self)});
   return r;
  };
  P.pause=function(){
   var f=frames(12),native=!!window.__hkNativePause,c=native?'system':cause(f),b=st8(this),self=this;
   var ended=false;try{ended=!!this.ended||(isFinite(this.duration)&&this.duration>0&&this.currentTime>=this.duration-0.35)}catch(_){}
   window.__hkNativePause=0;
   push({k:'pause',op:cur?cur.op:0,cause:c,native:native,st:b,ap:app8(),f:f,end:ended});
   var r=oPause.apply(this,arguments);
   Promise.resolve().then(function(){var e=ev[ev.length-1];if(e&&e.k==='pause')e.after=st8(self)});
   return r;
  };
  P.load=function(){var f=frames(10);push({k:'load',cause:cause(f),f:f});return oLoad.apply(this,arguments)};
  var sd=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
  if(sd&&sd.set){
   Object.defineProperty(HTMLMediaElement.prototype,'src',{configurable:true,get:function(){return sd.get.call(this)},set:function(v){
    var f=frames(10);
    push({k:'src',to:String(v).slice(-16),from:String(sd.get.call(this)||'').slice(-16),cause:cause(f),f:f});
    return sd.set.call(this,v);
   }});
  }
  var ct=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'currentTime');
  if(ct&&ct.set){
   Object.defineProperty(HTMLMediaElement.prototype,'currentTime',{configurable:true,get:function(){return ct.get.call(this)},set:function(v){
    var b=ct.get.call(this),f=frames(10);
    push({k:'seek',from:Math.round(b*100)/100,to:Math.round(v*100)/100,cause:cause(f),f:f});
    return ct.set.call(this,v);
   }});
  }
  ['ended','error','waiting','stalled','emptied'].forEach(function(e){
   try{document.addEventListener(e,function(x){var t=x.target;if(!t||t.tagName!=='AUDIO')return;push({k:e,ct:Math.round((t.currentTime||0)*10)/10,cause:'system'})},true)}catch(_){}
  });
 }catch(e){}

 /* ---- المؤقتات ---- */
 try{
  var oST=window.setTimeout,oSI=window.setInterval,oCT=window.clearTimeout,oCI=window.clearInterval;
  var TN={};
  window.setTimeout=function(fn,ms){
   if(typeof fn!=='function')return oST.apply(window,arguments);
   var f=frames(10),c=cause(f),id=0;
   var w=function(){tpush({k:'tfire',id:id,ms:+ms||0,cause:c,f:f.slice(0,3)});try{delete TN[id]}catch(e){};return fn.apply(this,arguments)};
   id=oST.call(window,w,ms);TN[id]={id:id,ms:+ms||0,cause:c,f:f,t:T()};
   tpush({k:'tset',id:id,ms:+ms||0,cause:c,f:f});
   return id;
  };
  window.setInterval=function(fn,ms){
   if(typeof fn!=='function')return oSI.apply(window,arguments);
   var f=frames(10),c=cause(f),id=0;
   var w=function(){tpush({k:'tfire',id:id,ms:+ms||0,cause:c,f:f.slice(0,3)});return fn.apply(this,arguments)};
   id=oSI.call(window,w,ms);TN[id]={id:id,ms:+ms||0,cause:c,f:f,t:T(),rep:1};
   tpush({k:'tset',id:id,ms:+ms||0,cause:c,f:f,rep:1});
   return id;
  };
  window.clearTimeout=function(id){if(TN[id]&&!TN[id].rep)tpush({k:'tclr',id:id,ms:TN[id].ms,cause:cause(),f:TN[id].f.slice(0,3)});return oCT.apply(window,arguments)};
  window.clearInterval=function(id){if(TN[id])tpush({k:'tclr',id:id,ms:TN[id].ms,cause:cause(),f:TN[id].f.slice(0,3)});return oCI.apply(window,arguments)};
  window.hkTimers=function(){return Object.keys(TN).map(function(k){var x=TN[k];return {id:x.id,ms:x.ms,cause:x.cause,f:appFrame(x.f),age:T()-x.t}})};
 }catch(e){}

 /* ---- دوال التطبيق (استدعاءات داخلية) ---- */
 ['stopAll','pauseRun','hkLearnPause','haltListen','learnToggle','listenAll','autoListen','playOne','learnRepeat','learnResume','goBack','start','idxPlay','playFile'].forEach(function(n){
  try{
   var o=window[n];if(typeof o!=='function')return;
   window[n]=function(){var f=frames(12);push({k:'call',fn:n,cause:cause(f),f:f});return o.apply(this,arguments)};
  }catch(e){}
 });

 /* ---- التمرير ---- */
 window.hkScrollMark=function(reason,before,after,i){
  try{push({k:'scroll',r:String(reason||''),a:Math.round(before||0),b:Math.round(after||0),i:(i==null?null:i)})}catch(e){}
 };
 try{
  var _lst=0;
  document.addEventListener('scroll',function(e){
   try{
    var t=e.target;var top=(t===document||t===document.documentElement||t===document.body)?(window.scrollY||document.documentElement.scrollTop):t.scrollTop;
    var now=Date.now();if(now-_lst<280)return;_lst=now;
    push({k:'scroll',r:'event',a:null,b:Math.round(top||0)});
   }catch(_){}
  },true);
 }catch(e){}

 /* ---- أحداث النظام ---- */
 try{
  document.addEventListener('visibilitychange',function(){push({k:'sys',e:'visibility',hidden:document.hidden})});
  window.addEventListener('focus',function(){push({k:'sys',e:'focus'})});
  window.addEventListener('blur',function(){push({k:'sys',e:'blur'})});
  window.addEventListener('pageshow',function(){push({k:'sys',e:'pageshow'})});
  window.addEventListener('pagehide',function(){push({k:'sys',e:'pagehide'})});
  document.addEventListener('freeze',function(){push({k:'sys',e:'freeze'})});
  document.addEventListener('resume',function(){push({k:'sys',e:'resume'})});
  window.addEventListener('hashchange',function(){push({k:'sys',e:'route',h:location.hash||'#/'})});
  if(navigator.mediaSession&&navigator.mediaSession.setActionHandler){
   var sa=navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
   navigator.mediaSession.setActionHandler=function(a,h){push({k:'sys',e:'ms-'+a});return sa(a,h)};
  }
  if(window.HikmaNative&&HikmaNative.focusLog){
   var fl=HikmaNative.focusLog,last='';
   setInterval(function(){try{var s=fl();if(s&&s!==last){last=s;push({k:'sys',e:'audiofocus',d:String(s).slice(0,40)})}}catch(e){}},1500);
  }
 }catch(e){}

 /* ---- الخلاصة الآلية: سطر لكل إيقاف ---- */
 function summarize(){
  var chains=[],open=null,i,e;
  for(i=0;i<ev.length;i++){
   e=ev[i];
   if(e.k==='play'){
    if(open&&!open.stop)open.stop={at:e.t,by:'internal',what:'تشغيل جديد',f:appFrame(e.f)};
    open={op:e.op,at:e.t,by:e.cause,f:appFrame(e.f),ap:e.ap,stop:null};chains.push(open);
   }
   else if((e.k==='pause'||(e.k==='call'&&(e.fn==='stopAll'||e.fn==='hkLearnPause'||e.fn==='pauseRun'||e.fn==='haltListen')))&&open&&!open.stop){
    open.stop={at:e.t,by:(e.k==='pause'&&e.end)?'end':(e.k==='pause'?(e.native?'system':e.cause):e.cause),what:(e.k==='pause'&&e.end)?'نهاية آية':(e.k==='pause'?'pause':e.fn),f:appFrame(e.f),native:!!e.native};
   }
  }
  return chains;
 }
 function dur(ms){return (Math.round(ms/100)/10)+'ث'}
 var AUDRE=/playAyah|listen|learn|next|mark|stop|pause|resume|Interrupt|bgJs|hkB|aud|Play/i;

 window.hkTraceReport=function(maxChains,maxEvents){
  maxChains=maxChains||8;maxEvents=maxEvents==null?25:maxEvents;
  var o=[],ch=summarize(),i,e,start=Math.max(0,ch.length-maxChains),bad=0;
  for(i=0;i<ch.length;i++){var c=ch[i];if(c.stop&&c.stop.by==='internal'&&c.by!=='user')bad++}
  var eoa=0;for(i=0;i<ch.length;i++){if(ch[i].stop&&ch[i].stop.by==='end')eoa++}
  o.push('=== تتبع الحكمة · جلسة '+sid+' · '+now()+' ===');
  o.push('الإصدار: '+(window.__HKV||'—')+' · أحداث: '+ev.length+'/'+MAX+' · مؤقتات: '+tev.length+'/'+TMAX+' · التتبع: '+(on?'شغال':'متوقف'));
  o.push('سلاسل التشغيل: '+ch.length+' · وقفة نهاية آية: '+eoa+' · إيقاف داخلي مش مطلوب: '+bad);
  o.push('');
  o.push('--- خلاصة (سطر لكل تشغيل) ---');
  for(i=start;i<ch.length;i++){
   var x=ch[i],s=x.stop;
   var line='#'+x.op+' @'+dur(x.at)+' بدأ: '+(CAUSE_AR[x.by]||x.by)+(x.f?' ('+x.f+')':'');
   if(s){
    line+=' → وقف @'+dur(s.at)+' بـ'+dur(s.at-x.at)+': '+(CAUSE_AR[s.by]||s.by)+' ('+s.what+(s.f?' من '+s.f:'')+')';
    line+=' · '+(s.by==='end'?'وقفة نهاية آية':((s.by==='user'||x.by==='user')?'المستخدم طلبه':'غير مطلوب'));
    if(x.ap)line+=' · '+x.ap.h+(x.ap.i!=null?(' آية '+(x.ap.i+1)):'');
   }else line+=' → لسه شغال';
   o.push(line);
  }
  var tl=tev.filter(function(x){return x.k!=='tclr'&&AUDRE.test((x.f||[]).join(' '))});
  var g={},ord=[];
  tl.forEach(function(x){
   var loc=appFrame(x.f)||'—',key=x.k+'|'+loc+'|'+x.ms;
   if(!g[key]){g[key]={k:x.k,loc:loc,ms:x.ms,c:0,a:x.t,b:x.t};ord.push(key)}
   var z=g[key];z.c++;z.b=x.t;
  });
  var rows=ord.map(function(k){return g[k]}).sort(function(a,b){return a.b-b.b}).slice(-8);
  o.push('');
  o.push('--- مؤقتات ليها علاقة بالصوت (آخر '+rows.length+' نوع) ---');
  if(!rows.length)o.push('—');
  rows.forEach(function(x){
   o.push((x.k==='tset'?'أنشأ':'اشتغل')+' ×'+x.c+' ('+x.ms+'ms) ←'+x.loc+' · من '+x.a+' لـ'+x.b+'ms');
  });
  o.push('');
  o.push('--- آخر '+maxEvents+' حدث ---');
  var from=Math.max(0,ev.length-maxEvents);
  for(i=from;i<ev.length;i++){
   e=ev[i];var d='';
   if(e.k==='play')d='op#'+e.op+' '+(CAUSE_AR[e.cause]||'')+' ←'+(appFrame(e.f)||'—')+' | '+(e.st?fmtSt(e.st):'')+' | '+(e.ap?e.ap.h:'');
   else if(e.k==='pause')d='op#'+e.op+(e.native?' [نظام]':'')+' '+(CAUSE_AR[e.cause]||'')+' ←'+(appFrame(e.f)||'—')+' | '+(e.st?fmtSt(e.st):'')+' → '+(e.after?fmtSt(e.after):'—');
   else if(e.k==='src')d=(e.from||'∅')+'→'+e.to+' ←'+(appFrame(e.f)||'—');
   else if(e.k==='seek')d=e.from+'→'+e.to+' ←'+(appFrame(e.f)||'—');
   else if(e.k==='call')d=e.fn+' ←'+(appFrame(e.f)||'—')+' ('+(CAUSE_AR[e.cause]||e.cause)+')';
   else if(e.k==='sys')d=e.e+(e.hidden!=null?(' hidden='+e.hidden):'')+(e.h?(' '+e.h):'')+(e.d?(' '+e.d):'');
   else if(e.k==='app')d=e.e+(e.x?(' '+e.x):'');
   else if(e.k==='scroll')d=(e.r||'')+(e.a!=null?(' '+e.a+'→'+e.b):(' →'+e.b))+(e.i!=null?(' · آية '+(e.i+1)):'');
   else d=(e.ct!=null?('ct='+e.ct):'');
   o.push(e.t+'ms '+e.k+' '+d);
  }
  return o.join('\n');
 };
 function fmtSt(s){return s?(s.ct+'s '+(s.p?'متوقف':'شغال')+' rs'+s.rs+' ns'+s.ns+' v'+s.v+(s.m?' muted':'')+' '+(s.src?('…'+String(s.src).slice(-12)):'∅')):'—'}

 window.hkTraceExport=function(){
  var txt='';
  try{
   var head='=== تتبع الحكمة (كامل) ===\nجلسة: '+sid+'\nالوقت: '+new Date().toString()+'\nالإصدار: '+(window.__HKV||'—')+'\nالجهاز: '+(function(){try{return window.HikmaNative&&HikmaNative.deviceInfo?HikmaNative.deviceInfo():navigator.userAgent}catch(e){return navigator.userAgent}})()+'\nأحداث صوت/نظام: '+ev.length+'\nمؤقتات: '+tev.length+'\n\n## الأحداث\n';
   txt=head+ev.map(function(x){return JSON.stringify(x)}).join('\n')+'\n\n## المؤقتات\n'+tev.map(function(x){return JSON.stringify(x)}).join('\n')+'\n\n## الخلاصة\n'+window.hkTraceReport(999,0);
  }catch(e){txt='ERR '+e}
  try{if(window.HikmaNative&&window.HikmaNative.saveTrace){window.HikmaNative.saveTrace(txt);return 'حُفظ على الجهاز'}}catch(e){}
  try{if(window.HikmaNative&&window.HikmaNative.shareText){window.HikmaNative.shareText(txt);return 'اتفتح للمشاركة'}}catch(e){}
  try{
   var b=new Blob([txt],{type:'text/plain;charset=utf-8'});
   var u=URL.createObjectURL(b),a=document.createElement('a');
   a.href=u;a.download='hikma-trace-'+sid+'.txt';document.body.appendChild(a);a.click();a.remove();
   setTimeout(function(){URL.revokeObjectURL(u)},4000);return 'اتنزّل ملف';
  }catch(e){}
  try{navigator.clipboard.writeText(txt);return 'اتنسخ'}catch(e){}
  return 'تعذّر التصدير';
 };

 window.hkTraceOn=function(){return on};
 window.hkTraceCount=function(){return ev.length};
 window.hkTraceToggle=function(){
  on=!on;try{localStorage.setItem('hktrace',on?'1':'0')}catch(e){}
  if(on){t0=performance.now();ev=[];tev=[];seq=0;tseq=0;push({k:'sys',e:'trace-on'})}
  try{if((location.hash||'')==='#/set'&&typeof R!=='undefined'&&R.set)R.set()}catch(e){}
  if(window.toast)try{toast(on?'التتبع شغال':'التتبع متوقف')}catch(e){}
  return on;
 };

 /* سجل التطبيق نفسه (next / sn-fix / route / resume-skip ...) يدخل التتبع */
 try{
  var op=window.__hkPush;
  if(typeof op==='function')window.__hkPush=function(a,b){try{push({k:'app',e:String(a),x:(b==null?'':String(b)).slice(0,60)})}catch(e){};return op.apply(this,arguments)};
 }catch(e){}

 try{var hr=window.hkReport;if(typeof hr==='function')window.hkReport=function(){try{return window.hkTraceReport()+'\n\n'+hr.apply(null,arguments)}catch(e){return hr.apply(null,arguments)}}}catch(e){}

 if(on)push({k:'sys',e:'trace-on'});
})();

/* ---- زر التصدير في الإعدادات ---- */
(function(){
 try{
  window.hkTraceCopy=function(){
   var t='';try{t=window.hkTraceReport(8,25)}catch(e){t='ERR '+e}
   try{
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t);if(window.toast)toast('اتنسخ التقرير')}
    else{var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();if(window.toast)toast('اتنسخ التقرير')}
   }catch(e){if(window.toast)toast('مش متاح')}
   return t;
  };
  function inject(){
   try{
    var w=document.querySelector('#app .setwrap');
    if(!w||document.getElementById('trgrp'))return;
    var box=document.createElement('div');
    var onn=window.hkTraceOn&&hkTraceOn();
    box.innerHTML='<div class="setgrp" id="trgrp">التشخيص</div>'
     +'<div class="setrow"><div class="si"><b>وضع التتبع الكامل</b><small>كل عملية صوت وكل مؤقت وكل حدث نظام — آخر ٢٠٠٠ حدث</small></div>'
     +'<button class="sw '+(onn?'on':'')+'" role="switch" aria-checked="'+(onn?'true':'false')+'" onclick="hkTraceToggle()"></button></div>'
     +'<div class="setrow col"><div class="sr"><div class="si"><b>تصدير التتبع</b><small>'+((window.hkTraceCount&&hkTraceCount())||0)+' حدث محفوظ · ملف كامل</small></div></div>'
     +'<div class="rmc"><button class="on" onclick="var m=hkTraceExport();if(window.toast)toast(m)">تصدير التتبع</button></div></div>'
     +'<div class="setrow col"><div class="sr"><div class="si"><b>نسخ التقرير</b><small>خلاصة قصيرة تتلزق في الشات</small></div></div>'
     +'<div class="rmc"><button class="on" onclick="hkTraceCopy()">نسخ التقرير</button></div></div>';
    var note=w.querySelector('.setnote');
    if(note)w.insertBefore(box,note);else w.appendChild(box);
   }catch(e){}
  }
  window.hkTraceInjectSettings=inject;
  try{window.addEventListener('hashchange',function(){if((location.hash||'')==='#/set')setTimeout(inject,60)})}catch(e){}
  var rs=(typeof R!=='undefined'&&R&&R.set)?R.set:null;
  if(!rs)return;
  R.set=function(){
   var r=rs.apply(R,arguments);
   try{inject()}catch(e){}
   return r;
  };
  if((location.hash||'')==='#/set'){try{if(typeof R!=='undefined'&&R.set)R.set()}catch(e){}}
 }catch(e){}
})();
