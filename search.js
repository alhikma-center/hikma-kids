/* ===== البحث في المصحف ===== */
(function(){
 const ALL=window.SURAHS||[];
 const AUD=new Set(ALL.filter(s=>!s.noaudio).map(s=>s.n));
 const byN=n=>ALL.find(x=>x.n==+n)||{n:+n,name:''};
 function norm(t){
  t=String(t||'').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'');
  t=t.replace(/[\u0622\u0623\u0625\u0671]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\u0624/g,'\u0648').replace(/\u0626/g,'\u064A');
  return t.replace(/\s+/g,' ').trim();
 }
 const loose=t=>t.replace(/[\u0627\u0648\u064A]/g,'');
 const BAS=norm('بسم الله الرحمن الرحيم');
 // رسم المصحف بيكتب الألف الخنجرية (ٰ) بدل الألف الطويلة، فبنجرب البحث من غير الألف كمان
 function variants(k){const out=[];for(let i=0;i<k.length;i++){if(k[i]==='\u0627'){const v=k.slice(0,i)+k.slice(i+1);if(v.length>=4)out.push(v)}}return out}
 const DIG=s=>String(s||'').replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660)).replace(/[\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)-0x6F0));
 let IDX=null,busy=false;
 function loadIdx(cb){ if(IDX)return cb(); if(window.QIDX){IDX=window.QIDX;return cb()}
  if(busy)return; busy=true;
  const s=document.createElement('script'); s.src='qidx.js';
  s.onload=()=>{IDX=window.QIDX||{};busy=false;cb()};
  s.onerror=()=>{busy=false;const o=document.getElementById('qout'); if(o)o.innerHTML='<div class="qempty">تعذّر تحميل فهرس البحث. تأكد من الاتصال.</div>'};
  document.head.appendChild(s);
 }
 const nameMap=()=>{const m={}; ALL.forEach(s=>{const a=norm(s.name); m[a]=s.n; m[a.replace(/^ال/,'')]=s.n});
  m['ال عمران']=3;m['عمران']=3;m['ال عمرن']=3;m['النبا']=78;m['النبإ']=78;m['عم']=78;return m};
 function scopeNums(all){return all?Object.keys(IDX||{}).map(Number):[...AUD]}
 window.qState={q:'',all:0,res:[],hits:0};
 function render(){
  const o=document.getElementById('qout'); if(!o)return;
  const q=window.qState.q.trim();
  if(!q){o.innerHTML='<div class="qempty">اكتب كلمة أو جزء من آية، أو مرجع زي «البقرة ٢٥٥» أو «٢:٢٥٥».</div>';return}
  if(!IDX){o.innerHTML='<div class="qempty">جارٍ تحميل الفهرس…</div>';return}
  const ref=parseRef(q);
  if(ref){o.innerHTML=refHTML(ref);return}
  const nums=scopeNums(!!window.qState.all);
  const k=norm(q), lk=loose(k), VAR=variants(k);
  const hits=[];let total=0;const perS={},a1={};
  for(const n of nums){
   const arr=IDX[n]||[];
   for(let i=0;i<arr.length;i++){
    const t=arr[i];let ok=t.indexOf(k)>=0;
    if(!ok&&lk.length>=4)ok=loose(t).indexOf(lk)>=0;
    if(!ok&&VAR.length)for(let v=0;v<VAR.length;v++){if(t.indexOf(VAR[v])>=0){ok=true;break}}
    if(ok){total++;perS[n]=(perS[n]||0)+1;if(i===0)a1[n]=1;if(hits.length<60)hits.push({n,a:i+1})}
   }
  }
  // البسملة في أول السور مش جزء من نص الآية في الفهرس، فبنعدّها لوحدها عشان الرقم يبقى كامل
  let basN=0,basNew=0;
  for(const n of nums){ if(+n===1||+n===9)continue;
   if(a1[n])continue; // الآية الأولى نفسها فيها الكلمة، فمفيش بسملة زيادة تتحسب
   let ok=BAS.indexOf(k)>=0; if(!ok&&lk.length>=4)ok=loose(BAS).indexOf(lk)>=0;
   if(!ok&&VAR.length)for(let v=0;v<VAR.length;v++){if(BAS.indexOf(VAR[v])>=0){ok=true;break}}
   if(ok){basN++;if(!perS[n])basNew++;} }
  const hitTotal=total;
  window.qState.res=hits;window.qState.hits=total+basN;
  if(!hitTotal&&basN){o.innerHTML='<div class="qsum"><b>'+ar(basN)+'</b> نتيجة — كلها في البسملة اللي في أول السور</div><div class="qrep"><div class="qh">البسملة اللي في أول '+ar(basN)+' سورة فيها «'+esc(q)+'»</div></div>';return}
  if(!hitTotal){o.innerHTML='<div class="qempty">مفيش نتائج لـ «'+esc(q)+'» في '+(window.qState.all?'كل السور':'السور اللي بصوت الشيخ')+'. جرّب كلمة أقصر.</div>';return}
  const top=Object.entries(perS).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const extraSur=Object.keys(perS).length-top.length;
  const nSur=Object.keys(perS).length+basNew;
  let h='<div class="qsum"><b>'+ar(hitTotal+basN)+'</b> نتيجة في <b>'+ar(nSur)+'</b> سورة'+(window.qState.all?'':' <small>(بصوت الشيخ)</small>')+(basN?'<div class="qbas">منها '+ar(basN)+' في البسملة اللي في أول السور</div>':'')+'</div>';
  h+='<div class="qrep"><div class="qh">عدّاد التكرار</div><div class="qchips">'+top.map(([n,c])=>'<span class="qchip">'+esc(byN(n).name)+' · '+ar(c)+'</span>').join('')+(extraSur>0?'<span class="qchip qcx">+'+ar(extraSur)+' سورة</span>':'')+'</div></div>';
  h+='<div class="qlist">'+hits.map(r=>{const tx=(window.TX&&TX[r.n]&&TX[r.n][r.a-1])||(byN(r.n).ayat&&byN(r.n).ayat[r.a-1])||IDX[r.n][r.a-1];
   return '<button class="qres" onclick="qOpen('+r.n+','+r.a+')"><div class="qrh"><b>سورة '+esc(byN(r.n).name)+'</b><span class="qay">آية '+ar(r.a)+'</span>'+(AUD.has(r.n)?'':'<span class="qna">بدون صوت</span>')+'</div><div class="qrt">'+esc(tx)+'</div></button>'}).join('')+'</div>';
  if(hitTotal>hits.length)h+='<div class="qmore">بيظهر أول '+ar(hits.length)+' نتيجة من '+ar(hitTotal)+(basN?' (من غير البسملة)':'')+'</div>';
  o.innerHTML=h;
  ensureText(hits.map(r=>r.n));
 }
 function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
 function parseRef(q){
  const s=DIG(q).replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-0x660)).trim();
  let m=s.match(/^(\d{1,3})\s*[:.\-]\s*(\d{1,3})$/); if(m)return{n:+m[1],a:+m[2]};
  m=s.match(/^(.{2,30}?)\s+(\d{1,3})$/); if(m){const nm=norm(m[1]);const map=nameMap();const n=map[nm]||map[nm.replace(/^ال/,'')];if(n)return{n,a:+m[2]}}
  return null;
 }
 function refHTML(r){
  const s=byN(r.n);const cnt=s.count||0;
  if(!IDX[r.n])return '<div class="qempty">السورة دي مش في الفهرس.</div>';
  if(r.a<1||r.a>cnt)return '<div class="qempty">سورة '+esc(s.name)+' فيها '+ar(cnt)+' آية، فمفيش آية '+ar(r.a)+'.</div>';
  const tx=(window.TX&&TX[r.n]&&TX[r.n][r.a-1])||(byN(r.n).ayat&&byN(r.n).ayat[r.a-1])||IDX[r.n][r.a-1];
  ensureText([r.n]);
  return '<div class="qsum">المرجع: سورة '+esc(s.name)+' — الآية '+ar(r.a)+'</div><div class="qlist"><button class="qres on" onclick="qOpen('+r.n+','+r.a+')"><div class="qrh"><b>سورة '+esc(s.name)+'</b><span class="qay">آية '+ar(r.a)+'</span></div><div class="qrt">'+esc(tx)+'</div><div class="qgo">افتح الآية في وضع الاستماع والمراجعة ←</div></button></div>';
 }
 function ensureText(nums){
  const need=[...new Set(nums)].filter(n=>!(window.TX&&TX[n])&&!(byN(n).ayat&&byN(n).ayat.length));
  if(!need.length)return;
  let left=need.length;
  need.forEach(n=>{const sc=document.createElement('script');sc.src='t'+n+'.js';sc.onload=sc.onerror=()=>{if(--left===0)render()};document.head.appendChild(sc)});
 }
 window.qInput=function(v){window.qState.q=v;render()};
 window.qScope=function(all){window.qState.all=all?1:0;
  document.querySelectorAll('#qscope .tb').forEach(b=>b.classList.toggle('on',+b.dataset.all===window.qState.all));
  render()};
 window.qOpen=function(n,a){
  location.hash='#/s/'+n;
  let tries=0;
  const t=setInterval(()=>{
   tries++;
   const ok=document.querySelector('#mpw .mimg')&&st.cur&&st.cur.n==n&&st.cur.vp;
   if(ok){clearInterval(t);
    try{const p=st.cur.vp[a-1];if(p&&window.goPage)goPage(p,false);if(typeof mark==='function')mark(a-1)}catch(e){}
   } else if(tries>40)clearInterval(t);
  },150);
 };
 R.search=()=>{
  app.className=(window.themeIsDay&&window.themeIsDay()?'lt':'dk');
  app.innerHTML=headD('البحث في المصحف','كلمة، جزء من آية، أو مرجع زي «البقرة ٢٥٥»',1)+
   '<div class="qwrap"><div class="qbox"><input id="qin" class="qin" type="search" inputmode="search" placeholder="ابحث…" value="'+esc(window.qState.q)+'" oninput="qInput(this.value)" aria-label="بحث"><button class="qclear" onclick="var i=document.getElementById(\'qin\');i.value=\'\';qInput(\'\');i.focus()">✕</button></div>'+
   '<div class="tabs" id="qscope"><button class="tb '+(window.qState.all?'':'on')+'" data-all="0" onclick="qScope(0)">بصوت الشيخ</button><button class="tb '+(window.qState.all?'on':'')+'" data-all="1" onclick="qScope(1)">كل السور</button></div>'+
   '<div id="qout"></div></div>'+nav('h');
  loadIdx(render);
  const i=document.getElementById('qin'); if(i&&!window.qState.q){try{i.focus()}catch(e){}}
  render();
 };
 const h0=R.home;
 R.home=()=>{ if((location.hash||'')==='#/search'){return R.search()} return h0() };
 if((location.hash||'')==='#/search'){try{R.search()}catch(e){}}
})();
