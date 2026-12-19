/* English interface layer. Arabic is the default and is never touched when lang=ar.
   Quran text, mushaf pages and the Sheikh's recordings always stay Arabic. */
(function(){
var L='ar';try{L=JSON.parse(localStorage.getItem('hk_lang'))||'ar'}catch(e){}
var qp=new URLSearchParams(location.search);if(qp.get('lang')==='en'||qp.get('lang')==='ar'){L=qp.get('lang');try{localStorage.setItem('hk_lang',JSON.stringify(L))}catch(e){}}
window.LANG=L;
var de=document.documentElement;
function setBtn(){var b=document.getElementById('langbtn');if(!b){b=document.createElement('button');b.id='langbtn';b.type='button';b.onclick=function(){try{window.hkSetLang(L=='en'?'ar':'en')}catch(e){}};document.body.appendChild(b)}
 b.textContent=L=='en'?'عربي':'English';b.setAttribute('aria-label',L=='en'?'التبديل إلى العربية':'Switch to English');b.lang=L=='en'?'ar':'en';setTimeout(function(){try{if(window.hkFitTitle)window.hkFitTitle()}catch(e){}},80)}
function ready(f){document.readyState=='loading'?document.addEventListener('DOMContentLoaded',f):f()}
function placeBtn(){
 try{
  var b=document.getElementById('langbtn');if(!b){try{setBtn()}catch(e){}b=document.getElementById('langbtn')}if(!b)return;
  var app=document.getElementById('app');if(!app)return;
  var _h=location.hash||'';var onS=_h.indexOf('#/s/')===0||_h.indexOf('#/learn/')===0;
  var hdTop=app.querySelector('.hh .hd');
  if(hdTop&&hdTop.parentNode&&_h.indexOf('#/s/')!==0&&_h.indexOf('#/learn/')!==0){
   if(b.parentNode!==hdTop)hdTop.appendChild(b);
   b.classList.add('inhead');b.classList.add('intop');
   return;
  }
  b.classList.remove('intop');
  var hd=app.querySelector('header.top')||app.querySelector('header');
  if(onS&&hd&&hd.parentNode){
   var row=app.querySelector('.langrow');
   if(!row){row=document.createElement('div');row.className='langrow';hd.parentNode.insertBefore(row,hd.nextSibling)}
   if(b.parentNode!==row)row.appendChild(b);
   b.classList.add('inhead');setTimeout(function(){try{if(window.hkFitTitle)window.hkFitTitle()}catch(e){}},90);
  }else if(!onS&&b.classList.contains('inhead')){
   b.classList.remove('inhead');try{document.body.appendChild(b)}catch(e){}
   var r=app.querySelector('.langrow');if(r&&r.parentNode)r.parentNode.removeChild(r);
  }
 }catch(e){}
}
function applyDir(){try{de.lang=L=='en'?'en':'ar';de.dir=L=='en'?'ltr':'rtl'}catch(e){}}
applyDir();
var DIA=/[\u064B-\u0652\u0670\u0640\u06E1\u06D6-\u06ED]/g;
var strip=function(s){return s.replace(DIA,'').replace(/\u00a0/g,' ')};
var core=function(s){return strip(s).replace(/\s+/g,' ').trim().replace(/[.!…؟?:]+$/,'').trim()};
var EN=["Al-Fatihah","Al-Baqarah","Ali 'Imran","An-Nisa","Al-Ma'idah","Al-An'am","Al-A'raf","Al-Anfal","At-Tawbah","Yunus","Hud","Yusuf","Ar-Ra'd","Ibrahim","Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Taha","Al-Anbiya","Al-Hajj","Al-Mu'minun","An-Nur","Al-Furqan","Ash-Shu'ara","An-Naml","Al-Qasas","Al-'Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat","Ash-Shura","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad","Al-Fath","Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar","Ar-Rahman","Al-Waqi'ah","Al-Hadid","Al-Mujadila","Al-Hashr","Al-Mumtahanah","As-Saff","Al-Jumu'ah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim","Al-Mulk","Al-Qalam","Al-Haqqah","Al-Ma'arij","Nuh","Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Nazi'at","'Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj","At-Tariq","Al-A'la","Al-Ghashiyah","Al-Fajr","Al-Balad","Ash-Shams","Al-Layl","Ad-Duha","Ash-Sharh","At-Tin","Al-'Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-'Adiyat","Al-Qari'ah","At-Takathur","Al-'Asr","Al-Humazah","Al-Fil","Quraysh","Al-Ma'un","Al-Kawthar","Al-Kafirun","An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"];
var SN={};(window.SURAHS||[]).forEach(function(s){SN[core(s.name)]=EN[s.n-1]});
var JN=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر','التاسع عشر','العشرون','الحادي والعشرون','الثاني والعشرون','الثالث والعشرون','الرابع والعشرون','الخامس والعشرون','السادس والعشرون','السابع والعشرون','الثامن والعشرون','التاسع والعشرون'];
var JM={};JN.forEach(function(n,i){JM[core(n)]=i+1});
function norm2(t){return core(t).replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627').replace(/\u0649/g,'\u064a').replace(/\u0629/g,'\u0647').replace(/[\u064b-\u0652\u0670\u0640]/g,'')}
var SN2={};Object.keys(SN).forEach(function(k){SN2[norm2(k)]=SN[k]});
function sur(n){var k=core(n);if(SN[k])return SN[k];var k2=norm2(n);return SN2[k2]||n}
function fmt(t){return t.replace(/(\d+)\s*دقيقة/g,'$1 min').replace(/(\d+)\s*دقائق/g,'$1 min').replace(/(\d+)\s*ثانية/g,'$1 s').replace(/(\d+)\s*ثواني/g,'$1 s').replace(/(\d+)\s*د(?=[\sو]|$)/g,'$1 min').replace(/(\d+)\s*ث(?=[\s•]|$)/g,'$1 s').replace(/\s*و\s*(?=\d+\s*(?:min|s))/g,' ').replace(/و\s*(\d+)\s*s/g,' $1 s')}
var D={
'المصحف المرتل':'Al-Mushaf Al-Murattal',
'للشيخ محمد إبراهيم السكندري':'By Sheikh Mohamed Ibrahim Al-Sakandary',
'تطبيق تابع لمركز الحكمة وموقعه':'An app of Markaz Al-Hikma and its website',
'تطبيق تابع لمركز الحكمة وموقعه • © جميع الحقوق محفوظة':'An app of Markaz Al-Hikma and its website • © All rights reserved',
'© جميع الحقوق محفوظة لمركز الحكمة وموقعه':'© All rights reserved, Markaz Al-Hikma and its website.',
'يلا يا بطل، نحفظ سورة جديدة':"Let's go, champ! Let's learn a new surah!",
'يلا يا بطلة، نحفظ سورة جديدة':"Let's go, champ! Let's learn a new surah!",
'أحسنتَ يا بطل':'Well done, champ!','أحسنتِ يا بطلة':'Well done, champ!',
'أعِد المحاولة يا بطل':'Try again, champ','أعِدي المحاولة يا بطلة':'Try again, champ',
'يسجّل الآن… اضغط للإيقاف':'Recording now… tap to stop','اضغط وسجّل صوتك':'Tap and record your voice',
'اختياري • يبقى على جهازك فقط':'Optional • stays on your device only',
'لم يتم السماح بالميكروفون. يمكنك المتابعة بدونه':'Microphone not allowed. You can continue without it.',
'استمع لنفسك':'Listen to yourself','قارن بين الشيخ وصوتك':"Compare the Sheikh's voice with yours",
'الشيخ':'The Sheikh','صوتي':'My voice',
'ما شاء الله! استمعتِ لنفسكِ':'Mashallah! You listened to yourself','ما شاء الله! استمعتَ لنفسك':'Mashallah! You listened to yourself',
'أعِد الترديد':'Repeat again','احذف تسجيلي':'Delete my recording',
'التسجيل يبقى في ذاكرة الهاتف المؤقتة فقط ويُحذف عند إغلاق التطبيق • لا رفع ولا مشاركة. التطبيق لا يحكم على صحة التلاوة: المعلّم هو من يصحّح':'The recording stays in the phone\u2019s temporary memory only and is deleted when the app is closed. Nothing is uploaded or shared. The app does not judge the recitation: the teacher is the one who corrects.',
'الرئيسية':'Home','الألعاب':'Games','ركن الأهل':'Parents\u2019 corner','رجوع ›':'‹ Back',
'أهلًا بك':'Welcome!','مرة واحدة فقط، لتكون كلمات التشجيع مناسبة لك':'Just once, so the encouragement fits you',
'أنا ولد':"I'm a boy",'أنا بنت':"I'm a girl",
'يُحفظ اختيارك على هذا الجهاز فقط. بدون اسم وبدون حساب':'Your choice is saved on this device only. No name, no account.',
'جزء عمّ':'Juz Amma','بصوت الشيخ':'Sheikh\u2019s voice','الأجزاء':'Juz','كل السور':'All surahs',
'جزء عمّ • ابدأ من هنا':'Juz Amma • start here','اختر الجزء':'Choose a juz','اختر السورة':'Choose a surah',
'جارٍ التحميل':'Loading…','جارٍ تحميل صفحات السورة':'Loading the surah pages…',
'تعذّر تحميل السورة. تأكد من الإنترنت وحاول مرة أخرى. السور التي فتحتها من قبل تعمل بدون إنترنت':'Could not load the surah. Check your internet and try again. Surahs you opened before work offline.',
'حاول مرة أخرى':'Try again',
'اختر الآيات من الأعلى • ▶ للاستماع':'Choose ayahs from above • ▶ to listen',
'← السابقة':'← Previous','→ السابقة':'← Previous','السابقة →':'← Previous','التالية ←':'Next →','→ التالية':'Next →',
'الصوت قادم قريبًا بصوت الشيخ':'Audio coming soon in the Sheikh\u2019s voice',
'الآن تقدر تقرأ السورة وتتابع الآيات وتكرّرها كما تحب':'For now you can read the surah, follow the ayahs and repeat them as you like',
'السورة محمّلة':'Surah downloaded','تحميل السورة بدون إنترنت':'Download the surah for offline use',
'الصوت يعمل الآن بدون إنترنت':'Audio now works offline','اضغط لحفظ كل آيات السورة الصوتية على جهازك':'Tap to save all the surah\u2019s audio on your device',
'تحميل السورة':'Download surah','هذا المتصفح لا يدعم الحفظ':'This browser does not support saving',
'تعذّر التحميل، تأكد من الإنترنت وحاول مرة أخرى':'Download failed. Check your internet and try again.',
'التكرار':'Repeat','اختر من أي آية إلى أي آية':'Choose from which ayah to which ayah','من الآية':'From ayah','إلى الآية':'To ayah',
'إعدادات الترديد':'Repeat settings','كم مرة نردّد؟':'How many times do we repeat?',
'وقفة الترديد (بعد قراءة الشيخ)':'Pause for repeating (after the Sheikh reads)',
'وقفة الشيخ':'Same as the Sheikh','وقفة أطول':'Longer pause','وقفة طويلة':'Long pause',
'ماذا أسمع؟':'What do I hear?','الشيخ ثم أنا أردّد':'The Sheikh, then I repeat','الشيخ فقط':'The Sheikh only',
'ابدأ الترديد ▶':'Start repeating ▶','تابِع الآية…':'Follow the ayah…','تابِع الآية':'Follow the ayah…','يقرأ الشيخ…':'The Sheikh is reciting…','يقرأ الشيخ':'The Sheikh is reciting…',
'دورك الآن، رَدِّد':'Your turn now, repeat!','الترديد':'Repeating','إيقاف':'Stop','الآيات التالية':'Next ayahs',
'الصوت قادم قريبًا بصوت الشيخ':'Audio coming soon in the Sheikh\u2019s voice',
'متابعة بسيطة • بدون حساب • بدون إعلانات':'Simple follow-up • no account • no ads',
'التقدّم':'Progress','ابدأ بسورة وردّد آياتها لتظهر هنا':'Start a surah and repeat its ayahs to see it here',
'أيام الحفظ':'Days of memorising','اسم الطفل':'Child','ولد':'Boy','بنت':'Girl','مفعّلة':'On','متوقفة':'Off','مفعّل':'On','متوقف':'Off',
'الألعاب':'Games','تسجيل صوت الطفل (الميكروفون)':'Record the child\u2019s voice (microphone)',
'عمر الطفل (لمستوى الأسئلة)':'Child\u2019s age (for question level)','عن التطبيق':'About the app',
'للشيخ محمد إبراهيم السكندري • تطبيق تابع لمركز الحكمة وموقعه (alhikma-center.github.io)':'By Sheikh Mohamed Ibrahim Al-Sakandary • An app of Markaz Al-Hikma and its website (alhikma-center.github.io)',
'تسجيلات بصوت الشيخ محمد إبراهيم • حلقات أونلاين وفي البيت كمان أينما كنت':'Recordings in the voice of Sheikh Mohamed Ibrahim • Online classes, and at home too, wherever you are',
'التطبيق مجاني، بلا إعلانات، يعمل بدون إنترنت بعد أول فتح. لا نجمع أي بيانات':'The app is free, has no ads, and works offline after the first open. We collect no data.',
'كل آية ترددها = ٢٠ ثانية (حتى ٣ دقائق في اليوم)':'Each ayah you repeat = 20 seconds (up to 3 minutes a day)',
'كل آية ترددها = 20 ثانية (حتى 3 دقائق في اليوم)':'Each ayah you repeat = 20 seconds (up to 3 minutes a day)',
'ركن الألعاب':'Games corner','ألعاب من الآيات التي حفظتَها':'Games from the ayahs you learned','رَدِّد آيات أولًا لتفتح الألعاب':'Repeat some ayahs first to unlock the games',
'اختر لعبة':'Choose a game','أكمل الآية':'Complete the ayah','الكلمة الناقصة في آخر الآية':'The missing word at the end of the ayah',
'رتّب الآيات':'Order the ayahs','رتّب الآيات المتتالية':'Put consecutive ayahs in order','حديقة النور':'Garden of Light',
'انتهى رصيد اللعب. رَدِّد آيات جديدة لتكسب وقتًا':'Play time is used up. Repeat new ayahs to earn more.',
'لا نقاط تُسحب منك أبدًا • بلا مؤقّت ضاغط • بلا مقارنة مع غيرك':'Nothing is ever taken from you • no pressing timer • no comparing with others',
'كل آية حفظتَها شجرة':'Every ayah you learned is a tree',
'خروج':'Exit','أحسنتِ! هذا هو الصواب':'Well done! That is correct','أحسنتَ! هذا هو الصواب':'Well done! That is correct','التالي':'Next',
'اضغط الآية التي تأتي بعد ذلك':'Tap the ayah that comes next','الآيات المبعثرة':'Mixed-up ayahs',
'أحسنتِ! الترتيب صحيح':'Well done! The order is correct','أحسنتَ! الترتيب صحيح':'Well done! The order is correct',
'إن أخطأتَ تعود الآية مكانها، جرّب مرة أخرى':'If you get it wrong the ayah goes back, try again',
'ابدأ ▶':'Start ▶','✔ السور التي فتحتَها من قبل تعمل بدون إنترنت':'✔ Surahs you opened before work offline',
'ويمكنك تحميل الصوت من داخل السورة عند توفره':'You can download the audio inside the surah when available',
'حاول مرة أخرى':'Try again','سور القرآن الكريم (114)':'Surahs of the Holy Quran (114)',
'؟':'?','⌂ الرئيسية':'⌂ Home','● تسجيل صوتي':'● Record my voice','■ إيقاف التسجيل':'■ Stop recording','يسجّل الآن…':'Recording…','تم حذف تسجيلك':'Your recording was deleted','لا يوجد تسجيل':'No recording',
'نكمل تلقائيًا لما تسكت':'We move on by ourselves when you stop talking','خلصت ✓':'Done ✓','لم نستطع تشغيل الميكروفون، سننتقل بوقت ثابت':'Could not start the microphone, moving on with a fixed pause',
'متى ننتقل للآية التالية؟':'When do we move to the next ayah?','لما أسكت (بالميكروفون)':'When I stop talking (microphone)','بعد وقفة ثابتة':'After a fixed pause',
'نسمعك بالميكروفون لنعرف أنك خلصت لما تسكت. الصوت لا يُسجَّل ولا يُرفع':'We listen through the microphone to know you finished when you go quiet. The sound is not recorded or uploaded.',
'٥-٦':'5-6','٧-٩':'7-9',
/* v22 */
'النجوم اللي جمعتها تفضل معاك دايمًا':'The stars you collect stay with you forever',
'وصلت هدف اليوم، ما شاء الله!':'You reached today\u2019s goal, mashallah!',
'وصلت هدف اليوم':'You reached today\u2019s goal',
'أصوات جزء عمّ':'Juz Amma audio',
'تسجيلات الشيخ لسه بتتسجل. أول ما تجهز هتلاقي هنا زرار واحد يحمّل أصوات جزء عمّ كلها على الجهاز وتشتغل بدون إنترنت':'The Sheikh\u2019s recordings are still being made. Once they are ready, one button here downloads all of Juz Amma\u2019s audio to the device and it works with no internet.',
'كل الأصوات محمّلة':'All the audio is downloaded',
'تحميل أصوات جزء عمّ':'Download Juz Amma audio',
'حمّل الكل':'Download all',
'اقرأ الآية واختر الكلمة الناقصة':'Read the ayah and pick the missing word',
'اسمع الآية':'Listen to the ayah',
'شوف نتيجتك':'See your result','العب تاني':'Play again',
'نجوم جديدة:':'New stars:',
'مساحة الأهل':'Parents\u2019 area',
'للأهل فقط: اكتب ناتج الجمع لتدخل':'For parents only: type the answer to the sum to enter',
'دخول':'Enter',
'الإجابة غير صحيحة، جرّب سؤال جديد':'Wrong answer, here is a new question',
'رجوع للرئيسية':'Back to home',
'للأهل فقط • بدون حساب • بدون إعلانات':'For parents only • no account • no ads',
'اليوم':'Today','نجوم اليوم':'Stars today','إجمالي النجوم':'Total stars','تحديات الشهادة':'Certificate challenges',
'آخر ٧ أيام':'Last 7 days','الشهادة':'Certificate','شهادة التقدير':'Certificate of achievement',
'الأصوات بدون إنترنت':'Audio for offline use',
'اسم الطفل (اختياري)':'Child\u2019s name (optional)',
'يظهر على الشهادة فقط':'Appears on the certificate only',
'الهدف اليومي':'Daily goal','كلمات التشجيع':'Words of encouragement',
'وضع اللابتوب':'Laptop mode','تلقائي':'Automatic',
'وضع اللابتوب بيكبّر الأزرار والخطوط ويوسّع الشاشة، وبيخلي الأسهم ولوحة المفاتيح تشتغل':'Laptop mode makes the buttons and text bigger, widens the screen, and lets the arrow keys and keyboard work.',
'شهادتي':'My certificate',
'كمّل التحديات الخمسة ونجيب لك الشهادة':'Finish the five challenges and we will make your certificate',
'أكملت سورة كاملة':'You finished a whole surah',
'ثلاث سور فيها تقدم':'Three surahs with progress',
'عشر نجوم في يوم واحد':'Ten stars in one day',
'خمس وعشرون نجمة':'Twenty-five stars',
'لعبة كاملة':'A full game',
'تم':'Done','لسه':'Not yet',
'مبروك! خلّصت التحديات الخمسة':'Well done! You finished the five challenges',
'اطبع الشهادة':'Print the certificate',
'تقدر تطبعها، أو تحفظها PDF من نافذة الطباعة':'You can print it, or save it as a PDF from the print window',
'مركز الحكمة لتحفيظ القرآن الكريم':'Markaz Al-Hikma for Quran memorisation',
'بطلنا الصغير':'Our little champion','بطلتنا الصغيرة':'Our little champion',
'أتمّ التحديات الخمسة في تطبيق «المصحف المعلم للأطفال»':'Completed the five challenges in The Teaching Mushaf for Kids',
'⌨ الأسهم للتنقل بين الصفحات • ١-٤ لاختيار الإجابة • Esc للرجوع':'Arrows to move between pages • 1-4 to pick an answer • Esc to go back',
'⤓ ثبّت التطبيق على سطح المكتب':'Install the app on the desktop'
};
var DK={};Object.keys(D).forEach(function(k){DK[core(k)]=D[k]});
// the splash button and the "tryagain" phrase also appear in answers
DK[core('حاول مرة أخرى')]='Try again';
function digits(s){return s.replace(/[\u0660-\u0669]/g,function(c){return c.charCodeAt(0)-0x660}).replace(/\u066b/g,'.').replace(/\u066c/g,',')}
var R=[
 [/^ما شاء الله، رددت الآيات (\d+) مرات$/,'Mashallah! You repeated the ayahs $1 times'],
 [/^تسمع: «?أحسنت يا بطل»?$/,'You will hear: \u201CWell done, champ!\u201D'],
 [/^تسمعين: «?أحسنت يا بطلة»?$/,'You will hear: \u201CWell done, champ!\u201D'],
 [/^كسبت (.+) وقت لعب ★$/,function(m,a){return 'You earned '+fmt(a)+' of play time ★'}],
 [/^رصيدك: (.+) لعب$/,function(m,a){return 'Your play balance: '+fmt(a)}],
 [/^سورة (.+)$/,function(m,a){return 'Surah '+sur(a)}],
 [/^الجزء (.+)$/,function(m,a){return JM[core(a)]?'Juz '+JM[core(a)]:m}],
 [/^(\d+) آية • بصوت الشيخ$/,'$1 ayahs • Sheikh\u2019s voice'],
 [/^(\d+) آية • الصوت قريبا$/,'$1 ayahs • audio soon'],
 [/^(\d+) آية$/,'$1 ayahs'],
 [/^من الآية (\d+) إلى (\d+)$/,'From ayah $1 to $2'],
 [/^المرة (\d+) من (\d+)$/,'Round $1 of $2'],
 [/^صفحة (\d+)$/,'Page $1'],
 [/^\((\d+) من (\d+)\)$/,'($1 of $2)'],
 [/^ردد الآية (\d+)$/,'Repeat ayah $1'],
 [/^ردد الآيات (\d+) إلى (\d+)$/,'Repeat ayahs $1 to $2'],
 [/^(\d+) يوما$/,'$1 days'],
 [/^(\d+) من (\d+) آية تم ترديدها$/,'$1 of $2 ayahs repeated'],
 [/^في حديقتك (\d+) شجرة$/,'Your garden has $1 trees'],
 [/^(\d+) شجرة من (\d+) • سورة (.+)$/,function(m,a,b,c){return a+' trees of '+b+' • Surah '+sur(c)}],
 [/^جار التحميل$/,'Loading…'],
 [/^جار التحميل: (\d+) من (\d+)$/,'Downloading: $1 of $2'],
 [/^[\u0600-\u06FF ]*تحميل: (\d+) من (\d+)$/,'Downloading: $1 of $2']
];
R.unshift(
 [/^(\d+) \+ (\d+) =$/,'$1 + $2 = ?'],
 [/^هدف اليوم: (\d+) من (\d+) نجوم$/,'Today\u2019s goal: $1 of $2 stars'],
 [/^هدف اليوم (\d+) نجوم • لو ما وصلش الهدف مفيش أي خسارة$/,'Today\u2019s goal: $1 stars • if the goal is missed nothing is lost'],
 [/^السؤال (\d+) من (\d+)، (\d+) نجمة$/,'Question $1 of $2, $3 stars'],
 [/^أجبت (\d+) من (\d+) صح • (.+)$/,function(m,a,b,c){return 'You answered '+a+' of '+b+' right • '+c}],
 [/^(\d+) من (\d+) تحديات مكتملة$/,'$1 of $2 challenges done'],
 [/^(\d+) نجوم$/,'$1 stars'],
 [/^وردّد (\d+) آية من كتاب الله$/,'and repeated $1 ayahs of the Book of Allah'],
 [/^وجمع (\d+) نجمة$/,'and collected $1 stars'],
 [/^المحفوظ (\d+) من (\d+) مقطع( • (\d+) ميجا)?$/,function(m,a,b,c,d){return 'Saved '+a+' of '+b+' clips'+(d?' • '+d+' MB':'')}],
 [/^جارٍ التحميل: (\d+) من (\d+) • (\d+) ميجا$/,'Downloading: $1 of $2 • $3 MB']
);

/* ===== v2: تغطية الشاشات الجديدة ===== */
var D2={
'مركز الحكمة':'Markaz Al-Hikma',
'الشيخ محمد إبراهيم السكندري':'Sheikh Mohamed Ibrahim Al-Sakandari',
'جزء':'Juz','سورة':'Surah',
'▶ ابدأ الحفظ':'▶ Start learning',
'المصحف':'Mushaf','تعلّم':'Learn',
'★ نجوم الحفظ: نجمة لكل مرة تتمّ فيها السورة كاملة (حتى 3 نجوم)':'★ Memorisation stars: one star each time you finish the whole surah (up to 3 stars)',
'نص الصفحات:':'Page text:',
'(رخصة MIT) • الخط:':'(MIT licence) • Font:',
'(رخصة OFL)':'(OFL licence)',
'نص الرخصة الكامل مضمّن داخل التطبيق في مجلد licenses':'The full licence text is bundled in the app, in the licenses folder',
'كمّل من حيث وقفت':'Continue where you left off',
'رجوع':'Back',
'▶ استماع للسورة':'▶ Listen to the surah',
'■ إيقاف الاستماع':'■ Stop listening',
'الجزء الثلاثون':'Juz 30',
'يسمع، يكرّر، يسجّل ويقارن':'Listen, repeat, record and compare','يسمع ويكرّر الآية آية آية':'Listen and repeat, ayah by ayah',
'عدد التكرار لكل آية':'Repeats per ayah',
'الآية السابقة':'Previous ayah','الآية اللي بعدها':'Next ayah',
'▶ ابدأ':'▶ Start','■ إيقاف':'■ Stop',
'● سجّل':'● Record','■ إيقاف التسجيل':'■ Stop recording',
'● تسجيلاتي':'● My recordings','تسجيلاتي':'My recordings',
'السرعة':'Speed','الصوت':'Volume',
'مسح الكل':'Clear all','حذف':'Delete',
'لسه مفيش تسجيلات — دوس «سجّل» وانت بتردّد وهتلاقيها هنا':'No recordings yet — tap “Record” while you repeat and they will appear here',
'إيقاف تلقائي لما أسكت؟':'Auto-stop when I go quiet?',
'نعم':'Yes','لأ':'No','خمس مرات':'Five times',
'فهرس جزء عمّ':"Juz Amma index",
'اضغط على اسم السورة تشغّلها كاملة • زر ⬇ يحمّلها للاستماع بدون إنترنت':'Tap a surah name to play it in full • the ⬇ button saves it for offline listening',
'رحلة الكنز':'The treasure journey',
'مفيش نقاط بتتخصم منك • مفيش مؤقّت • مفيش مقارنة بحد تاني':'No points are deducted • no timer • no comparison with anyone else',
'المصادر والحقوق':'Sources and credits','التطبيق':'The app',
'المصحف المرتل — مركز الحكمة':'Al-Mushaf Al-Murattal — Markaz Al-Hikma',
'للشيخ محمد إبراهيم السكندري • تابع لمركز الحكمة وموقعه':'By Sheikh Mohamed Ibrahim Al-Sakandari • an app of Markaz Al-Hikma and its website',
'التطبيق مجاني، بلا إعلانات، ويعمل بدون إنترنت بعد أول تحميل. لا نجمع أي بيانات.':'The app is free, has no ads, and works offline after the first download. We collect no data.',
'© مركز الحكمة':'© Markaz Al-Hikma',
'نص المصحف وتقسيم الصفحات':'Quran text and page layout',
'DigitalKhatt — نص مصحف المدينة (604 صفحات)':'DigitalKhatt — Madinah mushaf text (604 pages)',
'الرخصة: MIT • © 2020–present DigitalKhatt contributors':'Licence: MIT • © 2020–present DigitalKhatt contributors',
'المصدر:':'Source:','نص الرخصة كامل داخل التطبيق:':'Full licence text inside the app:',
'خط المصحف':'Mushaf font',
'الرخصة: SIL Open Font License 1.1 • © 2020–2023 Amine Anane ومساهمو DigitalKhatt':'Licence: SIL Open Font License 1.1 • © 2020–2023 Amine Anane and DigitalKhatt contributors',
'خطوط الواجهة':'Interface fonts',
'الرخصة: SIL Open Font License 1.1 • من Google Fonts':'Licence: SIL Open Font License 1.1 • from Google Fonts',
'تلاوة القرآن':'Quran recitation',
'بصوت الشيخ محمد إبراهيم السكندري • © مركز الحكمة':'Recited by Sheikh Mohamed Ibrahim Al-Sakandari • © Markaz Al-Hikma',
'حالة الصوت':'Audio status','باقي الأجزاء':'Other juz','صوتها لسه بيجهز':'audio still in progress','قريبًا':'Soon',
'تنزيل المصحف كله':'Download the whole mushaf',
'مساحة الأهل':"Parents' area",
'للأهل فقط: اكتب ناتج الجمع لتدخل':"Parents only: type the answer to enter",
'للأهل فقط • بدون حساب • بدون إعلانات':"Parents only • no account • no ads",
'دخول':'Enter','رجوع للرئيسية':'Back to home',
'الإجابة غير صحيحة، جرّب سؤال جديد':'Wrong answer, try a new question',
'الجواب':'Answer',
'متابعة بسيطة • بدون حساب • بدون إعلانات':'Simple follow-up • no account • no ads',
'اليوم':'Today','نجوم اليوم':'Stars today','إجمالي النجوم':'Total stars','أيام الحفظ':'Memorisation days','تحديات الشهادة':'Certificate challenges',
'آخر ٧ أيام':'Last 7 days','الشهادة':'Certificate','التقدّم':'Progress',
'شهادة التقدير':'Certificate of achievement',
'ابدأ بسورة وردّد آياتها لتظهر هنا':'Start with a surah and repeat its ayahs to see it here',
'اختر الجزء':'Choose the juz','اختر السورة':'Choose the surah',
'جزء عمّ • ابدأ من هنا':'Juz Amma • start here',
'سور القرآن الكريم (١١٤)':'All surahs (114)',
'سورة الفاتحة':'Al-Fatihah',
'عن التطبيق':'About the app',
'جارٍ التحميل…':'Loading…',
'السورة محمّلة — بتعمل بدون إنترنت':'Surah saved — works offline',
'تعذّر التحميل، تأكد من الإنترنت وحاول تاني':'Download failed, check your connection and try again',
'تم تحميل السورة — تعمل بدون إنترنت':'Surah downloaded — works offline',
'الصوت مش متاح للسورة دي':'Audio is not available for this surah',
'تعذّر تشغيل الصوت — اتأكد من الإنترنت وحاول تاني':'Could not play the audio — check your connection and try again',
'الميكروفون مش شغال':'Microphone is not working',
'جرّب الميكروفون تاني':'Try the microphone again',
'🎤 الميكروفون شغال — رَدِّد بصوت واضح':'🎤 Microphone is on — repeat in a clear voice',
'اسمع تسجيلي':'Listen to my recording',
'مستوى الصوت':'Volume level',
'الوضع الليلي':'Night mode','الوضع النهاري':'Day mode',
'الإعدادات':'Settings','البحث':'Search','التبديل إلى العربية':'Switch to Arabic',
'نزّل صوت السورة للاستماع بدون إنترنت':'Download the surah audio for offline listening',
'تحميل سورة ':'Download surah ',
'متبقّي':'left','متنزّل':'saved','متنزّل بالكامل':'fully saved',
'القراءة الليلية':'Night reading','خلفية سوداء ونص فاتح لصفحة المصحف':'Dark background with light text for the mushaf page',
'شغال من النت':'working online','شغال من الجهاز':'working from the device',
'قارن بين الشيخ وصوتك':"Compare the Sheikh's voice with yours",
'الصوت قادم قريبًا بصوت الشيخ':'Audio is coming soon in the Sheikh\u2019s voice',
'الصوت قادم':'Audio coming soon'
};

var D3={
'اضبط القراءة على مزاجك':'Set up reading the way you like',
'القراءة':'Reading','تنزيل الصوت':'Audio download','العرض':'Display',
'مش متنزّل':'not saved','متنزّل':'saved','بينزل…':'downloading…','نزّل':'Download','كمّل':'Resume','امسح':'Remove',
'بيانات الصفحة':'Page info','اسم السورة ورقم الصفحة والجزء تحت الصفحة':'Surah name, page number and juz under the page',
'أثناء القراءة':'While reading','الإبقاء على الشاشة مفتوحة':'Keep the screen on','الشاشة ما تقفلش وانت بتقرأ':'The screen will not sleep while you read',
'الإعدادات تتحفظ تلقائيًا وتفضل زي ما هي بعد ما تقفل التطبيق.':'Settings are saved automatically and stay as they are after you close the app.',
'التنزيل متاح في تطبيق الموبايل':'Download is available in the mobile app',
'سجّل':'Record','تسجيلي':'My recording','إعادة':'Repeat','وقفة':'Pause','تلاوة الشيخ':"Sheikh's recitation",
'مدة الوقفة':'Pause length','تسجيل':'Recording',
'62٫1 ميجا ·':'62.1 MB •'
};
Object.keys(D3).forEach(function(k){DK[core(k)]=D3[k]});
R.unshift.apply(R,[
 [/^(.+?) ميجا · (مش متنزل|مش متنزّل|متنزل|متنزّل|بينزل…)$/,function(m,a,b){return a+' MB • '+(DK[core(b)]||b)}],
 [/^(.+?) ميجا للجزء كامل، أو سورة سورة من أيقونة الت(.+)$/,function(m,a){return tr(a)+' MB for the whole juz, or surah by surah from the download icon'}],
 [/^(\d+)ث$/,'$1s'],
 [/^([\d.]+) ميجا ·$/,'$1 MB •'],
 [/^(\d+) شجرة من (\d+) • سورة (.+)$/,function(m,a,b,c){return a+' trees of '+b+' • Surah '+sur(c)}]
]);
Object.keys(D2).forEach(function(k){DK[core(k)]=D2[k]});
R.unshift.apply(R,[
 [/^سورة (\d+) (.+) • الآية (\d+)$/,function(m,n,a,v){return 'Surah '+n+' '+sur(a)+' • ayah '+v}],
 [/^تعلم سورة (.+)$/,function(m,a){return 'Learn Surah '+sur(a)}],
 [/^الآية (\d+) من (\d+)$/,'Ayah $1 of $2'],
 [/^التكرار (\d+) من (\d+)$/,'Repetition $1 of $2'],
 [/^▶ آية (\d+)$/,'▶ Ayah $1'],[/^✕ آية (\d+)$/,'✕ Ayah $1'],
 [/^▶ اسمع تسجيلي \(آية (\d+)\)$/,'▶ Listen to my recording (ayah $1)'],
 [/^اسمع تسجيلي \(آية (\d+)\)$/,'Listen to my recording (ayah $1)'],
 [/^(\d+)٪$/,'$1%'],
 [/^(\d+) من (\d+) تحديات$/,'$1 of $2 challenges'],
 [/^رصيدك من وقت اللعب: (.+?) · كل آية تترددها تكسبك (.+?) لعب، بحد أقصى (.+?) في اليوم$/,function(m,a,b,c){return 'Your play balance: '+fmt(a)+' • every ayah you repeat earns you '+fmt(b)+' of play time, up to '+fmt(c)+' a day'}],
 [/^رصيدك من وقت اللعب: (.+?) · كل آية تترددها تكسبك (.+)$/,function(m,a,b){return 'Your play balance: '+fmt(a)+' • every ayah you repeat earns you '+fmt(b)}],
 [/^تنزيل المصحف كله · (.+?) ميجا$/,'Download the whole mushaf • $1 MB'],
 [/^الجزء الثلاثون (.+?) ميجا · متنزّل$/,'Juz 30 $1 MB • saved'],
 [/^الجزء الثلاثون (.+?) ميجا$/,'Juz 30 $1 MB'],
 [/^تحميل سورة (.+)$/,function(m,a){return 'Download surah '+sur(a)}],
 [/^سورة (.+) · الجزء (\d+)$/,function(m,a,b){return 'Surah '+sur(a)+' • juz '+b}]
]);
var D4={'منزل':'Saved','استماع':'Listen','الأحد':'Sunday','الاثنين':'Monday','الثلاثاء':'Tuesday','الأربعاء':'Wednesday','الخميس':'Thursday','الجمعة':'Friday','السبت':'Saturday',
'آخر 7 أيام':'Last 7 days','آخر ٧ أيام':'Last 7 days','عن التطبيق والمصادر':'About the app and sources','اسم المصدر ونوع الرخصة وروابطها':'Source name, licence type and links',
'افتح الألعاب ←':'Games ←','🎮 روح للألعاب':'🎮 Go to the games','رجوع للسورة':'Back to the surah','رحلة الكنز':'Treasure journey'};
Object.keys(D4).forEach(function(k){DK[core(k)]=D4[k]});
R.unshift.apply(R,[
 [/^★ رصيدك في رحلة الكنز: (.+)$/,function(m,a){return '★ Your treasure-journey balance: '+fmt(a)}],
 [/^رصيدك (?!:)([0-9\u0660-\u0669].*)$/,function(m,a){return 'Balance: '+fmt(a)}],
 [/^نجوم جديدة: ?(.+)$/,'New stars: $1'],
 [/^(\d+) د و(\d+) ث$/,'$1 min $2 s'],
 [/^(\d+) د$/,'$1 min'],
 [/^(\d+) ث$/,'$1 s']
]);
function tr(t){if(L!='en')return t;var d=digits(t),c=core(d);if(!/[\u0600-\u06FF]/.test(d)){return d}
 var lead=d.match(/^\s*/)[0],trail=d.match(/\s*$/)[0];
 if(DK[c]!==undefined)return lead+DK[c]+trail;
 for(var i=0;i<R.length;i++){if(R[i][0].test(c))return lead+c.replace(R[i][0],R[i][1])+trail}
 if(d.indexOf(' · ')>-1){var ps=d.split(' · '),ch=false;var os=ps.map(function(x){var y=tr(x);if(y!==x)ch=true;return y});if(ch)return lead+os.join(' · ')+trail}
 return d}
var SKIP='.q,.mpage,.ml,.mh,.mb,.mw,.mpn,.stars,svg,.hkp,.tln,.thead,.tbasm,#mpw,.mpwr,.arname';
function walk(n){if(L!='en')return;if(n.nodeType==3){var p=n.parentElement;if(p&&p.closest&&p.closest(SKIP))return;var o=n.nodeValue,x=tr(o);if(x!==o)n.nodeValue=x;return}
 if(n.nodeType!=1)return;if(n.closest&&n.closest(SKIP))return;
 if(n.nodeType==1){['aria-label','placeholder','title','alt'].forEach(function(A){var v=n.getAttribute&&n.getAttribute(A);if(v){var t2=tr(v);if(t2!==v)n.setAttribute(A,t2)}})}
 if(n.tagName=='SCRIPT'||n.tagName=='STYLE')return;
 for(var c=n.firstChild;c;c=c.nextSibling)walk(c)}
var ob=new MutationObserver(function(ms){ob.disconnect();try{ms.forEach(function(m){if(m.type=='characterData')walk(m.target);else m.addedNodes.forEach(walk)})}finally{ob.observe(document.body,{childList:true,subtree:true,characterData:true})}});
var _al=window.alert;window.alert=function(m){_al.call(window,tr(String(m)))};
if(L=='en')document.title='The Teaching Mushaf for Kids';
window.hkSetLang=function(l){
 l=(l==='en')?'en':'ar';L=l;window.LANG=l;
 try{localStorage.setItem('hk_lang',JSON.stringify(l))}catch(e){}
 applyDir();try{setBtn()}catch(e){}
 try{if(typeof route==='function')route()}catch(e){}
 try{window.__chRefresh&&window.__chRefresh()}catch(e){}
 setTimeout(function(){try{walk(document.body);placeBtn();if(window.hkFitTitle)window.hkFitTitle()}catch(e){}},40);
};
ready(function(){document.querySelectorAll('meta[name=description]').forEach(function(m){});setBtn();try{placeBtn()}catch(e){};walk(document.body);ob.observe(document.body,{childList:true,subtree:true,characterData:true});
 try{new MutationObserver(function(){clearTimeout(window.__pt);window.__pt=setTimeout(placeBtn,60)}).observe(document.getElementById('app'),{childList:true})}catch(e){}
 window.addEventListener('hashchange',function(){setTimeout(placeBtn,80);setTimeout(function(){try{walk(document.body)}catch(e){}},120);setTimeout(function(){try{walk(document.body)}catch(e){}},450)});});
})();
