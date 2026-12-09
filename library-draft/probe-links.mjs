// تشغيل من جهازك (Node 18+):  node library-draft/probe-links.mjs
// يفحص (HEAD فقط، لا تنزيل) رابط أول سورة متاحة لكل قارئ من الـ10 غير QuranicAudio + عيّنات من المصادر الأربعة.
// لا ينسخ أي ملف. النتيجة تُطبع وتُحفظ في library-draft/probe-results.json
import fs from 'node:fs';
const pad=n=>String(n).padStart(3,'0');
const items=[
 ['ia-masad','https://archive.org/download/010_20221110/'],['ia-abbadi','https://archive.org/download/Abbadi-Houssem-Eddine/'],
 ['ia-khedr','https://archive.org/download/012_20221105_202211/'],['ia-musalati','https://archive.org/download/20230906/'],
 ['ia-baji','https://archive.org/download/Salah-Al-Baji/'],['ia-saltani','https://archive.org/download/khalladsaltani/'],
 ['ql-rajab','https://audio.qrl.ly/s/ahmed_saleh_rajab/'],['ql-fitouri','https://audio.qrl.ly/s/hudhaifa_alfitouri/'],
 ['wq-qaryo','https://media.way2quran.com/abdul-hamid-al-qryw/qalun-an-nafi/']];
const out=[];
for(const [id,base] of items){
  let r={id,url:base+pad(1)+'.mp3'};
  try{const x=await fetch(r.url,{method:'HEAD',redirect:'follow',signal:AbortSignal.timeout(10000)});
    r.status=x.status;r.type=x.headers.get('content-type');r.cors=x.headers.get('access-control-allow-origin');}
  catch(e){r.error=String(e.cause?.code||e.message)}
  out.push(r);console.log(JSON.stringify(r));
}
fs.writeFileSync(new URL('./probe-results.json',import.meta.url),JSON.stringify({tested_at:new Date().toISOString(),results:out},null,1));
