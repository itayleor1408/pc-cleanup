'use strict';
{
const I={check:'<path d="M20 6 9 17l-5-5"/>',tray:'<path d="M4 13h4l2 3h4l2-3h4"/><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5l-2.5-6"/><path d="M6.5 7 4 13"/><path d="M12 3v8"/><path d="m8.5 7.5 3.5 3.5 3.5-3.5"/>',help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',box:'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.1 2 9.3l6.9-1z"/>',fmove:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/><path d="M9 13h6"/><path d="m12.5 10 3 3-3 3"/>',folder:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',plug:'<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',home:'<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',play:'<path d="M6 4l14 8-14 8z"/>',hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',hour:'<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4A2 2 0 0 0 17 6.2V2"/>',drive:'<path d="M22 12H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/><path d="M6 16h.01M10 16h.01"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',copy:'<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',palette:'<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.9-4.5-8.6-10-8.6z"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',cl:'<path d="m15 18-6-6 6-6"/>',cr:'<path d="m9 18 6-6-6-6"/>',film:'<rect x="2" y="2" width="20" height="20" rx="2.2"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',game:'<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect x="2" y="6" width="20" height="12" rx="6"/>',ext:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',text:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'};
const ic=(n,s=22,w=2)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

const T={en:{home:'Home',play:'Play',history:'History',settings:'Settings',free:'Free',used:'Used',freeOf:'GB free of {t}',inq:'in quarantine',start:'Start',resume:'Resume',cmap:'Clean map',notScanned:'not scanned',leftN:'{n} left',clean:'clean',
what:'What should we clean?',addFolder:'Add folder',drives:'Drives',scanBtn:'Scan',readOnly:'Scanning only reads. Nothing moves until you decide.',pickOne:'Pick at least one folder',
scanning:'Scanning',stages:['Finding files','Reading sizes','Finding duplicates','Grouping versions','Ready'],files:'files found',covered:'covered',elapsed:'elapsed',goPlay:'Start playing',
foundCards:'{n} cards to decide · up to {s} to free',nothing:'Nothing to clean here. Nice and tidy.',
keep:'Keep',bin:'Quarantine',notsure:'Not sure',move:'Move',skip:'Skip',preview:'Preview',info:'Info',undo:'Undo',needInfo:'Need info',later:'Later',waiting:'Waiting',cancel:'Cancel',
ready:'ready to free',sug:'Suggested:',sBin:'move it to quarantine',sBatch:'quarantine them',sGroup:'keep the starred one, quarantine the rest',sMove:'move it to',
mQ:'Moved to quarantine',mK:'Kept',mM:'Parked in Maybe',mMv:'Moved to',mR:'Restored to where it was',skipped:'{n} skipped: in use or locked',locked:'Another app is using this. Close it and try again.',lockedB:'In use',
doneT:'Session done',doneS:'Everything in this session is decided. Undo anything from History.',nextS:'Next session',leftAll:'{n} cards left',dec:'decisions',
empty:'Nothing yet. Every action shows up here, each with its own undo.',undone:'Undone',now:'just now',min:'min ago',hr:'h ago',
where:'Location',size:'Size',modified:'Modified',type:'Type',folder:'Folder',filesN:'{n} files',filesN1:'1 file',nDups1:'1 exact copy',nEmpty1:'1 empty item',nPartial1:'1 unfinished download',sameAs:'same as',
open:'Open',showIn:'Show in File Explorer',welcome:'Welcome back. Same card, same place.',openFail:'Windows couldn’t open this file.',
compare:'Compare',keepAll:'Keep all',quarAll:'Quarantine all',keepBest:'Keep only ★',apply:'Apply',keeping:'to keep',toQ:'to quarantine',
nDups:'{n} exact copies',nEmpty:'{n} empty files and folders',nPartial:'{n} unfinished downloads',
oDups:'Each one is byte-for-byte identical to a file that stays. Checked by full hash.',oEmpty:'Nothing inside. Safe to clear.',oPartial:'Leftovers from downloads that never finished.',
oNewest:'{a} is the newest.',oUniq:'{a} has {n} files no other version has.',oNoUniq:'The others have nothing unique.',
oInstaller:'Installer. Usually not needed once the program is installed.',oExtracted:'Already extracted: a folder with the same name is right next to it.',oShot:'Screenshot. It belongs in Pictures\\Screenshots.',oBig:'Big, and untouched since {d}.',oSingle:'Last changed {d}.',oFolder:'Folder · {n} files · last changed {d}.',oSynced:' Synced folder: changes here sync to your other devices.',
nothingUniq:'nothing unique',uniqN:'{n} only here',newest:'newest',
cats:['General','Scan','Safety','Look and feel'],lang:'Language',effects:'Effects',fxo:['Off','Subtle','Full'],sound:'Sound',labels:'Labels under icons',labo:['Auto','Always'],rmo:'Reduced motion',
sessionLen:'Cards per session',scanFolders:'Folders to scan',qInfo:'{n} items · {s} in quarantine',qOpen:'Open quarantine folder',qEmpty:'Delete items older than 30 days for good',qNone:'Nothing older than 30 days.',qDone:'{n} items deleted for good',
qTitle:'Delete for good?',qMsg:'{n} items ({s}) have been in quarantine for more than 30 days.',qDetail:'This can’t be undone. Everything newer stays in quarantine.',qDel:'Delete for good',
version:'Version',checkUpd:'Check for updates',updNone:'You have the latest version.',updAvail:'Downloading update {v}…',updProg:'Downloading update… {p}%',updReady:'Update {v} is ready.',restart:'Restart now',updErr:'Couldn’t check for updates: {m}',updDev:'Updates work in the installed app.',
back:'Home',maybe:'Maybe',tray:'Quarantine',lvl:'Level',xpWhat:'XP counts decisions and tidy folders, never deleted gigabytes, so the game never pushes you to delete more.',unl:['Ocean accent color','Soft sound pack','Particle trails','Gold theme'],
folders:{downloads:'Downloads',desktop:'Desktop',documents:'Documents',pictures:'Pictures',videos:'Videos'},session:'of'},
he:{home:'בית',play:'משחק',history:'היסטוריה',settings:'הגדרות',free:'פנוי',used:'בשימוש',freeOf:'GB פנויים מתוך {t}',inq:'בהסגר',start:'להתחיל',resume:'להמשיך',cmap:'מפת ניקיון',notScanned:'לא נסרק',leftN:'נשארו {n}',clean:'נקי',
what:'מה ננקה?',addFolder:'להוסיף תיקייה',drives:'כוננים',scanBtn:'סריקה',readOnly:'הסריקה רק קוראת. שום דבר לא זז עד שתחליט.',pickOne:'צריך לבחור לפחות תיקייה אחת',
scanning:'סורק',stages:['מוצא קבצים','קורא גדלים','מחפש כפילויות','מקבץ גרסאות','מוכן'],files:'קבצים נמצאו',covered:'נסרקו',elapsed:'זמן',goPlay:'להתחיל לשחק',
foundCards:'{n} כרטיסים להחלטה · עד {s} לפנות',nothing:'אין פה מה לנקות. מסודר ונקי.',
keep:'להשאיר',bin:'להסגר',notsure:'לא בטוח',move:'להעביר',skip:'לדלג',preview:'תצוגה',info:'מידע',undo:'ביטול',needInfo:'צריך מידע',later:'אחר כך',waiting:'מחכה',cancel:'ביטול',
ready:'מוכן לשחרור',sug:'הצעה:',sBin:'להעביר להסגר',sBatch:'להעביר אותם להסגר',sGroup:'להשאיר את המסומן בכוכב, השאר להסגר',sMove:'להעביר אל',
mQ:'הועבר להסגר',mK:'נשאר',mM:'הועבר ל"אולי"',mMv:'הועבר אל',mR:'הוחזר למקומו',skipped:'{n} דולגו: בשימוש או נעולים',locked:'אפליקציה אחרת משתמשת בקובץ. צריך לסגור אותה ולנסות שוב.',lockedB:'בשימוש',
doneT:'הסשן הסתיים',doneS:'הכול בסשן הזה הוחלט. אפשר לבטל כל פעולה מההיסטוריה.',nextS:'לסשן הבא',leftAll:'נשארו {n} כרטיסים',dec:'החלטות',
empty:'עוד אין כלום. כל פעולה תופיע כאן, עם ביטול משלה.',undone:'בוטל',now:'עכשיו',min:'דק׳',hr:'שע׳',
where:'מיקום',size:'גודל',modified:'שונה',type:'סוג',folder:'תיקייה',filesN:'{n} קבצים',filesN1:'קובץ אחד',nDups1:'עותק זהה אחד',nEmpty1:'פריט ריק אחד',nPartial1:'הורדה אחת שלא הסתיימה',sameAs:'זהה ל-',
open:'לפתוח',showIn:'להציג בסייר הקבצים',welcome:'ברוך השב. אותו כרטיס, אותו מקום.',openFail:'Windows לא הצליח לפתוח את הקובץ.',
compare:'השוואה',keepAll:'להשאיר הכול',quarAll:'הכול להסגר',keepBest:'להשאיר רק ★',apply:'להחיל',keeping:'נשארים',toQ:'להסגר',
nDups:'{n} עותקים זהים',nEmpty:'{n} קבצים ותיקיות ריקים',nPartial:'{n} הורדות שלא הסתיימו',
oDups:'כל אחד זהה לגמרי לקובץ שנשאר. נבדק בגיבוב מלא.',oEmpty:'אין בהם כלום. בטוח לנקות.',oPartial:'שאריות של הורדות שלא הסתיימו.',
oNewest:'{a} הכי חדש.',oUniq:'ל-{a} יש {n} קבצים שאין בשום גרסה אחרת.',oNoUniq:'לאחרים אין שום דבר ייחודי.',
oInstaller:'קובץ התקנה. בדרך כלל לא צריך אותו אחרי ההתקנה.',oExtracted:'כבר חולץ: יש תיקייה באותו שם ממש לידו.',oShot:'צילום מסך. המקום שלו ב-Pictures\\Screenshots.',oBig:'גדול, ולא נגעו בו מאז {d}.',oSingle:'שונה לאחרונה {d}.',oFolder:'תיקייה · {n} קבצים · שונתה {d}.',oSynced:' תיקייה מסונכרנת: שינוי כאן מסתנכרן גם למכשירים האחרים.',
nothingUniq:'אין ייחודי',uniqN:'{n} רק כאן',newest:'הכי חדש',
cats:['כללי','סריקה','בטיחות','מראה ותחושה'],lang:'שפה',effects:'אפקטים',fxo:['כבוי','עדין','מלא'],sound:'צליל',labels:'תוויות מתחת לאייקונים',labo:['אוטומטי','תמיד'],rmo:'פחות תנועה',
sessionLen:'כרטיסים בסשן',scanFolders:'תיקיות לסריקה',qInfo:'{n} פריטים · {s} בהסגר',qOpen:'לפתוח את תיקיית ההסגר',qEmpty:'למחוק לצמיתות פריטים מעל 30 יום',qNone:'אין פריטים מעל 30 יום.',qDone:'{n} פריטים נמחקו לצמיתות',
qTitle:'למחוק לצמיתות?',qMsg:'{n} פריטים ({s}) נמצאים בהסגר יותר מ-30 יום.',qDetail:'אי אפשר לבטל את זה. כל מה שחדש יותר נשאר בהסגר.',qDel:'למחוק לצמיתות',
version:'גרסה',checkUpd:'לבדוק עדכונים',updNone:'יש לך את הגרסה האחרונה.',updAvail:'מוריד עדכון {v}…',updProg:'מוריד עדכון… {p}%',updReady:'עדכון {v} מוכן.',restart:'להפעיל מחדש',updErr:'לא הצלחתי לבדוק עדכונים: {m}',updDev:'עדכונים עובדים באפליקציה המותקנת.',
back:'בית',maybe:'אולי',tray:'הסגר',lvl:'שלב',xpWhat:'XP סופר החלטות ותיקיות מסודרות, אף פעם לא ג׳יגות שנמחקו, כך שהמשחק לא דוחף למחוק יותר.',unl:['צבע הדגשה אוקיינוס','חבילת צלילים רכה','שובלי חלקיקים','ערכת נושא זהב'],
folders:{downloads:'הורדות',desktop:'שולחן העבודה',documents:'מסמכים',pictures:'תמונות',videos:'סרטונים'},session:'מתוך'}};

const S={lang:'en',fx:1,sound:true,labels:0,rm:false,sessionSize:25,roots:[],sel:{},xp:0,hist:[],cat:0,view:'home',peek:false,
 idx:0,bytes:0,dec:0,quar:0,flow:0,last:0,scan:null,started:false};
let ALL=[],Q=[],DEF=[],DRIVES=[],QI={n:0,size:0};
const t=k=>T[S.lang][k]??T.en[k];const tf=(k,o)=>(o&&o.n===1&&T.en[k+'1'])?t(k+'1'):Object.entries(o).reduce((s,[a,b])=>s.split('{'+a+'}').join(b),t(k));
const $=id=>document.getElementById(id);const rtl=()=>S.lang==='he';const dirF=()=>rtl()?-1:1;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=b=>b>=1e9?(b/1e9).toFixed(1)+' GB':b>=1e6?Math.round(b/1e6)+' MB':b>=1e3?Math.round(b/1e3)+' KB':b+' B';
const base=p=>String(p).split(/[\\/]/).filter(Boolean).pop()||p;
const dirOf=p=>{const s=String(p);const i=Math.max(s.lastIndexOf('\\'),s.lastIndexOf('/'));return i>0?s.slice(0,i):s};
const extOf=n=>{const m=/\.([a-z0-9]+)$/i.exec(n||'');return m?m[1].toLowerCase():''};
const dt=ms=>ms?new Date(ms).toLocaleDateString(S.lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
const TEXT=new Set(['txt','log','md','json','csv','ini','xml','srt','cfg','yaml','yml','js','css','html','py','bat']);
const COL={keep:'var(--ok)',bin:'var(--bad)',notsure:'var(--mute)',move:'var(--acc)'};
const HEX={keep:'#27b46a',bin:'#ea5656',notsure:'#8a928e',move:'#4f86ff'};
const save=p=>window.api.setSettings(p);

/* ---------- card helpers ---------- */
const isBatch=c=>c.k==='dups'||c.k==='empty'||c.k==='partial';
const isGroup=c=>c.k==='versions';
const multi=c=>isBatch(c)||isGroup(c);
const main=c=>isGroup(c)?c.items[c.win[0]??c.items.length-1]:c.items[0];
const kept=c=>isGroup(c)?c.win:(c.kc||[]);
function sizeOf(c){if(c.k==='file')return c.items[0].size||0;const k=kept(c);return c.items.reduce((a,x,i)=>a+(k.includes(i)?0:(x.size||0)),0)}
function nameOf(c){if(c.k==='dups')return tf('nDups',{n:c.items.length});if(c.k==='empty')return tf('nEmpty',{n:c.items.length});if(c.k==='partial')return tf('nPartial',{n:c.items.length});return main(c).name}
function sugOf(c){if(isBatch(c))return 'bin';if(isGroup(c))return 'bin';return c.sug||null}
function noteOf(c){let n='';const m=main(c);
 if(c.k==='dups')n=t('oDups');else if(c.k==='empty')n=t('oEmpty');else if(c.k==='partial')n=t('oPartial');
 else if(isGroup(c)){const w=c.items[c.win[0]];const u=c.items.filter(x=>x.uniq>0);n=tf('oNewest',{a:c.items.reduce((a,x)=>x.mtime>a.mtime?x:a).name});if(u.length)n+=' '+u.map(x=>tf('oUniq',{a:x.name,n:x.uniq})).join(' ');else if(w)n+=' '+t('oNoUniq')}
 else if(c.reason==='installer')n=t('oInstaller');else if(c.reason==='extracted')n=t('oExtracted');else if(c.reason==='screenshot')n=t('oShot');
 else if(c.reason==='bigold')n=tf('oBig',{d:new Date(m.mtime).getFullYear()});else if(c.reason==='folder')n=tf('oFolder',{n:m.count||0,d:dt(m.mtime)});else n=tf('oSingle',{d:dt(m.mtime)});
 if(/onedrive|dropbox|google drive|icloud/i.test(m.p))n+=t('oSynced');return n}
function tierOf(c){return c.k==='file'&&(c.reason==='bigold'||c.reason==='single'||c.reason==='folder')?'warn':'ok'}
function sugText(c){const s=sugOf(c);if(!s)return '';if(isGroup(c))return t('sGroup');if(isBatch(c))return t('sBatch');if(s==='move')return t('sMove')+' Pictures\\Screenshots';return t('sBin')}

/* ---------- previews: real thumbnails and icons from Windows ---------- */
const TH=new Map(),IC=new Map();
async function getThumb(p,w){const k=p+'|'+w;if(TH.has(k))return TH.get(k);const pr=window.api.thumb(p,w).catch(()=>null);TH.set(k,pr);return pr}
async function getIcon(p,big){const k=p+'|'+(big?1:0);if(IC.has(k))return IC.get(k);const pr=window.api.icon(p,big).catch(()=>null);IC.set(k,pr);return pr}
function hydrate(root){if(!root)return;
 root.querySelectorAll('[data-th]:not([data-ok])').forEach(async el=>{el.dataset.ok=1;const p=el.dataset.th,w=+el.dataset.w||240;
  let u=el.dataset.icononly?null:await getThumb(p,w);let cls='tim'+(el.dataset.fit?' fit':'');
  if(!u){u=await getIcon(p,true);cls='ico'}if(!el.isConnected)return;el.classList.remove('skel');el.innerHTML=u?`<img class="${cls}" src="${u}" alt="" draggable="false">`:`<span style="color:var(--mute)">${ic('file',40,1.5)}</span>`});
 root.querySelectorAll('[data-ic]:not([data-ok])').forEach(async el=>{el.dataset.ok=1;const u=await getIcon(el.dataset.ic,false);if(u&&el.isConnected)el.innerHTML=`<img class="ico sm" src="${u}" alt="">`})}
const thEl=(p,w,extra='')=>`<span class="ph skel" data-th="${esc(p)}" data-w="${w}" ${extra}></span>`;
const icEl=p=>`<span class="fti" data-ic="${esc(p)}"></span>`;

/* ---------- rail and navigation ---------- */
function rail(){const it=[['home','home'],['play','play'],['history','hist'],['settings','sliders']];const sc=S.scan&&!S.scan.done;
 $('rail').innerHTML=it.map(([v,i])=>`<button class="rb${S.view===v||(v==='play'&&S.view==='scan')?' on':''}" data-v="${v}" data-tip="${t(v)}" aria-label="${t(v)}">${ic(i,22)}</button>`).join('')+`<div class="spacer"></div><div class="bgring${sc&&S.view!=='scan'?' on':''}" title="${t('scanning')}"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--line)" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-dasharray="25 100.5" transform="rotate(-90 20 20)"><animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="1.2s" repeatCount="indefinite"/></circle></svg></div>`}
function go(v){if(v==='play'&&!Q.length&&!(S.scan&&!S.scan.done)){v='home';openSheet()}
 if(v==='play'&&S.scan&&!S.scan.done)v='scan';
 S.view=v;document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id===v));rail();
 if(v==='home')home();if(v==='scan')scanView();if(v==='play')playView();if(v==='history')histView();if(v==='settings')setView()}
$('rail').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)});

/* ---------- home ---------- */
function rootName(p){const d=DEF.find(x=>x.p===p);return d?t('folders')[d.key]:base(p)}
function rootState(p){const cs=ALL.filter(c=>c.root===p);if(!cs.length)return S.scanned&&S.scanned.includes(p)?'green':'';const left=cs.filter(c=>!c.decided).length;return left?'yellow':'green'}
async function home(){const r0=(S.roots[0]||'C:\\');const drv=DRIVES.find(d=>r0.toUpperCase().startsWith(d.p.toUpperCase()))||DRIVES[0];
 const total=drv?drv.total:0,free=drv?drv.free:0,used=total-free,q=QI.size;const C=2*Math.PI*44,fu=total?used/total:0,fq=total?Math.min(q/total,fu):0;
 const tiles=S.roots.map(p=>{const st=rootState(p),left=ALL.filter(c=>c.root===p&&!c.decided).length;return `<div class="mt ${st}"><span class="dot"></span><b>${st==='green'?ic('check',18):left||'·'}</b><span dir="auto">${esc(rootName(p))}</span><span class="small mute">${st==='green'?t('clean'):st==='yellow'?tf('leftN',{n:left}):t('notScanned')}</span></div>`}).join('');
 const left=Q.length&&S.idx<Q.length;
 $('home').innerHTML=`<div class="home"><div><div class="ringbox"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="50" cy="50" r="44" fill="none" stroke="var(--ink)" stroke-opacity=".82" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C*(fu-fq)} ${C}" transform="rotate(-90 50 50)" style="transition:stroke-dasharray 1s var(--ease)"/>${q>0?`<circle cx="50" cy="50" r="44" fill="none" stroke="var(--acc)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${Math.max(0,C*fq-.01)} ${C}" stroke-dashoffset="${-C*(fu-fq)}" transform="rotate(-90 50 50)"/>`:''}</svg><div class="ringtxt"><b>${(free/1e9).toFixed(1)}</b><span class="mute">${tf('freeOf',{t:fmt(total)})}</span></div></div>
 <div class="legend"><span><i style="background:var(--ink)"></i>${t('used')}</span><span><i style="background:var(--line)"></i>${t('free')}</span>${q?`<span><i style="background:var(--acc)"></i><bdi>${fmt(q)}</bdi> ${t('inq')}</span>`:''}</div></div>
 <div><h1>${S.lang==='he'?'בוא נעשה סדר, בקטנה.':'Let’s tidy up, a little at a time.'}</h1><p class="mute">${S.lang==='he'?'סשן קצר, החלטות מהירות, הכול הפיך.':'Short sessions, quick decisions, everything reversible.'}</p>
 <div class="cta"><button class="btn pri" id="bStart">${ic('play',18,0).replace('fill="none"','fill="currentColor"')}${t('start')}</button>${left?`<button class="btn" id="bRes">${ic('hist',18)}${t('resume')} <span class="mute">${S.idx}/${Q.length}</span></button>`:''}</div>
 ${S.roots.length?`<div class="small mute" style="margin-bottom:8px">${t('cmap')}</div><div class="map">${tiles}</div>`:''}</div></div>`;
 $('bStart').onclick=openSheet;if($('bRes'))$('bRes').onclick=()=>go('play')}

/* ---------- folder picker ---------- */
function openSheet(){const roots=[...new Set([...DEF.map(d=>d.p),...S.roots])];
 if(!Object.keys(S.sel).length)DEF.forEach(d=>{if(d.key==='downloads'||d.key==='desktop')S.sel[d.p]=1});
 $('sbox').innerHTML=`<div class="row" style="justify-content:space-between"><h1 style="margin:0">${t('what')}</h1><button class="ibtn" id="sx" aria-label="Close">${ic('x',18)}</button></div>
 <div class="tiles">${roots.map(p=>`<button class="tile${S.sel[p]?' on':''}" data-s="${esc(p)}"><span class="ti">${ic('folder',20)}</span><span><b dir="auto">${esc(rootName(p))}</b><span class="small mute" dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p)}</span></span></button>`).join('')}<button class="tile addt" id="addF"><span class="ti">${ic('fmove',20)}</span><span><b>${t('addFolder')}</b></span></button></div>
 ${DRIVES.length?`<div class="small mute">${t('drives')}</div><div class="tiles" style="margin-top:8px">${DRIVES.map(d=>`<div class="tile" style="cursor:default"><span class="ti">${ic('drive',20)}</span><span style="flex:1"><b>${esc(d.p)}</b><span class="small mute">${fmt(d.free)} ${t('free').toLowerCase()} / ${fmt(d.total)}</span><div class="bar"><i style="width:${100-d.free/d.total*100}%"></i></div></span></div>`).join('')}</div>`:''}
 <div class="safe">${ic('shield',16)}${t('readOnly')}</div><button class="btn pri" id="sgo" style="width:100%;justify-content:center">${ic('search',18)}${t('scanBtn')}</button>`;
 $('sheet').classList.add('on');$('sx').onclick=closeSheet;
 $('sbox').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const p=b.dataset.s;S.sel[p]=S.sel[p]?0:1;b.classList.toggle('on')});
 $('addF').onclick=async()=>{const ps=await window.api.pickFolders();ps.forEach(p=>{S.sel[p]=1;if(!S.roots.includes(p))S.roots.push(p)});openSheet()};
 $('sgo').onclick=()=>{const roots=Object.keys(S.sel).filter(p=>S.sel[p]);if(!roots.length){toast(t('pickOne'));return}closeSheet();startScan(roots)}}
function closeSheet(){$('sheet').classList.remove('on')}
$('sheet').onclick=e=>{if(e.target===$('sheet'))closeSheet()};

/* ---------- scanning ---------- */
async function startScan(roots){S.roots=[...new Set([...roots,...S.roots.filter(r=>roots.includes(r))])];S.roots=roots;
 await save({roots:S.roots,sel:S.sel});
 S.scan={stage:0,found:0,bytes:0,cur:'',hashed:0,toHash:0,t0:Date.now(),paused:false,done:false};ALL=[];Q=[];S.idx=0;
 await window.api.scan(roots);go('scan')}
window.api.on('scan:progress',m=>{if(!S.scan)return;Object.assign(S.scan,m);if(S.view==='scan')upScan()});
window.api.on('scan:done',m=>{if(!S.scan)return;S.scan.done=true;S.scan.stage=4;ALL=m.cards;ALL.forEach(c=>{if(c.win)c.win0=[...c.win]});S.scanned=[...S.roots];save({scanned:S.scanned});buildSession();sfx(660,.1);
 if(S.view==='scan')scanView();else{toast(tf('foundCards',{n:ALL.length,s:fmt(ALL.reduce((a,c)=>a+sizeOf(c),0))}));rail()}});
window.api.on('scan:error',m=>{toast(m.message||'Error');S.scan=null;go('home')});
window.api.on('scan:cancelled',()=>{S.scan=null;go('home')});
function buildSession(list){const pool=list||ALL.filter(c=>!c.decided);Q=pool.slice(0,S.sessionSize);S.idx=0}
function scanView(){const s=S.scan;if(!s){go('home');return}
 const done=s.done,total=ALL.reduce((a,c)=>a+sizeOf(c),0);
 $('scan').innerHTML=`<div class="scanwrap"><div class="row" style="justify-content:space-between"><h1 id="sh">${done?t('stages')[4]:t('scanning')+'…'}</h1>${done?'':`<div class="row"><button class="ibtn" id="sp" aria-label="Pause">${ic(s.paused?'play':'pause',18)}</button><button class="ibtn" id="sc" aria-label="Cancel">${ic('x',18)}</button></div>`}</div>
 <div class="curpath" id="spath"></div><div class="segs">${[0,1,2,3,4].map(i=>`<div class="sg" id="sg${i}"><i></i></div>`).join('')}</div><div class="stages">${t('stages').map((n,i)=>`<span id="sn${i}">${n}</span>`).join('')}</div>
 <div class="nums"><div class="num"><b id="nf">0</b><span class="small mute">${t('files')}</span></div><div class="num"><b id="ng">0 GB</b><span class="small mute">${t('covered')}</span></div><div class="num"><b id="ne">0s</b><span class="small mute" id="nel">${t('elapsed')}</span></div></div>
 ${done?(ALL.length?`<p class="mute">${tf('foundCards',{n:ALL.length,s:fmt(total)})}</p><button class="btn pri on" id="goPlay">${ic('play',18,0).replace('fill="none"','fill="currentColor"')}${t('goPlay')}</button>`:`<div class="notice">${ic('check',18)}${t('nothing')}</div>`):''}</div>`;
 if(!done){$('sp').onclick=()=>{s.paused=!s.paused;window.api.scanCtl(s.paused?'pause':'resume');$('sp').innerHTML=ic(s.paused?'play':'pause',18)};$('sc').onclick=()=>window.api.scanCtl('cancel')}
 else if($('goPlay'))$('goPlay').onclick=()=>go('play');upScan()}
function upScan(){const s=S.scan;if(!$('nf'))return;const st=s.done?5:s.stage;
 for(let i=0;i<5;i++){const g=$('sg'+i);let w=i<st?1:0;g.classList.toggle('ind',i===st&&(i===0||i===1||i===3));if(i===st&&i===2)w=s.toHash?s.hashed/s.toHash:0;if(i===st&&i===4)w=1;
  g.firstChild.style.width=(g.classList.contains('ind')?40:w*100)+'%';g.classList.toggle('done',i<st);$('sn'+i).classList.toggle('on',i===Math.min(st,4))}
 $('nf').textContent=(s.found||0).toLocaleString();$('ng').textContent=fmt(s.bytes||0);$('ne').textContent=Math.round((Date.now()-s.t0)/1000)+'s';
 $('spath').textContent=s.done?'':(s.cur||'')}
setInterval(()=>{if(S.view==='scan'&&S.scan&&!S.scan.done&&$('ne'))$('ne').textContent=Math.round((Date.now()-S.scan.t0)/1000)+'s'},1000);

/* ---------- play ---------- */
function popHTML(){const lv=Math.floor(S.xp/100)+1;return `<div class="pop" id="pop"><b>${t('lvl')} ${lv}</b> <span class="mute">· ${S.xp%100}/100 XP</span><div class="bar"><i style="width:${S.xp%100}%"></i></div><p class="mute" style="margin:10px 0 0">${t('xpWhat')}</p><ul>${t('unl').map((u,i)=>{const n=[2,3,5,8][i],ok=lv>=n;return `<li class="${ok?'u':''}">${ic(ok?'check':'lock',14)}${t('lvl')} ${n} · ${u}</li>`}).join('')}</ul></div>`}
function playView(){const el=$('play');const done=S.idx>=Q.length;const maybeN=ALL.filter(c=>c.decided==='maybe').length;
 el.innerHTML=`<div class="top"><div class="prog"><div class="bar"><i style="width:${Q.length?S.idx/Q.length*100:0}%;transition:width .5s var(--ease)"></i></div><span>${Math.min(S.idx+1,Q.length)} ${t('session')} ${Q.length}</span></div>
 <div class="ctr"><span class="cc" title="${t('ready')}">${ic('spark',16)}<span id="cb">${fmt(S.bytes)}</span><span class="small mute lbx">${t('ready')}</span></span><button class="cc" id="xpB" title="${t('lvl')}"><b id="cx">${S.xp}</b><span class="small mute">XP</span><span class="lv"><i style="width:${S.xp%100}%"></i></span></button>${popHTML()}<button class="cc" id="maybeB" title="${t('maybe')}" aria-label="${t('maybe')}">${ic('help',16)}<span>${maybeN}</span></button><button class="cc" id="trayB" title="${t('tray')}" aria-label="${t('tray')}">${ic('tray',16)}<span id="cq">${S.quar}</span></button></div></div>
 <div class="stage" id="stage" style="--flow:${S.flow/8}">${done?doneHTML():`<div class="deck" id="deck">${S.idx+2<Q.length?'<div class="ghost g2"></div>':''}${S.idx+1<Q.length?'<div class="ghost"></div>':''}${cardHTML(Q[S.idx])}</div>${peekHTML(Q[S.idx])}`}</div>
 ${done?'':`<div class="acts${S.labels===1||S.dec<5?'':' nolabels'}" id="acts">${actsHTML(Q[S.idx])}<div class="follow">${[['needInfo','info'],['later','clock'],['waiting','hour'],['cancel','x']].map(([k,i])=>`<button class="ab sm" data-f="${k}" style="--c:var(--mute)"><span class="o">${ic(i,20)}</span><span class="lb">${t(k)}</span></button>`).join('')}</div></div>`}`;
 $('xpB').onclick=e=>{e.stopPropagation();$('pop').classList.toggle('on')};
 $('maybeB').onclick=()=>{const m=ALL.filter(c=>c.decided==='maybe');if(!m.length)return;m.forEach(c=>c.decided=null);buildSession(m);playView()};
 $('trayB').onclick=()=>window.api.qOpen();
 if(done){$('bHome').onclick=()=>go('home');const n=$('bNext');if(n)n.onclick=()=>{buildSession();playView()};confetti(110);return}
 bindCard();hydrate(el);fillPeek(Q[S.idx]);checkLock(Q[S.idx])}
function doneHTML(){const left=ALL.filter(c=>!c.decided).length;return `<div class="done"><div class="big">${ic('check',56,2.6)}</div><h1>${t('doneT')}</h1><p class="mute" style="margin:0">${t('doneS')}</p><div class="stats"><span class="cc"><b>${S.dec}</b>&nbsp;<span class="mute">${t('dec')}</span></span><span class="cc">${ic('spark',16)}<b>${fmt(S.bytes)}</b>&nbsp;<span class="mute">${t('ready')}</span></span><span class="cc"><b>${S.xp}</b>&nbsp;<span class="mute">XP</span></span></div><div class="row" style="justify-content:center">${left?`<button class="btn pri" id="bNext">${ic('play',18,0).replace('fill="none"','fill="currentColor"')}${t('nextS')} <span style="opacity:.75">· ${tf('leftAll',{n:left})}</span></button>`:''}<button class="btn${left?'':' pri'}" id="bHome">${ic('home',18)}${t('back')}</button></div></div>`}
function visHTML(c){
 if(isBatch(c)){const show=c.items.slice(0,c.items.length>6?5:6);return `<div class="mosaic">${show.map(x=>`<div>${x.isDir?`<span class="ph" data-th="${esc(x.p)}" data-w="200" data-icononly="1"></span>`:thEl(x.p,220)}</div>`).join('')}${c.items.length>6?`<div class="more">+${c.items.length-5}</div>`:''}</div>`}
 if(isGroup(c))return `<div class="vlist">${c.items.map((v,i)=>`<div class="vrow${c.win.includes(i)?' win':''}" data-w="${i}"><span class="fi" data-ic="${esc(v.p)}"></span><span><b dir="auto">${esc(v.name)}</b><span class="delta">${v.isDir?tf('filesN',{n:v.count})+' · ':''}${v.uniq>0?tf('uniqN',{n:v.uniq}):v.isDir?t('nothingUniq'):''}</span></span><span class="r">${dt(v.mtime)}<br>${fmt(v.size)}</span><span class="st">${ic('star',13,2.4)}</span></div>`).join('')}</div>`;
 const m=c.items[0];return `<div class="bigprev">${thEl(m.p,480,'data-fit="1"')}</div>`}
function cardHTML(c){const m=main(c);const s=sugOf(c);
 return `<div class="card t-${tierOf(c)} enter" id="card">${multi(c)?`<span class="badge">${c.items.length} ${isGroup(c)?(S.lang==='he'?'גרסאות':'versions'):(S.lang==='he'?'פריטים':'items')}</span>`:''}
 <div class="ctools">${multi(c)?`<button data-x="cmp" aria-label="${t('compare')}" title="${t('compare')} (C)">${ic('grid',18)}</button>`:''}<button data-x="info" aria-label="${t('info')}" title="${t('info')} (I)">${ic('info',18)}</button><button data-x="prev" class="${S.peek?'on':''}" aria-label="${t('preview')}" title="${t('preview')} (Space)">${ic('eye',18)}</button></div>
 <div class="cvis">${visHTML(c)}</div><div class="cbody"><div class="crow"><span class="crowl">${isBatch(c)?'':icEl(m.p)}<span class="cname" dir="auto">${esc(nameOf(c))}</span></span><span class="csize" id="csz">${fmt(sizeOf(c))}</span></div>
 <div class="cnote">${ic(tierOf(c)==='warn'?'info':'shield',15)}<span>${esc(noteOf(c))}</span></div>${s?`<div class="csug">${ic('spark',14)}${t('sug')} ${esc(sugText(c))}</div>`:''}
 <div class="cfoot"><span class="small mute" dir="ltr" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(dirOf(m.p))}</span><span class="row" style="gap:6px;flex-wrap:nowrap">${isBatch(c)?'':`<button class="ibtn" data-x="open" title="${t('open')} (O)" aria-label="${t('open')}">${ic('ext',17)}</button>`}<button class="ibtn" data-x="show" title="${t('showIn')} (E)" aria-label="${t('showIn')}">${ic('folder',17)}</button></span></div></div>
 <div class="hint k">${ic('check',34,2.6)}</div><div class="hint b">${ic('tray',32,2.2)}</div><div class="hint d">${ic('help',32,2.2)}</div></div>`}
function actsHTML(c){const s=sugOf(c);const B=(a,icn,sm)=>{const lab=a==='keep'&&isBatch(c)?t('skip'):t(a);return `<button class="ab${sm?' sm':''}${s===a?' sug':''}" data-a="${a}" style="--c:${COL[a]}" aria-label="${lab}"><span class="o">${ic(icn,sm?22:26,2.2)}</span><span class="lb">${lab}</span></button>`};
 return B('bin','tray')+B('notsure','help',1)+(c.dest?B('move','fmove',1):'')+B('keep','check')}

/* ---------- preview panel ---------- */
function peekHTML(c){const m=main(c);return `<aside class="peek${S.peek?' on':''}" id="peek"><div class="pk"><div class="pkh"><span class="appc">${isBatch(c)?`<i>${ic('copy',15)}</i>`:icEl(m.p)}<span style="overflow:hidden;text-overflow:ellipsis" dir="auto">${esc(isBatch(c)?nameOf(c):m.name)}</span></span><button class="ibtn" id="pkx" aria-label="Close">${ic('x',16)}</button></div><div class="pkv" id="pkv"></div><div class="pkm" id="pkm"></div><div class="pkf">${isBatch(c)?'':`<button class="btn pri" data-x="open">${ic('ext',16)}${t('open')}</button>`}<button class="btn" data-x="show">${ic('folder',16)}${t('showIn')}</button></div></div></aside>`}
async function fillPeek(c){const v=$('pkv'),mm=$('pkm');if(!v||!c)return;const m=main(c);
 const meta=[[t('where'),`<span dir="ltr">${esc(dirOf(m.p))}</span>`],[t('size'),fmt(isBatch(c)?sizeOf(c):m.size||0)],[t('modified'),dt(m.mtime)],[t('type'),m.isDir?t('folder'):(extOf(m.name).toUpperCase()||'—')]];
 mm.innerHTML=meta.map(([a,b])=>`<p><span>${a}</span><span>${b}</span></p>`).join('');
 if(!S.peek)return;
 if(isBatch(c)){v.innerHTML=`<div class="rows">${c.items.slice(0,200).map((x,i)=>`<div class="rw"><span class="th">${x.isDir?`<span data-ic="${esc(x.p)}"></span>`:thEl(x.p,90)}</span><span><b dir="auto">${esc(x.name)}</b><small dir="ltr">${x.keeper?esc(t('sameAs')+' '+x.keeper):esc(dirOf(x.p))}</small></span><span class="small mute">${fmt(x.size)}</span></div>`).join('')}</div>`;hydrate(v);return}
 if(m.isDir){v.innerHTML='<div class="rows"></div>';const list=await window.api.list(m.p);if(!v.isConnected)return;v.firstChild.innerHTML=list.map(x=>`<div class="rw"><span class="th"><span data-ic="${esc(x.p)}"></span></span><span><b dir="auto">${esc(x.name)}</b></span><span class="small mute">${x.isDir?'':fmt(x.size)}</span></div>`).join('');hydrate(v);return}
 if(TEXT.has(extOf(m.name))){const tx=await window.api.text(m.p);if(!v.isConnected)return;v.innerHTML=`<div class="logv">${esc(tx||'')}</div>`;return}
 v.innerHTML=`<div class="bigprev" style="padding:10px">${thEl(m.p,800,'data-fit="1"')}</div>`;hydrate(v)}
function togglePeek(){S.peek=!S.peek;const p=$('peek');if(p)p.classList.toggle('on',S.peek);document.querySelectorAll('[data-x=prev]').forEach(e=>e.classList.toggle('on',S.peek));if(S.peek)fillPeek(Q[S.idx]);sfx(S.peek?560:480,.05)}
async function checkLock(c){if(!c||c.k!=='file'||c.items[0].isDir)return;const l=await window.api.inUse(c.items[0].p);if(!l||Q[S.idx]!==c)return;c.locked=true;
 const card=$('card');if(card&&!card.querySelector('.badge.warn'))card.insertAdjacentHTML('afterbegin',`<span class="badge warn">${ic('plug',14)}${t('lockedB')}</span>`)}

/* ---------- open, show, away ---------- */
async function openFile(p){const r=await window.api.open(p);if(r)toast(t('openFail'))}
window.api.on('app:back',()=>{toast(t('welcome'));const c=$('card');if(c){c.classList.remove('enter');void c.offsetWidth;c.classList.add('enter')}});

/* ---------- drag and decide ---------- */
let drag=null,busy=false;
function bindCard(){const card=$('card'),c=Q[S.idx];if(!card)return;card._tx=0;card._ty=0;
 card.addEventListener('animationend',()=>card.classList.remove('enter','shake'));
 $('stage').querySelectorAll('[data-x]').forEach(b=>b.onclick=e=>{e.stopPropagation();const x=b.dataset.x,m=main(c);
  if(x==='info')card.classList.toggle('det');else if(x==='prev')togglePeek();else if(x==='open')openFile(m.p);else if(x==='show')window.api.show(m.p);else if(x==='cmp')openCmp()});
 if($('pkx'))$('pkx').onclick=togglePeek;
 card.querySelectorAll('[data-w]').forEach(w=>w.onclick=e=>{e.stopPropagation();const i=+w.dataset.w;const k=c.win.indexOf(i);if(k>=0)c.win.splice(k,1);else c.win.push(i);w.classList.toggle('win');$('csz').textContent=fmt(sizeOf(c));sfx(660,.06);if(S.peek)fillPeek(c)});
 card.addEventListener('pointerdown',e=>{if(busy||e.target.closest('button,[data-w]')||e.button>0)return;drag={x:e.clientX,y:e.clientY,dx:0,dy:0};card.setPointerCapture(e.pointerId);card.style.transition='none'});
 card.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dx=dx;drag.dy=dy;card._tx=dx;card._ty=dy;card.style.transform=`translate(${dx}px,${dy}px) rotate(${dx*.05}deg)`;
  const k=Math.max(0,Math.min(1,dx*dirF()/110)),b=Math.max(0,Math.min(1,-dx*dirF()/110)),d=Math.abs(dy)>Math.abs(dx)?Math.max(0,Math.min(1,dy/110)):0;hint(card,'.k',k);hint(card,'.b',b);hint(card,'.d',d)});
 const end=()=>{if(!drag)return;const {dx,dy}=drag;drag=null;card.style.transition='';hint(card,'.k',0);hint(card,'.b',0);hint(card,'.d',0);
  if(dx*dirF()>100)act('keep');else if(-dx*dirF()>100)act('bin');else if(dy>100&&Math.abs(dy)>Math.abs(dx)){spring(card);act('notsure')}else spring(card)};
 card.addEventListener('pointerup',end);card.addEventListener('pointercancel',end);
 $('acts').querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b.dataset.a));
 $('acts').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{$('play').classList.remove('asking');const f=b.dataset.f;if(f==='needInfo'){if(!S.peek)togglePeek();card.classList.add('det')}else if(f!=='cancel')commit('notsure')})}
function hint(card,s,v){const h=card.querySelector('.hint'+s);if(h){h.style.opacity=v;h.style.transform=`scale(${.7+v*.3})`}}
function spring(card){card._tx=0;card._ty=0;card.style.transform=''}
function act(a){if(busy||S.idx>=Q.length)return;const c=Q[S.idx];const card=$('card');
 if((a==='bin'||a==='move')&&c.locked){spring(card);card.classList.add('shake');toast(t('locked'));sfx(180,.12,'square');return}
 if(a==='move'&&!c.dest)return;
 if(a==='bin'&&isGroup(c)&&c.win.length===c.items.length){a='keep'}
 if(a==='notsure'){$('play').classList.add('asking');$('acts').classList.remove('nolabels');sfx(440,.05);return}
 commit(a)}
function pathsFor(c,a){if(a==='keep'||a==='notsure')return [];if(c.k==='file')return [c.items[0].p];const k=kept(c);return c.items.filter((_,i)=>!k.includes(i)).map(x=>x.p)}
async function commit(a){const c=Q[S.idx];const card=$('card');busy=true;const grp=isGroup(c)&&a==='bin';
 const paths=pathsFor(c,a);
 const fsP=paths.length?window.api.apply({action:a==='move'?'move':'quarantine',paths,dest:c.dest}):Promise.resolve({done:[],skipped:[]});
 const xp=isGroup(c)?25:isBatch(c)?15:10;
 const now=Date.now();S.flow=now-S.last<6000?Math.min(8,S.flow+1):1;S.last=now;$('stage').style.setProperty('--flow',S.flow/8);
 const target=a==='bin'?$('trayB'):a==='notsure'?$('maybeB'):null;
 sfx({keep:620,bin:330,move:520,notsure:440}[a]*(1+S.flow*.025),.09);
 if(grp)card.querySelectorAll('[data-w]').forEach(w=>{if(!c.win.includes(+w.dataset.w))w.classList.add('lose')});
 await new Promise(r=>setTimeout(r,grp?330:0));
 const r=card.getBoundingClientRect();let tf;
 if(target&&!grp){const g=target.getBoundingClientRect();tf=`translate(${card._tx+(g.left+g.width/2)-(r.left+r.width/2)}px,${card._ty+(g.top+g.height/2)-(r.top+r.height/2)}px) scale(.06) rotate(${dirF()*-14}deg)`}
 else if(a==='move')tf=`translate(${card._tx}px,${card._ty-innerHeight*.7}px) scale(.5) rotate(${dirF()*8}deg)`;
 else tf=`translate(${dirF()*innerWidth*.75}px,${card._ty-30}px) rotate(${dirF()*22}deg)`;
 card.style.transition='transform .5s var(--fly),opacity .5s';card.style.transform=tf;card.style.opacity=a==='keep'||grp||a==='move'?'0':'.3';
 const [res]=await Promise.all([fsP,new Promise(r=>setTimeout(r,a==='keep'?260:470))]);
 const doneN=res.done.length,skipN=res.skipped.length;
 if(paths.length&&!doneN){busy=false;playView();toast(tf2('skipped',{n:skipN}));sfx(180,.12,'square');return}
 const bytes=res.done.reduce((s,x)=>s+(x.size||0),0);
 if(target){const g=target.getBoundingClientRect();burst(g.left+g.width/2,g.top+g.height/2,HEX[a],a==='notsure'?10:18);target.classList.remove('bump');void target.offsetWidth;target.classList.add('bump')}else burst(r.left+r.width/2,r.top+r.height/2,HEX[a],22);
 const ob=S.bytes,ox=S.xp;if(a==='bin')S.bytes+=bytes;S.xp+=xp;S.dec++;if(a==='bin')S.quar+=doneN;
 c.decided=a==='notsure'?'maybe':a;
 const h={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),a,label:nameOf(c),p:main(c).p,bytes,xp,done:res.done,cid:c.id,undone:false};
 S.hist.push(h);if(S.hist.length>400)S.hist=S.hist.slice(-400);save({hist:S.hist,xp:S.xp});
 const lvUp=Math.floor(S.xp/100)>Math.floor(ox/100);S.idx++;busy=false;
 let msg=a==='bin'?t('mQ')+' · '+fmt(bytes):a==='keep'?t('mK'):a==='notsure'?t('mM'):t('mMv')+' Pictures\\Screenshots';if(skipN)msg+=' · '+tf2('skipped',{n:skipN});
 playView();roll($('cb'),ob,S.bytes,fmt);roll($('cx'),ox,S.xp,v=>Math.round(v));toast(msg,{undo:h.id});
 if(S.idx>=Q.length){sfx(523,.12);setTimeout(()=>sfx(659,.12),110);setTimeout(()=>sfx(784,.25),220)}else if(lvUp)confetti(50);
 window.api.qInfo().then(q=>QI=q)}
const tf2=tf;
async function undoEntry(h){if(!h||h.undone)return;h.undone=true;
 if(h.done&&h.done.length)await window.api.undo(h.done);
 S.xp=Math.max(0,S.xp-(h.xp||0));if(h.a==='bin'){S.bytes=Math.max(0,S.bytes-(h.bytes||0));S.quar=Math.max(0,S.quar-(h.done||[]).length)}S.dec=Math.max(0,S.dec-1);
 save({hist:S.hist,xp:S.xp});toast(t('mR'));sfx(500,.08);QI=await window.api.qInfo();
 const c=ALL.find(x=>x.id===h.cid);
 if(c&&main(c).p===h.p){c.decided=null;c.locked=false;const pos=Q.indexOf(c);if(pos>=0){Q.splice(pos,1);if(pos<S.idx)S.idx--}Q.splice(S.idx,0,c);
  if(S.view==='play'){playView();const card=$('card');if(card){card.classList.remove('enter');card.style.transition='none';card.style.transform='scale(.06)';card.style.opacity='0';void card.offsetWidth;card.style.transition='transform .5s var(--ease),opacity .4s';card.style.transform='';card.style.opacity='1'}}}
 if(S.view==='history')histView();else if(S.view==='home')home()}
function undoLast(){const h=[...S.hist].reverse().find(x=>!x.undone);if(h&&!busy)undoEntry(h)}
function roll(el,a,b,f){if(!el||a===b)return;const t0=performance.now(),d=600;const step=n=>{const k=Math.min(1,(n-t0)/d),e=1-Math.pow(1-k,3);el.textContent=f(a+(b-a)*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
document.addEventListener('click',e=>{const p=$('pop');if(p&&p.classList.contains('on')&&!e.target.closest('#pop'))p.classList.remove('on')});

/* ---------- compare window ---------- */
let CM=null;
function openCmp(){const c=Q[S.idx];if(!c||!multi(c))return;const keep=c.items.map((_,i)=>kept(c).includes(i));CM={c,keep,i:0};$('cmp').classList.add('on');renderCmp(true);sfx(560,.06)}
function closeCmp(){$('cmp').classList.remove('on');CM=null}
function renderCmp(anim){const {c,keep,i}=CM;const it=c.items;const kN=keep.filter(Boolean).length;const qB=it.reduce((a,x,j)=>a+(keep[j]?0:(x.size||0)),0);const x=it[i];
 $('cmph').innerHTML=`<b dir="auto">${esc(nameOf(c))}</b><button class="qa" data-q="all" style="--c:var(--ok)">${ic('check',16)}${t('keepAll')}</button><button class="qa" data-q="none" style="--c:var(--bad)">${ic('tray',16)}${t('quarAll')}</button>${isGroup(c)?`<button class="qa" data-q="best" style="--c:var(--acc)">${ic('star',16)}${t('keepBest')}</button>`:''}<span class="grow"></span><span class="small mute">${kN} ${t('keeping')} · ${it.length-kN} ${t('toQ')} · ${fmt(qB)}</span><button class="btn pri" id="cmpa" style="height:44px">${ic('check',18)}${t('apply')}</button><button class="ibtn" id="cmpx" aria-label="Close">${ic('x',18)}</button>`;
 const big=$('cmpbig');big.className='cmpbig '+(keep[i]?'k':'q')+(anim?' anim':'');
 if(x.isDir){big.innerHTML='<div class="rows" style="align-self:start;max-height:100%;overflow:auto"></div>';window.api.list(x.p).then(l=>{if(!CM||CM.i!==i)return;big.firstChild.innerHTML=l.map(y=>`<div class="rw"><span class="th"><span data-ic="${esc(y.p)}"></span></span><span><b dir="auto">${esc(y.name)}</b></span><span class="small mute">${y.isDir?'':fmt(y.size)}</span></div>`).join('');hydrate(big)})}
 else{big.innerHTML=`<div class="bigprev">${thEl(x.p,1000,'data-fit="1"')}</div>`;hydrate(big)}
 const sub=x.keeper?t('sameAs')+' '+x.keeper:[dt(x.mtime),x.isDir?tf('filesN',{n:x.count||0}):'',fmt(x.size||0),x.uniq>0?tf('uniqN',{n:x.uniq}):''].filter(Boolean).join(' · ');
 $('cmpi').innerHTML=`<span class="nm"><b dir="auto">${esc(x.name)}</b><span dir="auto">${esc(sub)} · ${i+1}/${it.length}</span></span><span class="kq"><button data-s="o" title="${t('open')}">${ic('ext',18)}</button><button data-s="e" title="${t('showIn')}">${ic('folder',18)}</button><button data-s="k" class="${keep[i]?'on':''}">${ic('check',18)}${t('keep')} <kbd>K</kbd></button><button data-s="q" class="${keep[i]?'':'on'}">${ic('tray',18)}${t('bin')} <kbd>Q</kbd></button></span>`;
 $('strip').innerHTML=it.slice(0,300).map((y,j)=>`<button class="sti${j===i?' on':''}${keep[j]?'':' q'}" data-j="${j}">${y.isDir?`<span data-ic="${esc(y.p)}"></span>`:thEl(y.p,200)}<span class="nmx" dir="auto">${esc(y.name)}</span><span class="sb" id="sb${j}">${ic(keep[j]?'check':'tray',12,2.6)}</span></button>`).join('');
 hydrate($('strip'));
 $('cmpp').innerHTML=ic(rtl()?'cr':'cl',22);$('cmpn').innerHTML=ic(rtl()?'cl':'cr',22);
 $('cmph').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{CM.keep=CM.keep.map((_,j)=>b.dataset.q==='all'?true:b.dataset.q==='none'?false:c.win0.includes(j));sfx(b.dataset.q==='none'?330:620,.08);renderCmp()});
 $('cmpa').onclick=applyCmp;$('cmpx').onclick=closeCmp;
 $('cmpi').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=b.dataset.s;if(s==='o')openFile(x.p);else if(s==='e')window.api.show(x.p);else setCmp(s==='k')});
 $('strip').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{CM.i=+b.dataset.j;renderCmp(true)});
 const on=$('strip').querySelector('.on');if(on)on.scrollIntoView({block:'nearest',inline:'nearest'})}
function setCmp(k){if(CM.keep[CM.i]===k)return;CM.keep[CM.i]=k;sfx(k?620:330,.06);renderCmp();const b=$('sb'+CM.i);if(b)b.classList.add('pop')}
function navCmp(d){const n=CM.c.items.length;CM.i=(CM.i+d+n)%n;renderCmp(true)}
function applyCmp(){const {c,keep}=CM;const k=keep.map((v,j)=>v?j:-1).filter(j=>j>=0);if(isGroup(c))c.win=k;else c.kc=k;closeCmp();
 if(k.length===c.items.length){playView();commit('keep');return}playView();commit('bin')}
$('cmpp').onclick=()=>navCmp(rtl()?1:-1);$('cmpn').onclick=()=>navCmp(rtl()?-1:1);

/* ---------- history ---------- */
const AI={keep:'check',bin:'tray',notsure:'help',move:'fmove'};
function histView(){const h=[...S.hist].reverse();
 $('history').innerHTML=`<div class="wrap"><h1>${t('history')}</h1>${h.length?`<div class="hl">${h.map(x=>{const m=Math.floor((Date.now()-x.t)/60000);const when=x.undone?t('undone'):m<1?t('now'):m<60?m+' '+t('min'):m<1440?Math.floor(m/60)+' '+t('hr'):dt(x.t);const canUndo=!x.undone;
  return `<div class="hi${x.undone?' undone':''}"><span class="ic" style="--c:${COL[x.a]}">${ic(AI[x.a],18)}</span><span class="nm"><bdi>${esc(x.label)}</bdi><br><span class="small mute">${t(x.a)}${x.bytes?' · '+fmt(x.bytes):''}${x.done&&x.done.length>1?' · '+x.done.length:''}</span></span><span class="small mute">${when}</span>${canUndo?`<button class="ibtn" data-h="${x.id}" aria-label="${t('undo')}" title="${t('undo')}">${ic('undo',18)}</button>`:'<span></span>'}</div>`}).join('')}</div>`:`<div class="empty">${ic('hist',40,1.6)}<span>${t('empty')}</span></div>`}</div>`;
 $('history').querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>undoEntry(S.hist.find(x=>x.id===b.dataset.h)))}

/* ---------- settings ---------- */
const CATI=['globe','search','shield','palette'];let UPD='';
async function setView(){const seg=(id,opts,val)=>`<div class="seg" data-k="${id}">${opts.map((o,i)=>`<button class="${val===i?'on':''}" data-i="${i}">${o}</button>`).join('')}</div>`;
 const ver=await window.api.version();QI=await window.api.qInfo();
 const pages={0:`<div class="opt"><span>${t('lang')}</span>${seg('lang',['English','עברית'],S.lang==='he'?1:0)}</div><div class="opt"><span>${t('version')} ${esc(ver)}</span><div class="upd"><button class="btn" id="updB">${ic('undo',16)}${t('checkUpd')}</button><span class="small mute" id="updS">${esc(UPD)}</span></div></div>`,
 1:`<div class="opt"><span>${t('scanFolders')}</span>${S.roots.length?S.roots.map(p=>`<div class="tile" style="cursor:default"><span class="ti">${ic('folder',18)}</span><span style="min-width:0"><b dir="auto">${esc(rootName(p))}</b><span class="small mute" dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p)}</span></span><button class="x" data-rm="${esc(p)}" aria-label="Remove">${ic('x',15)}</button></div>`).join(''):''}<button class="btn" id="addR">${ic('fmove',16)}${t('addFolder')}</button></div><div class="opt"><span>${t('sessionLen')}</span>${seg('sessionSize',['10','25','50'],[10,25,50].indexOf(S.sessionSize))}</div>`,
 2:`<div class="opt"><span>${tf('qInfo',{n:QI.n,s:fmt(QI.size)})}</span><div class="row"><button class="btn" id="qO">${ic('folder',16)}${t('qOpen')}</button><button class="btn" id="qE">${ic('x',16)}${t('qEmpty')}</button></div></div>`,
 3:`<div class="opt"><span>${t('effects')}</span>${seg('fx',t('fxo'),S.fx)}</div><div class="opt"><span>${t('labels')}</span>${seg('labels',t('labo'),S.labels)}</div><div class="row" style="justify-content:space-between"><span>${t('sound')}</span><button class="sw${S.sound?' on':''}" data-t="sound" aria-label="${t('sound')}"></button></div><div class="row" style="justify-content:space-between"><span>${t('rmo')}</span><button class="sw${S.rm?' on':''}" data-t="rm" aria-label="${t('rmo')}"></button></div>`};
 $('settings').innerHTML=`<div class="wrap"><h1>${t('settings')}</h1><div class="sets"><div class="cats">${t('cats').map((n,i)=>`<button class="cat${S.cat===i?' on':''}" data-c="${i}">${ic(CATI[i],19)}<span>${n}</span></button>`).join('')}</div><div class="page"><b>${t('cats')[S.cat]}</b>${pages[S.cat]}</div></div></div>`;
 const P=$('settings');P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{S.cat=+b.dataset.c;setView()});
 P.querySelectorAll('.seg[data-k]').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=s.dataset.k,i=+b.dataset.i;if(k==='lang')setLang(i?'he':'en');else{S[k]=k==='sessionSize'?[10,25,50][i]:i;save({[k]:S[k]});setView()}}));
 P.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;S[k]=!S[k];save({[k]:S[k]});document.documentElement.classList.toggle('rm',S.rm);setView()});
 P.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{S.roots=S.roots.filter(r=>r!==b.dataset.rm);delete S.sel[b.dataset.rm];save({roots:S.roots,sel:S.sel});setView()});
 if($('addR'))$('addR').onclick=async()=>{const ps=await window.api.pickFolders();ps.forEach(p=>{if(!S.roots.includes(p))S.roots.push(p);S.sel[p]=1});save({roots:S.roots,sel:S.sel});setView()};
 if($('updB'))$('updB').onclick=()=>{UPD='…';$('updS').textContent=UPD;window.api.checkUpdate()};
 if($('qO'))$('qO').onclick=()=>window.api.qOpen();
 if($('qE'))$('qE').onclick=async()=>{const r=await window.api.qEmpty(30,{title:t('qTitle'),msg:t('qMsg'),detail:t('qDetail'),del:t('qDel'),cancel:t('cancel')});if(r.none)toast(t('qNone'));else if(r.removed)toast(tf('qDone',{n:r.removed}));setView()}}
function setLang(l){S.lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='he'?'rtl':'ltr';$('tund').setAttribute('aria-label',t('undo'));save({lang:l});go(S.view)}
window.api.on('upd',u=>{const m={none:t('updNone'),available:tf('updAvail',{v:u.v}),progress:tf('updProg',{p:u.p}),ready:tf('updReady',{v:u.v}),error:tf('updErr',{m:u.m}),dev:t('updDev')}[u.s]||'';UPD=m;if($('updS'))$('updS').textContent=m;
 if(u.s==='ready')toast(m,{action:{label:t('restart'),fn:()=>window.api.installUpdate()},stay:true})});

/* ---------- toast ---------- */
let tT;function toast(m,o={}){$('tmsg').textContent=m;$('tund').style.display=o.undo?'grid':'none';$('tund').dataset.h=o.undo||'';
 const a=$('tact');if(o.action){a.style.display='grid';a.textContent=o.action.label;a.onclick=()=>{$('toast').classList.remove('on');o.action.fn()}}else a.style.display='none';
 $('toast').classList.add('on');clearTimeout(tT);if(!o.stay)tT=setTimeout(()=>$('toast').classList.remove('on'),5000)}
$('tund').innerHTML=ic('undo',18);$('tund').onclick=()=>{$('toast').classList.remove('on');const h=S.hist.find(x=>x.id===$('tund').dataset.h);if(h)undoEntry(h)};

/* ---------- particles and sound ---------- */
const cv=$('fx'),cx=cv.getContext('2d');let P=[],raf=0;
function size(){const d=devicePixelRatio||1;cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}size();addEventListener('resize',size);
const fxOn=()=>S.fx>0&&!S.rm&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(x,y,col,n){if(!fxOn())return;n=Math.round(n*(S.fx===2?1.8:1)*(1+S.flow*.08));for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=1.5+Math.random()*3.5;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:.08,l:1,d:.022+Math.random()*.02,r:1.5+Math.random()*2.5,c:col})}run()}
function confetti(n){if(!fxOn())return;const cs=['#4f86ff','#27b46a','#e39a2d','#ea5656','#ffffff'];n=S.fx===2?n*1.6:n;for(let i=0;i<n;i++)P.push({x:innerWidth*(.2+Math.random()*.6),y:-10-Math.random()*80,vx:(Math.random()-.5)*3,vy:2+Math.random()*3,g:.05,l:1,d:.006+Math.random()*.006,r:3+Math.random()*3,c:cs[i%5],sq:1,a:Math.random()*6,va:(Math.random()-.5)*.3});run()}
function run(){if(raf)return;const f=()=>{cx.clearRect(0,0,innerWidth,innerHeight);P=P.filter(p=>p.l>0);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.985;p.l-=p.d;cx.globalAlpha=Math.max(0,p.l);cx.fillStyle=p.c;if(p.sq){p.a+=p.va;cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.fillRect(-p.r,-p.r/2,p.r*2,p.r);cx.restore()}else{cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}}cx.globalAlpha=1;raf=P.length?requestAnimationFrame(f):0};raf=requestAnimationFrame(f)}
let ac=null;function sfx(f,d,type='sine'){if(!S.sound)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f*(.97+Math.random()*.06);g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(type==='square'?.03:.08,ac.currentTime+.01);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d+.12);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d+.15)}catch(e){}}

/* ---------- keyboard ---------- */
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undoLast();return}
 if(CM){const f=rtl()?-1:1;if(e.key==='Escape')closeCmp();else if(e.key==='ArrowRight')navCmp(f);else if(e.key==='ArrowLeft')navCmp(-f);else if(e.key.toLowerCase()==='k')setCmp(true);else if(e.key.toLowerCase()==='q'||e.key==='Delete')setCmp(false);else if(e.key==='Enter')applyCmp();else return;e.preventDefault();return}
 if(e.key==='Escape'){if(S.peek&&S.view==='play'){togglePeek();return}closeSheet();$('play').classList.remove('asking');return}
 if(S.view!=='play'||S.idx>=Q.length||$('sheet').classList.contains('on'))return;
 const c=Q[S.idx];const fwd=rtl()?'ArrowLeft':'ArrowRight',bk=rtl()?'ArrowRight':'ArrowLeft';const k=e.key.toLowerCase();
 if(e.key===fwd)act('keep');else if(e.key===bk)act('bin');else if(e.key==='ArrowDown'){e.preventDefault();act('notsure')}
 else if(e.key===' '){e.preventDefault();togglePeek()}else if(k==='o'&&!isBatch(c))openFile(main(c).p);else if(k==='e')window.api.show(main(c).p);else if(k==='i')$('card')?.classList.toggle('det');else if(k==='m')act('move');else if(k==='c')openCmp();else if(e.key==='Enter'){const s=sugOf(c);if(s)act(s)}});

/* ---------- start ---------- */
(async()=>{const st=await window.api.getSettings();Object.assign(S,{lang:st.lang||((navigator.language||'').startsWith('he')?'he':'en'),fx:st.fx??1,sound:st.sound??true,labels:st.labels??0,rm:!!st.rm,sessionSize:st.sessionSize||25,roots:st.roots||[],sel:st.sel||{},xp:st.xp||0,hist:st.hist||[],scanned:st.scanned||[]});
 document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='he'?'rtl':'ltr';document.documentElement.classList.toggle('rm',S.rm);
 [DEF,DRIVES,QI]=await Promise.all([window.api.defaultFolders(),window.api.drives(),window.api.qInfo()]);
 const mq=matchMedia('(prefers-color-scheme: dark)');window.api.setTheme(mq.matches);mq.addEventListener('change',e=>window.api.setTheme(e.matches));
 go('home')})();
}
