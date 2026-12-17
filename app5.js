/* تنزيل الصوت: بيسأل الأول، وبعد كده بينزّل بشريط تقدم، وبيتمسح من الإعدادات */
(function(){
 var N=window.HikmaNative||null;
 var K_OK='hkAudOk', K_ASK='hkAudAsk', WAIT=259200000; /* ٣ أيام */
 var box=null,txt=null,bar=null,btn=null;
 function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
 function lset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
 function ready(){try{return !!(N&&N.isReady())}catch(e){return false}}
 function total(){try{return (N&&N.total())||564}catch(e){return 564}}
 function have(){try{return (N&&N.have())||0}catch(e){return 0}}
 function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
 function mk(){
  if(box)return box;
  box=document.createElement('div'); box.id='hkdl'; box.className='hkdl'; box.style.display='none';
  box.innerHTML='<div class="hkdlr"><span id="dltx">بننزّل الصوت…</span><button id="dlbtn" class="hkdlb" style="display:none">جرّب تاني</button></div><div class="hkdlp"><i id="dlpi"></i></div>';
  document.body.appendChild(box);
  txt=box.querySelector('#dltx'); bar=box.querySelector('#dlpi'); btn=box.querySelector('#dlbtn');
  btn.onclick=function(){btn.style.display='none';txt.textContent='بننزّل الصوت…';bar.style.width='0%';try{N.start()}catch(e){}};
  return box;
 }
 function show(on){ if(box)box.style.display=on?'block':'none'; }
 function refreshSet(){ try{ if(window.R&&R.set&&/set/.test(location.hash||''))R.set() }catch(e){} }

 window.hkDl=function(pct,done,tt,state){
 try{window.hkDlRow&&window.hkDlRow(pct,done,tt,state)}catch(e){}
  if(state==='ok'){ show(false); try{window.AUD_BASE=N.audioBase()}catch(e){} lset(K_OK,'1'); refreshSet(); return; }
  mk();
  if(state==='off'){txt.textContent='مفيش نت لتنزيل الصوت';btn.style.display='inline-block';show(true);return}
  if(state==='err'){txt.textContent='التنزيل وقف ('+ar(done)+'/'+ar(tt)+')';btn.style.display='inline-block';show(true);return}
  txt.textContent='بننزّل الصوت '+ar(done)+' / '+ar(tt)+' · '+ar(pct)+'%';
  bar.style.width=pct+'%'; show(true);
 };

 function dlg(){
  if(document.getElementById('hkaud'))return;
  var d=document.createElement('div'); d.id='hkaud'; d.className='hkaud';
  d.innerHTML='<div class="hkaudc"><div class="hkaudi">♪</div><b>تحب تنزّل الصوت دلوقتي؟</b>'+
   '<p>تقدر تنزّل سورة سورة من شاشة السورة، أو الجزء كله ٦٢ ميجا مرة واحدة. ولو مش عايز تنزّل دلوقتي، الصوت بيشتغل من النت عادي.</p>'+
   '<div class="hkaudb"><button class="hkaudy" id="hkaudy">نزّل</button><button class="hkaudn" id="hkaudn">مش دلوقتي</button></div></div>';
  document.body.appendChild(d);
  document.getElementById('hkaudy').onclick=function(){
   try{d.parentNode.removeChild(d)}catch(e){}
   lset(K_OK,'1'); mk(); txt.textContent='بنبدأ التنزيل…'; show(true); try{N.start()}catch(e){}
  };
  document.getElementById('hkaudn').onclick=function(){
   try{d.parentNode.removeChild(d)}catch(e){}
   lset(K_ASK,String(Date.now()));
  };
 }
 window.hkAudAsk=dlg;
 window.hkAudDl=function(){ lset(K_OK,'1'); mk(); txt.textContent='بنبدأ التنزيل…'; show(true); try{N.start()}catch(e){} };
 window.hkAudClear=function(){
  try{ if(!N.clear())return }catch(e){ return }
  try{ window.AUD_BASE=N.audioBase() }catch(e){ window.AUD_BASE='' }; lset(K_ASK,String(Date.now())); try{localStorage.removeItem(K_OK)}catch(e){}
  show(false); refreshSet();
 };
 window.hkAudStatus=function(){
  if(!N) return 'التنزيل متاح في تطبيق الموبايل';
  if(ready()) return 'متنزّل · ٦٤ ميجا · يشتغل من غير نت';
  var h=have();
  return h>0 ? ('مش مكتمل · '+ar(h)+' من '+ar(total())+' ملف') : 'مش متنزّل · ٦٤ ميجا';
 };
 try{
  if(!N) return;
  try{ window.AUD_BASE=N.audioBase() }catch(e){ window.AUD_BASE='' }
  if(ready()) return;
  var asked=+(ls(K_ASK)||0), ok=ls(K_OK)==='1';
  if(!ok && (!asked || (Date.now()-asked)>WAIT)) setTimeout(dlg,2600);
  /* أول محاولة تشغيل: نسأله لو لسه ما سألناهوش قريب */
  try{
   var op=HTMLMediaElement.prototype.play;
   HTMLMediaElement.prototype.play=function(){
    try{ if(!ready() && ls(K_OK)!=='1' && (Date.now()- +(ls(K_ASK)||0))>WAIT) dlg(); }catch(e){}
    return op.apply(this,arguments);
   };
  }catch(e){}
 }catch(e){}
})();
