'use strict';
{
const I={check:'<path d="M20 6 9 17l-5-5"/>',tray:'<path d="M4 13h4l2 3h4l2-3h4"/><path d="M4 13v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5l-2.5-6"/><path d="M6.5 7 4 13"/><path d="M12 3v8"/><path d="m8.5 7.5 3.5 3.5 3.5-3.5"/>',help:'<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',box:'<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',star:'<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2L7 14.1 2 9.3l6.9-1z"/>',fmove:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/><path d="M9 13h6"/><path d="m12.5 10 3 3-3 3"/>',folder:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2z"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',info:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',plug:'<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8z"/>',spark:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',home:'<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',play:'<path d="M6 4l14 8-14 8z"/>',hist:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',pause:'<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',hour:'<path d="M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4A2 2 0 0 0 17 6.2V2"/>',drive:'<path d="M22 12H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z"/><path d="M6 16h.01M10 16h.01"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',copy:'<rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',palette:'<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.9-4.5-8.6-10-8.6z"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',db:'<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',layers:'<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',cl:'<path d="m15 18-6-6 6-6"/>',cr:'<path d="m9 18 6-6-6-6"/>',film:'<rect x="2" y="2" width="20" height="20" rx="2.2"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',game:'<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect x="2" y="6" width="20" height="12" rx="6"/>',ext:'<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',music:'<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',text:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'};
I.mic='<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/>';
const ic=(n,s=22,w=2)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

const T={en:{ai:'Assistant',fix:'Fix names',clear:'Clear',nHeb:'{n} broken Hebrew names',nHeb1:'1 broken Hebrew name',nCache:'{a} cache',nPhotos:'{n} photos of one moment',
oHeb:'These names turned into gibberish (wrong encoding). The fixed names are shown on the card.',oCache:'Rebuilds itself automatically. Clearing it can’t be undone, and that’s fine: nothing of yours is in it.',oCacheMc:'Old logs and crash reports. Your worlds and saves are never touched.',oCacheRun:'Couldn’t close {a}. Close it fully (also its icon near the clock), then try again — or skip this card.',
oPhotos:'{a} is the sharpest.',oBlurry:'{n} blurry.',oSens:'Looks like a private document (ID, bank, passwords…). Keep these together in Documents\\Private.',
sFix:'fix the names',sClear:'clear it',noUndo:'can’t be undone',cleared:'Cleared',closeFirst:'Close {a} first',
aiHi:'What should we tidy up?',aiSub:'I see names, sizes, dates and folders, never what’s inside your files. Nothing changes until you approve it.',
aiChips:['What’s taking the most space?','Show all my Premiere Pro projects','Big files I haven’t touched in 2 years','Organize my Downloads folder'],
aiPh:'What should I do?',aiNoKey:'Add your Claude API key to use the assistant.',aiAddKey:'Add API key',aiNoScan:'Scan your folders first so I know what’s there.',aiNew:'New chat',recent:'Recent requests',micT:'Speak instead of typing (Windows voice typing, Win+H)',micFail:'Couldn’t start voice typing. Press Win+H in the box instead.',seeing:'Sees',
tSearch:'Searching files…',tSum:'Looking at what takes space…',tList:'Opening the folder…',tRel:'Reading the project and finding related files…',tAsk:'Asking you…',tPlan:'Preparing a plan…',
showAll:'Show all {n}',filesTotal:'{n} files · {s}',cont:'Continue',approve:'Approve {n}',selAll:'All',selNone:'None',planDone:'Done: {n} changes',planFail:'{n} couldn’t be done',planCancel:'Not approved',chosen:'You chose: {a}',
aCreate:'New folder',aMove:'Move',aRename:'Rename',aQuar:'Quarantine',
aiKey:'Claude API key',aiKeyOk:'Key saved on this PC (encrypted).',aiKeyBad:'That doesn’t look like a Claude API key (starts with sk-ant-).',aiKeyEnc:'Windows encryption isn’t available, so the key can’t be stored safely.',save:'Save',remove:'Remove',getKey:'Get a key at console.anthropic.com',
aiModel:'Model',aiModels:['Haiku · fastest','Sonnet · balanced','Opus · smartest'],aiUsage:'Used so far: {i} input · {o} output tokens',aiPrivacy:'Only file names, sizes, dates and folders are sent. Never file contents. Files that look private are never sent.',
dropzone:'Drop zone',dropHint:'A small circle that stays on top. Drop files on it and it moves them where they belong.',home:'Home',play:'Play',history:'History',settings:'Settings',free:'Free',used:'Used',freeOf:'GB free of {t}',inq:'in quarantine',start:'Start',resume:'Resume',cmap:'Clean map',notScanned:'not scanned',leftN:'{n} left',clean:'clean',
what:'What should we scan?',orFolder:'Or just one folder',skipDups:'Skip duplicates',sKeepApp:'keep it, or Uninstall if you don’t use it',oApp:'This is a program folder ({n} files that work together), so it’s handled as one. If you don’t use it anymore, Uninstall is the cleanest way to remove it.',appB:'Program folder',uninstall:'Uninstall',uninstallHint:'Find it in the list and choose Uninstall. Rescan afterwards.',bigT:'Remove this whole folder?',bigText:'{n} files · {s}, including everything in its subfolders.',bigYes:'Yes, remove the folder',holdNote:'Too big for the Recycle Bin, kept in “PC Cleanup Holding” on the same drive. Undo works as usual.',ofN:'{a} of {b}',keepOne:'One copy always stays. Star another one to keep that instead.',removeTo:'Removed files go to',removeOpts:['Recycle Bin','App holding folder'],removeHint:'Either way, Undo and History put files back where they were.',toRbBtn:'Move the holding folder to the Recycle Bin',toRbDone:'{n} items moved to the Recycle Bin',purge:'Delete for good',purgeT:'Delete for good?',purgeMsg:'{n} items ({s}) will be deleted permanently.',purgeDetail:'This can’t be undone, not even from the Recycle Bin.',purged:'Deleted for good',simT:'Do the same for similar cards?',simText:'You chose to {a} twice in a row. I can do it for the rest of this kind, nothing else.',simQ:'keep the starred one and quarantine the rest',simK:'keep them',simMv:'move them',simFix:'fix the names',simNo:'No, I’ll decide',simDone:'Done for {n} similar cards',simHist:'{n} similar cards · {k}',simDups:'Only {k} copies',simDupsAll:'All copies',cat_video:'video',cat_image:'image',cat_audio:'audio',cat_doc:'document',cat_archive:'archive',cat_app:'installer',cat_project:'project',cat_other:'other',sim_empty:'All empty items',sim_partial:'All unfinished downloads',sim_hebfix:'All broken names',sim_photos:'All photo moments (keep ★)',sim_versions:'All version groups (keep ★)',sim_installer:'All old installers',sim_extracted:'All extracted archives',sim_screenshot:'All screenshots',sim_sensitive:'All private files',stop:'Stop',preparing:'Getting ready…',clearingX:'Clearing {a} cache…',nSame:'{a} · in {n} places',oSame:'These files are byte-for-byte identical (checked by content, not by name). Keep the starred one; the others are extra copies.',original:'suggested to keep',change:'Change',restoreF:'Restore',restoredF:'Restored',files:'files',closeClear:'Close & clear',closing:'Closing {a}…',safeB:'Safe',safeCache:'Safe · rebuilds itself',safeDup:'Safe · exact copies',safeEmpty:'Safe · empty',safePart:'Safe · unfinished',safeHeb:'Safe · only renames',checkB:'Check first',closeNote:'{a} will close and reopen your tabs next time.',closeSelf:'Close {a} yourself first, so unsaved work stays safe.',checking:'Checking {a} of {b} possible copies',areasT:'Where do you want to clean?',areasS:'Pick a folder. You can come back for the next one any time.',everything:'Everything',caches:'App caches',cardsN:'{n} cards',cardsN1:'1 card',backAreas:'Next folder',doneArea:'{a} is clean',allClean:'All clean',addFolder:'Add folder',drives:'Drives',scanBtn:'Scan',readOnly:'Scanning only reads. Nothing moves until you decide.',pickOne:'Pick at least one folder',
scanning:'Scanning',stages:['Finding files','Reading sizes','Finding duplicates','Grouping versions','Ready'],files:'files found',covered:'covered',elapsed:'elapsed',goPlay:'Start playing',
foundCards:'{n} cards to decide · up to {s} to free',foundCards1:'1 card to decide · up to {s} to free',nothing:'Nothing to clean here. Nice and tidy.',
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
cats:['General','Scan','Safety','Look and feel','AI'],lang:'Language',effects:'Effects',fxo:['Off','Subtle','Full'],sound:'Sound',labels:'Labels under icons',labo:['Auto','Always'],rmo:'Reduced motion',
sessionLen:'Cards per session',scanFolders:'Folders to scan',qInfo:'{n} items · {s} in quarantine',qOpen:'Open quarantine folder',qEmpty:'Delete items older than 30 days for good',qNone:'Nothing older than 30 days.',qDone:'{n} items deleted for good',
qTitle:'Delete for good?',qMsg:'{n} items ({s}) have been in quarantine for more than 30 days.',qDetail:'This can’t be undone. Everything newer stays in quarantine.',qDel:'Delete for good',
version:'Version',checkUpd:'Check for updates',updNone:'You have the latest version.',updAvail:'Downloading update {v}…',updProg:'Downloading update… {p}%',updReady:'Update {v} is ready.',restart:'Restart now',updErr:'Couldn’t check for updates: {m}',updDev:'Updates work in the installed app.',
back:'Home',maybe:'Maybe',tray:'Quarantine',lvl:'Level',xpWhat:'XP counts decisions and tidy folders, never deleted gigabytes, so the game never pushes you to delete more.',unl:['Ocean accent color','Soft sound pack','Particle trails','Gold theme'],
folders:{downloads:'Downloads',desktop:'Desktop',documents:'Documents',pictures:'Pictures',videos:'Videos'},session:'of'},
he:{ai:'עוזר',fix:'לתקן שמות',clear:'לנקות',nHeb:'{n} שמות עבריים שבורים',nHeb1:'שם עברי שבור אחד',nCache:'מטמון של {a}',nPhotos:'{n} תמונות של אותו רגע',
oHeb:'השמות האלה הפכו לג׳יבריש (קידוד שגוי). השמות המתוקנים מוצגים בכרטיס.',oCache:'נבנה מחדש לבד. אי אפשר לבטל את הניקוי, וזה בסדר: אין שם שום דבר שלך.',oCacheMc:'לוגים ודוחות קריסה ישנים. העולמות והשמירות שלך לא נוגעים בהם.',oCacheRun:'לא הצלחנו לסגור את {a}. סגרו אותו לגמרי (גם את הסמל ליד השעון) ונסו שוב — או דלגו על הכרטיס.',
oPhotos:'{a} הכי חדה.',oBlurry:'{n} מטושטשות.',oSens:'נראה כמו מסמך פרטי (ת״ז, בנק, סיסמאות…). כדאי לשמור אותם יחד ב-Documents\\Private.',
sFix:'לתקן את השמות',sClear:'לנקות',noUndo:'אי אפשר לבטל',cleared:'נוקה',closeFirst:'צריך לסגור את {a}',
aiHi:'מה נסדר?',aiSub:'אני רואה שמות, גדלים, תאריכים ותיקיות, אף פעם לא את התוכן של הקבצים. שום דבר לא משתנה בלי אישור שלך.',
aiChips:['מה תופס הכי הרבה מקום?','תראה לי את כל פרויקטי הפרימייר','קבצים גדולים שלא נגעתי בהם שנתיים','תסדר לי את תיקיית ההורדות'],
aiPh:'מה לעשות?',aiNoKey:'צריך להוסיף מפתח API של Claude כדי להשתמש בעוזר.',aiAddKey:'להוסיף מפתח',aiNoScan:'קודם צריך לסרוק תיקיות כדי שאדע מה יש בהן.',aiNew:'שיחה חדשה',recent:'בקשות אחרונות',micT:'לדבר במקום להקליד (הקלדה קולית של Windows, Win+H)',micFail:'לא הצלחתי להפעיל הקלדה קולית. אפשר ללחוץ Win+H בתוך התיבה.',seeing:'רואה',
tSearch:'מחפש קבצים…',tSum:'בודק מה תופס מקום…',tList:'פותח את התיקייה…',tRel:'קורא את הפרויקט ומוצא קבצים קשורים…',tAsk:'שואל אותך…',tPlan:'מכין תוכנית…',
showAll:'להציג את כל {n}',filesTotal:'{n} קבצים · {s}',cont:'להמשיך',approve:'לאשר {n}',selAll:'הכול',selNone:'כלום',planDone:'בוצע: {n} שינויים',planFail:'{n} לא הצליחו',planCancel:'לא אושר',chosen:'בחרת: {a}',
aCreate:'תיקייה חדשה',aMove:'העברה',aRename:'שינוי שם',aQuar:'הסגר',
aiKey:'מפתח API של Claude',aiKeyOk:'המפתח שמור במחשב (מוצפן).',aiKeyBad:'זה לא נראה כמו מפתח של Claude (מתחיל ב-sk-ant-).',aiKeyEnc:'ההצפנה של Windows לא זמינה, אז אי אפשר לשמור את המפתח בבטחה.',save:'לשמור',remove:'להסיר',getKey:'מקבלים מפתח ב-console.anthropic.com',
aiModel:'מודל',aiModels:['Haiku · הכי מהיר','Sonnet · מאוזן','Opus · הכי חכם'],aiUsage:'שימוש עד עכשיו: {i} טוקנים נכנסים · {o} יוצאים',aiPrivacy:'נשלחים רק שמות, גדלים, תאריכים ותיקיות. אף פעם לא תוכן. קבצים שנראים פרטיים לא נשלחים בכלל.',
dropzone:'אזור הטלה',dropHint:'עיגול קטן שנשאר מעל הכול. מטילים עליו קבצים והוא מעביר אותם למקום הנכון.',home:'בית',play:'משחק',history:'היסטוריה',settings:'הגדרות',free:'פנוי',used:'בשימוש',freeOf:'GB פנויים מתוך {t}',inq:'בהסגר',start:'להתחיל',resume:'להמשיך',cmap:'מפת ניקיון',notScanned:'לא נסרק',leftN:'נשארו {n}',clean:'נקי',
what:'מה לסרוק?',orFolder:'או רק תיקייה אחת',skipDups:'לדלג על כפילויות',sKeepApp:'להשאיר, או להסיר התקנה אם לא משתמשים בה',oApp:'זו תיקייה של תוכנה ({n} קבצים שעובדים יחד), אז מטפלים בה כיחידה אחת. אם כבר לא משתמשים בה, הסרת התקנה היא הדרך הנקייה ביותר.',appB:'תיקיית תוכנה',uninstall:'להסיר התקנה',uninstallHint:'מוצאים אותה ברשימה ובוחרים הסרת התקנה. אחר כך סורקים שוב.',bigT:'להסיר את כל התיקייה?',bigText:'{n} קבצים · {s}, כולל כל מה שבתיקיות שבתוכה.',bigYes:'כן, להסיר את התיקייה',holdNote:'גדול מדי לסל המיחזור, נשמר ב-“PC Cleanup Holding” באותו כונן. ביטול עובד כרגיל.',ofN:'{a} מתוך {b}',keepOne:'עותק אחד תמיד נשאר. אפשר לסמן בכוכב עותק אחר כדי לשמור אותו במקום.',removeTo:'לאן הולכים קבצים שמסירים',removeOpts:['סל המיחזור','תיקיית ההמתנה של האפליקציה'],removeHint:'בכל מקרה, ביטול והיסטוריה מחזירים קבצים למקום שלהם.',toRbBtn:'להעביר את תיקיית ההמתנה לסל המיחזור',toRbDone:'{n} פריטים הועברו לסל המיחזור',purge:'למחוק לצמיתות',purgeT:'למחוק לצמיתות?',purgeMsg:'{n} פריטים ({s}) יימחקו לצמיתות.',purgeDetail:'אי אפשר לבטל את זה, גם לא מסל המיחזור.',purged:'נמחק לצמיתות',simT:'לעשות אותו דבר לכרטיסים דומים?',simText:'בחרת {a} פעמיים ברצף. אני יכול לעשות את זה לשאר מהסוג הזה, ורק להם.',simQ:'להשאיר את המסומן ולהעביר את השאר להסגר',simK:'להשאיר',simMv:'להעביר',simFix:'לתקן את השמות',simNo:'לא, אני אחליט',simDone:'בוצע ל-{n} כרטיסים דומים',simHist:'{n} כרטיסים דומים · {k}',simDups:'רק עותקים של {k}',simDupsAll:'כל העותקים',cat_video:'וידאו',cat_image:'תמונות',cat_audio:'אודיו',cat_doc:'מסמכים',cat_archive:'ארכיונים',cat_app:'קבצי התקנה',cat_project:'פרויקטים',cat_other:'אחר',sim_empty:'כל הפריטים הריקים',sim_partial:'כל ההורדות שלא הסתיימו',sim_hebfix:'כל השמות השבורים',sim_photos:'כל רגעי התמונות (להשאיר ★)',sim_versions:'כל קבוצות הגרסאות (להשאיר ★)',sim_installer:'כל קבצי ההתקנה הישנים',sim_extracted:'כל הארכיונים שחולצו',sim_screenshot:'כל צילומי המסך',sim_sensitive:'כל הקבצים הפרטיים',stop:'לעצור',preparing:'מתכונן…',clearingX:'מנקה את המטמון של {a}…',nSame:'{a} · ב-{n} מקומות',oSame:'הקבצים האלה זהים לגמרי (נבדק לפי התוכן, לא לפי השם). משאירים את המסומן בכוכב; השאר הם עותקים מיותרים.',original:'מוצע להשאיר',change:'לשנות',restoreF:'להחזיר',restoredF:'הוחזר',files:'קבצים',closeClear:'לסגור ולנקות',closing:'סוגר את {a}…',safeB:'בטוח',safeCache:'בטוח · נבנה מחדש לבד',safeDup:'בטוח · עותקים זהים',safeEmpty:'בטוח · ריק',safePart:'בטוח · לא הסתיים',safeHeb:'בטוח · רק שינוי שם',checkB:'לבדוק קודם',closeNote:'{a} ייסגר, והלשוניות יחזרו בפעם הבאה.',closeSelf:'צריך לסגור את {a} בעצמך קודם, כדי ששום עבודה לא תאבד.',checking:'בודק {a} מתוך {b} עותקים אפשריים',areasT:'איפה לנקות?',areasS:'בוחרים תיקייה. אפשר לחזור לתיקייה הבאה מתי שרוצים.',everything:'הכול',caches:'מטמון של אפליקציות',cardsN:'{n} כרטיסים',cardsN1:'כרטיס אחד',backAreas:'לתיקייה הבאה',doneArea:'{a} נקייה',allClean:'הכול נקי',addFolder:'להוסיף תיקייה',drives:'כוננים',scanBtn:'סריקה',readOnly:'הסריקה רק קוראת. שום דבר לא זז עד שתחליט.',pickOne:'צריך לבחור לפחות תיקייה אחת',
scanning:'סורק',stages:['מוצא קבצים','קורא גדלים','מחפש כפילויות','מקבץ גרסאות','מוכן'],files:'קבצים נמצאו',covered:'נסרקו',elapsed:'זמן',goPlay:'להתחיל לשחק',
foundCards:'{n} כרטיסים להחלטה · עד {s} לפנות',foundCards1:'כרטיס אחד להחלטה · עד {s} לפנות',nothing:'אין פה מה לנקות. מסודר ונקי.',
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
cats:['כללי','סריקה','בטיחות','מראה ותחושה','AI'],lang:'שפה',effects:'אפקטים',fxo:['כבוי','עדין','מלא'],sound:'צליל',labels:'תוויות מתחת לאייקונים',labo:['אוטומטי','תמיד'],rmo:'פחות תנועה',
sessionLen:'כרטיסים בסשן',scanFolders:'תיקיות לסריקה',qInfo:'{n} פריטים · {s} בהסגר',qOpen:'לפתוח את תיקיית ההסגר',qEmpty:'למחוק לצמיתות פריטים מעל 30 יום',qNone:'אין פריטים מעל 30 יום.',qDone:'{n} פריטים נמחקו לצמיתות',
qTitle:'למחוק לצמיתות?',qMsg:'{n} פריטים ({s}) נמצאים בהסגר יותר מ-30 יום.',qDetail:'אי אפשר לבטל את זה. כל מה שחדש יותר נשאר בהסגר.',qDel:'למחוק לצמיתות',
version:'גרסה',checkUpd:'לבדוק עדכונים',updNone:'יש לך את הגרסה האחרונה.',updAvail:'מוריד עדכון {v}…',updProg:'מוריד עדכון… {p}%',updReady:'עדכון {v} מוכן.',restart:'להפעיל מחדש',updErr:'לא הצלחתי לבדוק עדכונים: {m}',updDev:'עדכונים עובדים באפליקציה המותקנת.',
back:'בית',maybe:'אולי',tray:'הסגר',lvl:'שלב',xpWhat:'XP סופר החלטות ותיקיות מסודרות, אף פעם לא ג׳יגות שנמחקו, כך שהמשחק לא דוחף למחוק יותר.',unl:['צבע הדגשה אוקיינוס','חבילת צלילים רכה','שובלי חלקיקים','ערכת נושא זהב'],
folders:{downloads:'הורדות',desktop:'שולחן העבודה',documents:'מסמכים',pictures:'תמונות',videos:'סרטונים'},session:'מתוך'}};

const S={removeTo:'recycle',lang:'en',fx:1,sound:true,labels:0,rm:false,sessionSize:25,roots:[],sel:{},xp:0,hist:[],cat:0,view:'home',peek:false,
 idx:0,bytes:0,dec:0,quar:0,flow:0,last:0,scan:null,started:false};
let ALL=[],Q=[],DEF=[],DRIVES=[],QI={n:0,size:0};
const RBT={en:{bin:'Recycle Bin',mQ:'Moved to the Recycle Bin',sBin:'move it to the Recycle Bin',sBatch:'move them to the Recycle Bin',sGroup:'keep the starred one, recycle the rest',simQ:'keep the starred one and recycle the rest',quarAll:'Recycle all',toQ:'to Recycle Bin',tray:'Recycle Bin'},
 he:{bin:'לסל המיחזור',mQ:'הועבר לסל המיחזור',sBin:'להעביר לסל המיחזור',sBatch:'להעביר אותם לסל המיחזור',sGroup:'להשאיר את המסומן בכוכב, השאר לסל המיחזור',simQ:'להשאיר את המסומן ואת השאר לסל המיחזור',quarAll:'הכול לסל המיחזור',toQ:'לסל המיחזור',tray:'סל המיחזור'}};
const t=k=>(S.removeTo!=='quarantine'&&RBT[S.lang][k])||(T[S.lang][k]??T.en[k]);const tf=(k,o)=>(o&&o.n===1&&T.en[k+'1'])?t(k+'1'):Object.entries(o).reduce((s,[a,b])=>s.split('{'+a+'}').join(b),t(k));
const $=id=>document.getElementById(id);const FD=()=>S.lang==='he'?'rtl':'ltr';const rtl=()=>S.lang==='he';const dirF=()=>rtl()?-1:1;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=b=>b>=1e9?(b/1e9).toFixed(1)+' GB':b>=1e6?Math.round(b/1e6)+' MB':b>=1e3?Math.round(b/1e3)+' KB':b+' B';
const base=p=>String(p).split(/[\\/]/).filter(Boolean).pop()||p;
const dirOf=p=>{const s=String(p);const i=Math.max(s.lastIndexOf('\\'),s.lastIndexOf('/'));return i>0?s.slice(0,i):s};
const extOf=n=>{const m=/\.([a-z0-9]+)$/i.exec(n||'');return m?m[1].toLowerCase():''};
const dt=ms=>ms?new Date(ms).toLocaleDateString(S.lang==='he'?'he-IL':'en-GB',{day:'numeric',month:'short',year:'numeric'}):'—';
const TEXT=new Set(['txt','log','md','json','csv','ini','xml','srt','cfg','yaml','yml','js','css','html','py','bat']);
const COL={keep:'var(--ok)',bin:'var(--bad)',notsure:'var(--mute)',move:'var(--acc)',fix:'var(--acc)',clear:'var(--bad)',plan:'var(--acc)',drop:'var(--acc)'};
const HEX={keep:'#27b46a',bin:'#ea5656',notsure:'#8a928e',move:'#4f86ff',fix:'#4f86ff',clear:'#ea5656'};
const save=p=>window.api.setSettings(p);

/* ---------- card helpers ---------- */
const isBatch=c=>c.k==='empty'||c.k==='partial'||c.k==='hebfix';
const isGroup=c=>c.k==='versions'||c.k==='photos'||c.k==='dups';
const isCache=c=>c.k==='cache';
const destLabel=c=>c.dest==='private'?'Documents\\Private':'Pictures\\Screenshots';
const multi=c=>isBatch(c)||isGroup(c);
const main=c=>isGroup(c)?c.items[c.win[0]??c.items.length-1]:c.items[0];
const kept=c=>{if(c.k==='dups'&&(!c.win||!c.win.length))c.win=[...(c.win0||[0])];return isGroup(c)?c.win:(c.kc||[])};
function sizeOf(c){if(c.k==='file')return c.items[0].size||0;if(c.k==='hebfix')return 0;if(isCache(c))return c.items.reduce((a,x)=>a+(x.size||0),0);const k=kept(c);return c.items.reduce((a,x,i)=>a+(k.includes(i)?0:(x.size||0)),0)}
function nameOf(c){if(c.k==='hebfix')return tf('nHeb',{n:c.items.length});if(isCache(c))return tf('nCache',{a:c.app});if(c.k==='photos')return tf('nPhotos',{n:c.items.length});if(c.k==='dups')return tf('nSame',{n:c.items.length,a:c.items[0].name});if(c.k==='empty')return tf('nEmpty',{n:c.items.length});if(c.k==='partial')return tf('nPartial',{n:c.items.length});return main(c).name}
function sugOf(c){if(c.k==='hebfix')return 'fix';if(isCache(c))return 'clear';if(isBatch(c))return 'bin';if(isGroup(c))return 'bin';return c.sug||null}
function noteOf(c){let n='';const m=main(c);
 if(c.k==='hebfix')return t('oHeb');if(isCache(c))return c.running?(c.closable?tf('closeNote',{a:c.running}):tf('closeSelf',{a:c.running})):c.cacheId==='minecraft'?t('oCacheMc'):t('oCache');
 if(c.k==='photos'){const w=c.items[c.win0?c.win0[0]:c.win[0]]||m;const b=c.items.filter(x=>x.blurry).length;return tf('oPhotos',{a:w.model||w.name})+(b?' '+tf('oBlurry',{n:b}):'')}
 if(c.reason==='sensitive')return t('oSens');if(c.reason==='app')return tf('oApp',{n:(m.count||0).toLocaleString()});
 if(c.k==='dups')n=t('oSame');else if(c.k==='empty')n=t('oEmpty');else if(c.k==='partial')n=t('oPartial');
 else if(c.k==='versions'){const w=c.items[c.win[0]];const u=c.items.filter(x=>x.uniq>0);n=tf('oNewest',{a:c.items.reduce((a,x)=>x.mtime>a.mtime?x:a).name});if(u.length)n+=' '+u.map(x=>tf('oUniq',{a:x.name,n:x.uniq})).join(' ');else if(w)n+=' '+t('oNoUniq')}
 else if(c.reason==='installer')n=t('oInstaller');else if(c.reason==='extracted')n=t('oExtracted');else if(c.reason==='screenshot')n=t('oShot');
 else if(c.reason==='bigold')n=tf('oBig',{d:new Date(m.mtime).getFullYear()});else if(c.reason==='folder')n=tf('oFolder',{n:m.count||0,d:dt(m.mtime)});else n=tf('oSingle',{d:dt(m.mtime)});
 if(/onedrive|dropbox|google drive|icloud/i.test(m.p))n+=t('oSynced');return n}
function tierOf(c){if(isCache(c))return c.tier||'ok';return c.k==='file'&&(c.reason==='bigold'||c.reason==='single'||c.reason==='folder'||c.reason==='sensitive'||c.reason==='app')?'warn':'ok'}
function safeLabel(c){if(isCache(c))return c.tier==='warn'?'':t('safeCache');if(c.k==='dups')return t('safeDup');if(c.k==='empty')return t('safeEmpty');if(c.k==='partial')return t('safePart');if(c.k==='hebfix')return t('safeHeb');if(c.reason==='installer'||c.reason==='extracted')return t('safeB');return ''}
function sugText(c){const s=sugOf(c);if(!s)return '';if(s==='keep')return c.reason==='app'?t('sKeepApp'):t('keep');if(s==='fix')return t('sFix');if(s==='clear')return t('sClear')+' · '+t('noUndo');if(isGroup(c))return t('sGroup');if(isBatch(c))return t('sBatch');if(s==='move')return t('sMove')+' '+destLabel(c);return t('sBin')}

/* ---------- previews: real thumbnails and icons from Windows ---------- */
const TH=new Map(),IC=new Map();
async function getThumb(p,w){const k=p+'|'+w;if(TH.has(k))return TH.get(k);const pr=window.api.thumb(p,w).catch(()=>null);TH.set(k,pr);return pr}
async function getIcon(p,big){const k=p+'|'+(big?1:0);if(IC.has(k))return IC.get(k);const pr=window.api.icon(p,big).catch(()=>null);IC.set(k,pr);return pr}
function hydrate(root){if(!root)return;
 root.querySelectorAll('[data-th]:not([data-ok])').forEach(async el=>{el.dataset.ok=1;const p=el.dataset.th,w=+el.dataset.w||240;
  let u=el.dataset.icononly?null:await getThumb(p,w);let cls='tim'+(el.dataset.fit?' fit':'');
  if(!u){u=await getIcon(p,true);cls='ico'}if(!el.isConnected)return;el.classList.remove('skel');el.innerHTML=u==='folder'?`<span style="display:grid;place-items:center;width:100%;height:100%;color:var(--acc)">${ic('folder',44,1.8)}</span>`:u?`<img class="${cls}" src="${u}" alt="" draggable="false">`:`<span style="color:var(--mute)">${ic('file',40,1.5)}</span>`});
 root.querySelectorAll('[data-ic]:not([data-ok])').forEach(async el=>{el.dataset.ok=1;const u=await getIcon(el.dataset.ic,false);if(u&&el.isConnected)el.innerHTML=u==='folder'?`<span style="display:grid;place-items:center;width:100%;height:100%;color:var(--acc)">${ic('folder',20,1.8)}</span>`:`<img class="ico sm" src="${u}" alt="">`})}
const thEl=(p,w,extra='')=>`<span class="ph skel" data-th="${esc(p)}" data-w="${w}" ${extra}></span>`;
const icEl=p=>`<span class="fti" data-ic="${esc(p)}"></span>`;

/* ---------- rail and navigation ---------- */
function rail(){const it=[['home','home'],['play','play'],['big','search'],['history','hist'],['settings','sliders']];const sc=S.scan&&!S.scan.done;
 $('rail').innerHTML=it.map(([v,i])=>`<button class="rb${S.view===v||(v==='play'&&S.view==='scan')?' on':''}" data-v="${v}" data-tip="${t(v)}" aria-label="${t(v)}">${ic(i,22)}</button>`).join('')+`<div class="spacer"></div><div class="bgring${sc&&S.view!=='scan'?' on':''}" title="${t('scanning')}"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="var(--line)" stroke-width="3"/><circle cx="20" cy="20" r="16" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-dasharray="25 100.5" transform="rotate(-90 20 20)"><animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="1.2s" repeatCount="indefinite"/></circle></svg></div>`}
function go(v){if(v==='play'&&!Q.length&&!(S.scan&&!S.scan.done)){if(ALL.length)v='scan';else{v='home';openSheet()}}
 if(v==='play'&&S.scan&&!S.scan.done)v='scan';
 S.view=v;document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id===v));rail();
 if(v==='home')home();if(v==='scan')scanView();if(v==='play')playView();if(v==='history')histView();if(v==='settings')setView();if(v==='big')bigView()}
$('rail').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)});

/* ---------- home ---------- */
function rootName(p){if(p==='caches')return t('caches');const d=DEF.find(x=>x.p.toLowerCase()===String(p).toLowerCase());if(d)return t('folders')[d.key];const b=base(p);return /^[A-Za-z]:\\?$/.test(p)?p.replace(/\\$/,''):b}
function areas(){const m=new Map();for(const c of ALL){const a=c.area||c.root;const o=m.get(a)||{p:a,n:0,left:0,size:0};o.n++;if(!c.decided){o.left++;o.size+=sizeOf(c)}m.set(a,o)}return [...m.values()].sort((x,y)=>(y.left>0)-(x.left>0)||(x.p==='caches'?-1:y.p==='caches'?1:0)||y.size-x.size)}
let AREA=null;
async function home(){const r0=(S.roots[0]||'C:\\');const drv=DRIVES.find(d=>r0.toUpperCase().startsWith(d.p.toUpperCase()))||DRIVES[0];
 const total=drv?drv.total:0,free=drv?drv.free:0,used=total-free,q=QI.size;const C=2*Math.PI*44,fu=total?used/total:0,fq=total?Math.min(q/total,fu):0;
 const tiles=areas().slice(0,10).map(x=>`<button class="mt ${x.left?(x.left<x.n?'yellow':''):'green'}" data-area="${esc(x.p)}" ${x.left?'':'disabled'}><span class="dot"></span><b>${x.left?x.left:ic('check',18)}</b><span dir="${FD()}">${esc(rootName(x.p))}</span><span class="small mute">${x.left?fmt(x.size):t('clean')}</span></button>`).join('');
 const left=Q.length&&S.idx<Q.length;
 $('home').innerHTML=`<div class="home"><div><div class="ringbox"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="50" cy="50" r="44" fill="none" stroke="var(--ink)" stroke-opacity=".82" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C*(fu-fq)} ${C}" transform="rotate(-90 50 50)" style="transition:stroke-dasharray 1s var(--ease)"/>${q>0?`<circle cx="50" cy="50" r="44" fill="none" stroke="var(--acc)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${Math.max(0,C*fq-.01)} ${C}" stroke-dashoffset="${-C*(fu-fq)}" transform="rotate(-90 50 50)"/>`:''}</svg><div class="ringtxt"><b>${(free/1e9).toFixed(1)}</b><span class="mute">${tf('freeOf',{t:fmt(total)})}</span></div></div>
 <div class="legend"><span><i style="background:var(--ink)"></i>${t('used')}</span><span><i style="background:var(--line)"></i>${t('free')}</span>${q?`<span><i style="background:var(--acc)"></i><bdi>${fmt(q)}</bdi> ${t('inq')}</span>`:''}</div></div>
 <div><h1>${S.lang==='he'?'בוא נעשה סדר, בקטנה.':'Let’s tidy up, a little at a time.'}</h1><p class="mute">${S.lang==='he'?'סשן קצר, החלטות מהירות, הכול הפיך.':'Short sessions, quick decisions, everything reversible.'}</p>
 <div class="cta"><button class="btn pri" id="bStart">${ic('play',18,0).replace('fill="none"','fill="currentColor"')}${t('start')}</button>${left?`<button class="btn" id="bRes">${ic('hist',18)}${t('resume')} <span class="mute">${S.idx}/${Q.length}</span></button>`:''}</div>
 ${ALL.length?`<div class="small mute" style="margin-bottom:8px">${t('cmap')}</div><div class="map">${tiles}</div>`:''}</div></div>`;
 $('bStart').onclick=openSheet;if($('bRes'))$('bRes').onclick=()=>go('play');$('home').querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>startArea(b.dataset.area))}

/* ---------- folder picker ---------- */
function openSheet(){const folders=[...new Set([...DEF.map(d=>d.p),...S.roots.filter(r=>!DRIVES.some(d=>d.p.toLowerCase()===r.toLowerCase()))])];
 if(!Object.keys(S.sel).some(k=>S.sel[k]))DRIVES.forEach(d=>S.sel[d.p]=1);
 const tile=(p,icn,title,sub,bar)=>`<button class="tile${S.sel[p]?' on':''}" data-s="${esc(p)}"><span class="ti">${ic(icn,20)}</span><span style="flex:1;min-width:0"><b dir="${FD()}">${esc(title)}</b><span class="small mute" dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(sub)}</span>${bar!=null?`<div class="bar"><i style="width:${bar}%"></i></div>`:''}</span></button>`;
 $('sbox').innerHTML=`<div class="row" style="justify-content:space-between"><h1 style="margin:0">${t('what')}</h1><button class="ibtn" id="sx" aria-label="Close">${ic('x',18)}</button></div>
 <div class="small mute" style="margin-top:14px">${t('drives')}</div><div class="tiles" style="margin-top:8px">${DRIVES.map(d=>tile(d.p,'drive',d.p.replace(/\\$/,''),fmt(d.free)+' '+t('free').toLowerCase()+' / '+fmt(d.total),100-d.free/d.total*100)).join('')}</div>
 <details class="orf"${folders.some(p=>S.sel[p])?' open':''}><summary class="small mute">${t('orFolder')}</summary><div class="tiles" style="margin-top:8px">${folders.map(p=>tile(p,'folder',rootName(p),p)).join('')}<button class="tile addt" id="addF"><span class="ti">${ic('fmove',20)}</span><span><b>${t('addFolder')}</b></span></button></div></details>
 <div class="safe">${ic('shield',16)}${t('readOnly')}</div><button class="btn pri" id="sgo" style="width:100%;justify-content:center">${ic('search',18)}${t('scanBtn')}</button>`;
 $('sheet').classList.add('on');$('sx').onclick=closeSheet;
 $('sbox').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const p=b.dataset.s;S.sel[p]=S.sel[p]?0:1;b.classList.toggle('on')});
 $('addF').onclick=async()=>{const ps=await window.api.pickFolders();ps.forEach(p=>{S.sel[p]=1;if(!S.roots.includes(p))S.roots.push(p)});openSheet()};
 $('sgo').onclick=()=>{const roots=Object.keys(S.sel).filter(p=>S.sel[p]&&(DRIVES.some(d=>d.p===p)||folders.includes(p)));if(!roots.length){toast(t('pickOne'));return}closeSheet();startScan(roots)}}
function closeSheet(){$('sheet').classList.remove('on')}
$('sheet').onclick=e=>{if(e.target===$('sheet'))closeSheet()};

/* ---------- scanning ---------- */
async function startScan(roots){S.roots=[...new Set([...roots,...S.roots.filter(r=>roots.includes(r))])];S.roots=roots;
 await save({roots:S.roots,sel:S.sel});
 S.scan={stage:0,found:0,bytes:0,cur:'',hashed:0,toHash:0,t0:Date.now(),paused:false,done:false};ALL=[];Q=[];S.idx=0;
 await window.api.scan(roots);go('scan')}
window.api.on('scan:progress',m=>{if(!S.scan)return;Object.assign(S.scan,m);if(S.view==='scan')upScan()});
window.api.on('scan:done',m=>{if(!S.scan)return;S.scan.done=true;S.scan.stage=4;ALL=m.cards;ALL.forEach(c=>{if(c.win)c.win0=[...c.win]});S.scanned=[...S.roots];save({scanned:S.scanned});Q=[];S.idx=0;sfx(660,.1);
 if(S.view==='scan')scanView();else{toast(tf('foundCards',{n:ALL.length,s:fmt(ALL.reduce((a,c)=>a+sizeOf(c),0))}));rail()}});
window.api.on('scan:error',m=>{toast(m.message||'Error');S.scan=null;go('home')});
window.api.on('scan:cancelled',()=>{S.scan=null;go('home')});
function buildSession(list){const pool=list||ALL.filter(c=>!c.decided&&(!AREA||(c.area||c.root)===AREA));Q=pool;S.idx=0}
function startArea(a){AREA=a;buildSession();go('play')}
function scanView(){const s=S.scan;if(!s){go('home');return}
 const done=s.done,total=ALL.reduce((a,c)=>a+sizeOf(c),0);
 $('scan').innerHTML=`<div class="scanwrap"><div class="row" style="justify-content:space-between"><h1 id="sh">${done?t('stages')[4]:t('scanning')+'…'}</h1>${done?'':`<div class="row"><button class="ibtn" id="sp" aria-label="Pause">${ic(s.paused?'play':'pause',18)}</button><button class="ibtn" id="sc" aria-label="Cancel">${ic('x',18)}</button></div>`}</div>
 <div class="curpath" id="spath"></div>${done?'':`<div class="skipd" id="skipd"><span class="small mute" id="hashN"></span><button class="btn" id="skipB" style="height:38px">${ic('cr',16)}${t('skipDups')}</button></div>`}<div class="segs">${[0,1,2,3,4].map(i=>`<div class="sg" id="sg${i}"><i></i></div>`).join('')}</div><div class="stages">${t('stages').map((n,i)=>`<span id="sn${i}">${n}</span>`).join('')}</div>
 <div class="nums"><div class="num"><b id="nf">0</b><span class="small mute">${t('files')}</span></div><div class="num"><b id="ng">0 GB</b><span class="small mute">${t('covered')}</span></div><div class="num"><b id="ne">0s</b><span class="small mute" id="nel">${t('elapsed')}</span></div></div>
 ${done?(ALL.length?areasHTML():`<div class="notice">${ic('check',18)}${t('nothing')}</div>`):''}</div>`;
 if(!done){$('skipB').onclick=()=>{window.api.scanCtl('skipdups');$('skipd').classList.remove('on')};$('sp').onclick=()=>{s.paused=!s.paused;window.api.scanCtl(s.paused?'pause':'resume');$('sp').innerHTML=ic(s.paused?'play':'pause',18)};$('sc').onclick=()=>window.api.scanCtl('cancel')}
 else{$('scan').querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>startArea(b.dataset.area==='*'?null:b.dataset.area))}upScan()}
function areasHTML(){const A=areas();const left=A.reduce((a,x)=>a+x.left,0),sz=A.reduce((a,x)=>a+x.size,0);
 return `<h2 style="margin:28px 0 2px;font-weight:600">${left?t('areasT'):t('allClean')}</h2><p class="mute" style="margin:0 0 14px">${left?t('areasS'):''}</p><div class="alist">${A.map(x=>`<button class="arow${x.left?'':' done'}" data-area="${esc(x.p)}" ${x.left?'':'disabled'}><span class="ti">${x.left?ic(x.p==='caches'?'layers':'folder',20):ic('check',20)}</span><span class="fn"><b dir="${FD()}">${esc(rootName(x.p))}</b><small dir="ltr">${esc(x.p==='caches'?'AppData':x.p)}</small></span><span class="small mute">${x.left?tf('cardsN',{n:x.left}):t('clean')}</span><span class="small" style="min-width:64px;text-align:end">${x.left&&x.size?fmt(x.size):''}</span></button>`).join('')}${left?`<button class="arow all" data-area="*"><span class="ti">${ic('play',18,0).replace('fill="none"','fill="currentColor"')}</span><span class="fn"><b>${t('everything')}</b></span><span class="small mute">${tf('cardsN',{n:left})}</span><span class="small" style="min-width:64px;text-align:end">${fmt(sz)}</span></button>`:''}</div>`}
function upScan(){const s=S.scan;if(!$('nf'))return;const st=s.done?5:s.stage;
 for(let i=0;i<5;i++){const g=$('sg'+i);let w=i<st?1:0;g.classList.toggle('ind',i===st&&(i===0||i===1||i===3));if(i===st&&i===2)w=s.toHash?s.hashed/s.toHash:0;if(i===st&&i===4)w=1;
  g.firstChild.style.width=(g.classList.contains('ind')?40:w*100)+'%';g.classList.toggle('done',i<st);$('sn'+i).classList.toggle('on',i===Math.min(st,4))}
 $('nf').textContent=(s.found||0).toLocaleString();$('ng').textContent=fmt(s.bytes||0);$('ne').textContent=Math.round((Date.now()-s.t0)/1000)+'s';
 $('spath').textContent=s.done?'':(s.cur||'');const sk=$('skipd');if(sk){sk.classList.toggle('on',s.stage===2&&!s.done);$('hashN').textContent=s.toHash?tf('checking',{a:(s.hashed||0).toLocaleString(),b:s.toHash.toLocaleString()}):''}}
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
 if(done){$('bHome').onclick=()=>go('home');const n=$('bNext');if(n)n.onclick=()=>{Q=[];go('scan')};confetti(110);return}
 bindCard();hydrate(el);fillPeek(Q[S.idx]);checkLock(Q[S.idx])}
function doneHTML(){const left=ALL.filter(c=>!c.decided).length;return `<div class="done"><div class="big">${ic('check',56,2.6)}</div><h1 dir="${FD()}">${AREA?tf('doneArea',{a:rootName(AREA)}):t('doneT')}</h1><p class="mute" style="margin:0">${t('doneS')}</p><div class="stats"><span class="cc"><b>${S.dec}</b>&nbsp;<span class="mute">${t('dec')}</span></span><span class="cc">${ic('spark',16)}<b>${fmt(S.bytes)}</b>&nbsp;<span class="mute">${t('ready')}</span></span><span class="cc"><b>${S.xp}</b>&nbsp;<span class="mute">XP</span></span></div><div class="row" style="justify-content:center">${left?`<button class="btn pri" id="bNext">${ic('folder',18)}${t('backAreas')} <span style="opacity:.75">· ${tf('leftAll',{n:left})}</span></button>`:''}<button class="btn${left?'':' pri'}" id="bHome">${ic('home',18)}${t('back')}</button></div></div>`}
function visHTML(c){
 if(c.k==='hebfix')return `<div class="vlist scroll">${c.items.map(x=>`<div class="vrow" style="cursor:default"><span class="fi" data-ic="${esc(x.p)}"></span><span style="min-width:0"><b dir="${FD()}">${esc(x.newName)}</b><span class="delta" dir="ltr" style="text-decoration:line-through">${esc(x.name)}</span></span><span></span></div>`).join('')}</div>`;
 if(isCache(c))return `<div class="vlist scroll">${c.items.map(x=>`<div class="vrow" style="cursor:default"><span class="fi">${ic('layers',20)}</span><span style="min-width:0"><b dir="ltr">${esc(x.name)}</b><span class="delta">${tf('filesN',{n:x.count||0})}</span></span><span class="r">${fmt(x.size)}</span></div>`).join('')}</div>`;
 if(isBatch(c)){const show=c.items.slice(0,400);return `<div class="mosaic scroll">${show.map(x=>`<div>${x.isDir?`<span class="ph" data-th="${esc(x.p)}" data-w="200" data-icononly="1"></span>`:thEl(x.p,220)}</div>`).join('')}</div>`}
 if(c.k==='photos')return `<div class="grid4${c.items.length>4?' scroll':''}">${c.items.map((x,i)=>`<div class="thumb${c.win.includes(i)?' win':''}" data-w="${i}">${thEl(x.p,360)}<span class="cap">${esc(x.model||x.name)}${x.blurry?' · '+(S.lang==='he'?'מטושטשת':'blurry'):''}</span><span class="st">${ic('star',13,2.4)}</span></div>`).join('')}</div>`;
 if(isGroup(c))return `<div class="vlist scroll">${c.items.map((v,i)=>`<div class="vrow${c.win.includes(i)?' win':''}" data-w="${i}"><span class="fi" data-ic="${esc(v.p)}"></span><span><b dir="${FD()}">${esc(v.name)}</b><span class="delta"${c.k==='dups'?' dir="ltr"':''}>${c.k==='dups'?esc(dirOf(v.p)):(v.isDir?tf('filesN',{n:v.count})+' · ':'')+(v.uniq>0?tf('uniqN',{n:v.uniq}):v.isDir?t('nothingUniq'):'')}</span></span><span class="r">${dt(v.mtime)}<br>${fmt(v.size)}</span><span class="st">${ic('star',13,2.4)}</span></div>`).join('')}</div>`;
 const m=c.items[0];return `<div class="bigprev">${thEl(m.p,480,'data-fit="1"')}</div>`}
function cardHTML(c){const m=main(c);const s=sugOf(c);
 return `<div class="card t-${tierOf(c)} enter" id="card"><div class="badges">${safeLabel(c)?`<span class="badge safe">${ic('shield',14)}${esc(safeLabel(c))}</span>`:tierOf(c)==='warn'?`<span class="badge chk">${ic('info',14)}${c.reason==='app'?t('appB'):t('checkB')}</span>`:''}${multi(c)&&c.k!=='photos'?`<span class="badge">${c.items.length} ${c.k==='versions'?(S.lang==='he'?'גרסאות':'versions'):(S.lang==='he'?'פריטים':'items')}</span>`:''}${isCache(c)&&c.running?`<span class="badge warn">${ic('plug',14)}${tf('closeFirst',{a:c.running})}</span>`:''}</div>
 <div class="ctools">${multi(c)?`<button data-x="cmp" aria-label="${t('compare')}" title="${t('compare')} (C)">${ic('grid',18)}</button>`:''}<button data-x="info" aria-label="${t('info')}" title="${t('info')} (I)">${ic('info',18)}</button>${!isBatch(c)&&!isCache(c)?`<button data-x="why" aria-label="${t('why')}" title="${t('why')}">${ic('spark',18)}</button>`:''}<button data-x="prev" class="${S.peek?'on':''}" aria-label="${t('preview')}" title="${t('preview')} (Space)">${ic('eye',18)}</button></div>
 <div class="cvis">${visHTML(c)}</div><div class="cbody"><div class="crow"><span class="crowl">${isBatch(c)||isCache(c)?'':icEl(m.p)}<span class="cname" dir="${FD()}">${esc(nameOf(c))}</span></span><span class="csize" id="csz">${fmt(sizeOf(c))}</span></div>
 <div class="cnote">${ic(tierOf(c)==='warn'?'info':'shield',15)}<span>${esc(noteOf(c))}</span></div>${s?`<div class="csug">${ic('spark',14)}${t('sug')} ${esc(sugText(c))}</div>`:''}
 <div class="cfoot"><span class="small mute" dir="ltr" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(dirOf(m.p))}</span><span class="row" style="gap:6px;flex-wrap:nowrap">${isBatch(c)||isCache(c)?'':`<button class="ibtn" data-x="open" title="${t('open')} (O)" aria-label="${t('open')}">${ic('ext',17)}</button>`}<button class="ibtn" data-x="show" title="${t('showIn')} (E)" aria-label="${t('showIn')}">${ic('folder',17)}</button></span></div></div>
 <div class="hint k">${ic('check',34,2.6)}</div><div class="hint b">${ic('tray',32,2.2)}</div><div class="hint d">${ic('help',32,2.2)}</div></div>`}
function actsHTML(c){const s=sugOf(c);const B=(a,icn,sm)=>{const lab=a==='keep'&&(isBatch(c)||isCache(c))?t('skip'):t(a);return `<button class="ab${sm?' sm':''}${s===a?' sug':''}" data-a="${a}" style="--c:${COL[a]}" aria-label="${lab}"><span class="o">${ic(icn,sm?22:26,2.2)}</span><span class="lb">${lab}</span></button>`};
 if(c.k==='hebfix')return B('fix','text')+B('keep','check');if(isCache(c))return (c.running&&c.closable?B('clear','x').replace(`>${t('clear')}<`,`>${t('closeClear')}<`):B('clear','tray'))+B('keep','check');
 if(c.reason==='app')return `<button class="ab sm" data-a="uninstall" style="--c:var(--acc)"><span class="o">${ic('x',22,2.2)}</span><span class="lb">${t('uninstall')}</span></button>`+B('keep','check');
 return B('bin','tray')+B('notsure','help',1)+(c.dest?B('move','fmove',1):'')+B('keep','check')}

/* ---------- preview panel ---------- */
function peekHTML(c){const m=main(c);return `<aside class="peek${S.peek?' on':''}" id="peek"><div class="pk"><div class="pkh"><span class="appc">${isBatch(c)||isCache(c)?`<i>${ic(isCache(c)?'layers':'copy',15)}</i>`:icEl(m.p)}<span style="overflow:hidden;text-overflow:ellipsis" dir="${FD()}">${esc(isBatch(c)?nameOf(c):m.name)}</span></span><button class="ibtn" id="pkx" aria-label="Close">${ic('x',16)}</button></div><div class="pkv" id="pkv"></div><div class="pkm" id="pkm"></div><div class="pkf">${isBatch(c)||isCache(c)?'':`<button class="btn pri" data-x="open">${ic('ext',16)}${t('open')}</button>`}<button class="btn" data-x="show">${ic('folder',16)}${t('showIn')}</button></div></div></aside>`}
async function fillPeek(c){const v=$('pkv'),mm=$('pkm');if(!v||!c)return;const m=main(c);
 const meta=[[t('where'),`<span dir="ltr">${esc(dirOf(m.p))}</span>`],[t('size'),fmt(isBatch(c)?sizeOf(c):m.size||0)],[t('modified'),dt(m.mtime)],[t('type'),m.isDir?t('folder'):(extOf(m.name).toUpperCase()||'—')]];
 mm.innerHTML=meta.map(([a,b])=>`<p><span>${a}</span><span>${b}</span></p>`).join('');
 if(!S.peek)return;
 if(isCache(c)){v.innerHTML=`<div class="rows">${c.items.map(x=>`<div class="rw"><span class="th">${ic('layers',22)}</span><span><b dir="ltr">${esc(x.name)}</b><small dir="ltr">${esc(x.p)}</small></span><span class="small mute">${fmt(x.size)}</span></div>`).join('')}</div>`;return}
 if(c.k==='hebfix'){v.innerHTML=`<div class="rows">${c.items.map(x=>`<div class="rw"><span class="th"><span data-ic="${esc(x.p)}"></span></span><span><b dir="${FD()}">${esc(x.newName)}</b><small dir="ltr">${esc(x.name)}</small></span><span></span></div>`).join('')}</div>`;hydrate(v);return}
 if(isBatch(c)){v.innerHTML=`<div class="rows">${c.items.slice(0,200).map((x,i)=>`<div class="rw"><span class="th">${x.isDir?`<span data-ic="${esc(x.p)}"></span>`:thEl(x.p,90)}</span><span><b dir="${FD()}">${esc(x.name)}</b><small dir="ltr">${x.keeper?esc(t('sameAs')+' '+x.keeper):esc(dirOf(x.p))}</small></span><span class="small mute">${fmt(x.size)}</span></div>`).join('')}</div>`;hydrate(v);return}
 if(m.isDir){v.innerHTML='<div class="rows"></div>';const list=await window.api.list(m.p);if(!v.isConnected)return;v.firstChild.innerHTML=list.map(x=>`<div class="rw"><span class="th"><span data-ic="${esc(x.p)}"></span></span><span><b dir="${FD()}">${esc(x.name)}</b></span><span class="small mute">${x.isDir?'':fmt(x.size)}</span></div>`).join('');hydrate(v);return}
 if(TEXT.has(extOf(m.name))){const tx=await window.api.text(m.p);if(!v.isConnected)return;v.innerHTML=`<div class="logv">${esc(tx||'')}</div>`;return}
 v.innerHTML=`<div class="bigprev" style="padding:10px">${thEl(m.p,800,'data-fit="1"')}</div>`;hydrate(v)}
function togglePeek(){S.peek=!S.peek;const p=$('peek');if(p)p.classList.toggle('on',S.peek);document.querySelectorAll('[data-x=prev]').forEach(e=>e.classList.toggle('on',S.peek));if(S.peek)fillPeek(Q[S.idx]);sfx(S.peek?560:480,.05)}
async function checkLock(c){if(c&&isCache(c)&&c.running){c.locked=true;return}if(!c||c.k!=='file'||c.items[0].isDir)return;const l=await window.api.inUse(c.items[0].p);if(!l||Q[S.idx]!==c)return;c.locked=true;
 const card=$('card');const bd=card&&card.querySelector('.badges');if(bd&&!bd.querySelector('.badge.warn'))bd.insertAdjacentHTML('beforeend',`<span class="badge warn">${ic('plug',14)}${t('lockedB')}</span>`)}

/* ---------- open, show, away ---------- */
async function openFile(p){const r=await window.api.open(p);if(r)toast(t('openFail'))}
window.api.on('app:back',()=>{toast(t('welcome'));const c=$('card');if(c){c.classList.remove('enter');void c.offsetWidth;c.classList.add('enter')}});

/* ---------- drag and decide ---------- */
let drag=null,busy=false;
function bindCard(){const card=$('card'),c=Q[S.idx];if(!card)return;card._tx=0;card._ty=0;
 card.addEventListener('animationend',()=>card.classList.remove('enter','shake'));
 $('stage').querySelectorAll('[data-x]').forEach(b=>b.onclick=e=>{e.stopPropagation();const x=b.dataset.x,m=main(c);
  if(x==='info')card.classList.toggle('det');else if(x==='prev')togglePeek();else if(x==='open')openFile(m.p);else if(x==='show')window.api.show(m.p);else if(x==='cmp')openCmp();else if(x==='why')whyFile(m.p)});
 if($('pkx'))$('pkx').onclick=togglePeek;
 card.querySelectorAll('[data-w]').forEach(w=>w.onclick=e=>{e.stopPropagation();const i=+w.dataset.w;const k=c.win.indexOf(i);if(k>=0){if(c.k==='dups'&&c.win.length<=1){toast(t('keepOne'));return}c.win.splice(k,1)}else c.win.push(i);w.classList.toggle('win');$('csz').textContent=fmt(sizeOf(c));sfx(660,.06);if(S.peek)fillPeek(c)});
 card.addEventListener('pointerdown',e=>{if(busy||e.target.closest('button,[data-w]')||e.button>0)return;const sc=e.target.closest('.scroll');if(sc&&(sc.scrollHeight>sc.clientHeight+2)&&e.offsetX>sc.clientWidth-14)return;drag={x:e.clientX,y:e.clientY,dx:0,dy:0};card.setPointerCapture(e.pointerId);card.style.transition='none'});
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
 if(a==='uninstall'){window.api.uninstall();toast(t('uninstallHint'));return}
 const mm=main(c);if(a==='bin'&&c.k==='file'&&mm.isDir&&((mm.count||0)>100||(mm.size||0)>1e9)&&!c.confirmed){spring(card);confirmFolder(c);return}
 if(a==='clear'&&isCache(c)){commit('clear');return}
 if((a==='bin'||a==='move'||a==='clear')&&c.locked){spring(card);card.classList.add('shake');toast(isCache(c)?tf('oCacheRun',{a:c.running}):t('locked'));sfx(180,.12,'square');return}
 if(a==='move'&&!c.dest)return;if(a==='fix'&&c.k!=='hebfix')return;if(a==='clear'&&!isCache(c))return;
 if(a==='bin'&&isGroup(c)&&c.win.length===c.items.length){a='keep'}
 if(a==='notsure'){$('play').classList.add('asking');$('acts').classList.remove('nolabels');sfx(440,.05);return}
 commit(a)}
function clearWithProgress(c){const box=$('cprogb');
 box.innerHTML=`<div class="cpi">${ic('layers',26)}</div><b id="cpT">${esc(tf('closing',{a:c.app}))}</b><div class="bar big"><i id="cpBar" style="width:0%"></i></div><span class="small mute" id="cpS">&nbsp;</span><button class="btn" id="cpX" style="height:40px">${ic('x',15)}${t('stop')}</button>`;
 $('cprog').classList.add('on');$('cpX').onclick=()=>{window.api.cacheCancel();$('cpX').disabled=true};
 return Promise.resolve(window.api.cacheClear(c.cacheId,!!c.closable)).catch(e=>({freed:0,skipped:0,error:String(e.message||e)})).then(r=>{$('cprog').classList.remove('on');return r||{freed:0,skipped:0,error:'unknown'}})}
window.api.on('cache:progress',p=>{const T=$('cpT'),B=$('cpBar'),Sx=$('cpS');if(!T)return;
 if(p.phase==='closing'){T.textContent=tf('closing',{a:p.app});B.parentElement.classList.add('ind')}
 else if(p.phase==='listing'){T.textContent=t('preparing');B.parentElement.classList.add('ind')}
 else{B.parentElement.classList.remove('ind');T.textContent=tf('clearingX',{a:p.app});const f=p.total?p.freed/p.total:(p.count?p.done/p.count:1);B.style.width=Math.round(f*100)+'%';Sx.textContent=`${fmt(p.freed)} / ${fmt(p.total)} · ${p.done.toLocaleString()} / ${p.count.toLocaleString()}`}});
async function confirmFolder(c){const m=main(c);
 $('simb').innerHTML=`<div class="cpi" style="color:var(--warn);background:color-mix(in srgb,var(--warn) 14%,var(--panel))">${ic('folder',26)}</div><b>${t('bigT')}</b><p class="mute" style="margin:0" dir="${FD()}">${esc(m.name)} · ${esc(tf('bigText',{n:(m.count||0).toLocaleString(),s:fmt(m.size||0)}))}</p><div class="simlist" id="bigL"><div class="tl"><span class="spin"></span></div></div><div class="simbtns"><button class="btn pri danger2" data-y>${ic('tray',16)}${t('bigYes')}</button><button class="btn" data-n>${t('cancel')}</button></div>`;
 $('sim').classList.add('on');$('simb').querySelector('[data-y]').onclick=()=>{$('sim').classList.remove('on');c.confirmed=true;act('bin')};$('simb').querySelector('[data-n]').onclick=()=>$('sim').classList.remove('on');
 const l=await window.api.list(m.p);const L=$('bigL');if(L){L.innerHTML=l.slice(0,12).map(x=>`<div class="hf"><span class="fti" data-ic="${esc(x.p)}"></span><span class="fn"><b dir="${FD()}">${esc(x.name)}</b></span><span class="small mute">${x.isDir?'':fmt(x.size)}</span></div>`).join('')+(l.length>12?`<div class="small mute">+${l.length-12}</div>`:'');hydrate(L)}}
function pathsFor(c,a){if(a==='keep'||a==='notsure'||a==='clear')return [];if(a==='fix'){const k=kept(c);return c.items.filter((_,i)=>!k.includes(i)).map(x=>x.p)}if(c.k==='file')return [c.items[0].p];const k=kept(c);return c.items.filter((_,i)=>!k.includes(i)).map(x=>x.p)}
async function commit(a){const c=Q[S.idx];const card=$('card');busy=true;const grp=isGroup(c)&&a==='bin';
 const paths=pathsFor(c,a);
 let fsP;
 if(a==='fix'){const k=kept(c);fsP=window.api.rename(c.items.filter((_,i)=>!k.includes(i)).map(x=>({p:x.p,newName:x.newName})))}
 else if(a==='clear'){fsP=clearWithProgress(c).then(r=>r.running?{done:[],skipped:[{p:'',reason:'running'}],running:r.running}:r.error?{done:[],skipped:[],failed:r.error}:{done:[],skipped:[],freed:r.freed,cleared:true,left:r.skipped||0})}
 else fsP=paths.length?window.api.apply({action:a==='move'?'move':'quarantine',paths,dest:c.dest,sizes:Object.fromEntries(c.items.map(x=>[x.p,x.size||0]))}):Promise.resolve({done:[],skipped:[]});
 const xp=isGroup(c)?25:isBatch(c)?15:10;
 const now=Date.now();S.flow=now-S.last<6000?Math.min(8,S.flow+1):1;S.last=now;$('stage').style.setProperty('--flow',S.flow/8);
 const target=a==='bin'?$('trayB'):a==='notsure'?$('maybeB'):null;
 sfx({keep:620,bin:330,move:520,notsure:440}[a]*(1+S.flow*.025),.09);
 if(a==='clear'){await fsP;}
 if(grp)card.querySelectorAll('[data-w]').forEach(w=>{if(!c.win.includes(+w.dataset.w))w.classList.add('lose')});
 await new Promise(r=>setTimeout(r,grp?330:0));
 const r=card.getBoundingClientRect();let tf;
 if(target&&!grp){const g=target.getBoundingClientRect();tf=`translate(${card._tx+(g.left+g.width/2)-(r.left+r.width/2)}px,${card._ty+(g.top+g.height/2)-(r.top+r.height/2)}px) scale(.06) rotate(${dirF()*-14}deg)`}
 else if(a==='move'||a==='fix'||a==='clear')tf=`translate(${card._tx}px,${card._ty-innerHeight*.7}px) scale(.5) rotate(${dirF()*8}deg)`;
 else tf=`translate(${dirF()*innerWidth*.75}px,${card._ty-30}px) rotate(${dirF()*22}deg)`;
 card.style.transition='transform .5s var(--fly),opacity .5s';card.style.transform=tf;card.style.opacity=a==='keep'||grp||a==='move'||a==='fix'||a==='clear'?'0':'.3';
 const [res]=await Promise.all([fsP,new Promise(r=>setTimeout(r,a==='keep'?260:470))]);
 const doneN=res.done.length,skipN=res.skipped.length;
 if(res.failed){busy=false;playView();toast(t('cacheFail'));sfx(180,.12,'square');return}
 if(res.running){busy=false;c.locked=true;c.running=res.running;playView();toast(tf('oCacheRun',{a:res.running}));sfx(180,.12,'square');return}
 if(paths.length&&!doneN){busy=false;playView();toast(tf2('skipped',{n:skipN}));sfx(180,.12,'square');return}
 const bytes=res.cleared?(res.freed||0):res.done.reduce((s,x)=>s+(x.size||0),0);
 if(target){const g=target.getBoundingClientRect();burst(g.left+g.width/2,g.top+g.height/2,HEX[a],a==='notsure'?10:18);target.classList.remove('bump');void target.offsetWidth;target.classList.add('bump')}else burst(r.left+r.width/2,r.top+r.height/2,HEX[a],22);
 const ob=S.bytes,ox=S.xp;if(a==='bin'||a==='clear')S.bytes+=bytes;S.xp+=xp;S.dec++;if(a==='bin')S.quar+=doneN;
 c.decided=a==='notsure'?'maybe':a;
 const prot=a==='keep'&&c.k==='file'&&!isCache(c)&&!isBatch(c);if(prot)protectPath(main(c).p,true);
 const h={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),a,label:nameOf(c),p:main(c).p,bytes,xp,done:res.done,cid:c.id,undone:false,noUndo:a==='clear',prot};
 S.hist.push(h);if(S.hist.length>400)S.hist=S.hist.slice(-400);save({hist:S.hist,xp:S.xp});
 const lvUp=Math.floor(S.xp/100)>Math.floor(ox/100);S.idx++;busy=false;
 let msg=a==='bin'?t('mQ')+' · '+fmt(bytes):a==='keep'?t('mK'):a==='notsure'?t('mM'):a==='fix'?t('fix')+' · '+doneN:a==='clear'?t('cleared')+' · '+fmt(bytes)+(res.left?' · '+tf('cacheLeft',{n:res.left.toLocaleString()}):''):t('mMv')+' '+destLabel(c);if(skipN)msg+=' · '+tf2('skipped',{n:skipN});
 if(res.done.some(d=>d.hold))msg=t('holdNote');
 playView();roll($('cb'),ob,S.bytes,fmt);roll($('cx'),ox,S.xp,v=>Math.round(v));toast(msg,a==='clear'?{}:{undo:h.id});
 if(S.idx>=Q.length){sfx(523,.12);setTimeout(()=>sfx(659,.12),110);setTimeout(()=>sfx(784,.25),220)}else if(lvUp)confetti(50);
 window.api.qInfo().then(q=>QI=q);noteDecision(c,a)}
/* ---------- "do the same for similar cards" ---------- */
const CATS={video:['mp4','mov','mkv','avi','m4v','webm','mxf','wmv'],image:['jpg','jpeg','png','heic','gif','webp','bmp','tif','tiff','psd','cr2','cr3','raw'],audio:['mp3','wav','flac','m4a','aac','ogg','aif','aiff'],doc:['pdf','doc','docx','txt','rtf','xls','xlsx','csv','ppt','pptx','odt'],archive:['zip','rar','7z','gz','tar'],app:['exe','msi','msix'],project:['prproj','aep','drp','blend','fig','ai']};
const catOf=n=>{const e=extOf(n);for(const[k,v] of Object.entries(CATS))if(v.includes(e))return k;return 'other'};
function simKeys(c){if(!c||isCache(c)||c.locked)return null;
 if(c.k==='dups'){const k=catOf(c.items[0].name);return {narrow:'dups:'+k,broad:'dups',nl:tf('simDups',{k:t('cat_'+k)}),bl:t('simDupsAll')}}
 if(c.k==='empty'||c.k==='partial'||c.k==='hebfix'||c.k==='photos'||c.k==='versions')return {narrow:c.k,broad:c.k,nl:t('sim_'+c.k)};
 if(c.k==='file'&&['installer','extracted','screenshot','sensitive'].includes(c.reason))return {narrow:'file:'+c.reason,broad:'file:'+c.reason,nl:t('sim_'+c.reason)};
 return null}
const sameSet=(a,b)=>a&&b&&a.length===b.length&&a.every(x=>b.includes(x));
function usedSuggestion(c,a){if(a!==sugOf(c))return false;if(isGroup(c))return sameSet(c.win,c.win0||c.win);return !(c.kc&&c.kc.length)}
let STREAK={key:null,a:null,n:0};const ASKED=new Set();
function noteDecision(c,a){const k=simKeys(c);if(!k||!usedSuggestion(c,a)||a==='notsure'){STREAK={key:null,a:null,n:0};return}
 if(STREAK.key===k.narrow&&STREAK.a===a)STREAK.n++;else STREAK={key:k.narrow,a,n:1};
 if(STREAK.n<2||ASKED.has(k.narrow+'|'+a))return;
 const rest=Q.slice(S.idx).filter(x=>!x.decided&&sugOf(x)===a&&simKeys(x));
 const narrow=rest.filter(x=>simKeys(x).narrow===k.narrow),broad=rest.filter(x=>simKeys(x).broad===k.broad);
 if(!narrow.length)return;ASKED.add(k.narrow+'|'+a);setTimeout(()=>askSimilar(k,a,narrow,broad),550)}
function askSimilar(k,a,narrow,broad){const tot=l=>fmt(l.reduce((s,x)=>s+sizeOf(x),0));const act={bin:t('simQ'),keep:t('simK'),move:t('simMv'),fix:t('simFix')}[a]||t(a);
 $('simb').innerHTML=`<div class="cpi" style="color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,var(--panel))">${ic('zap',26)}</div><b>${t('simT')}</b><p class="mute" style="margin:0">${tf('simText',{a:act})}</p>
 <div class="simlist">${narrow.slice(0,5).map(x=>`<div class="hf"><span class="fti" data-ic="${esc(main(x).p)}"></span><span class="fn"><b dir="${FD()}">${esc(nameOf(x))}</b><small dir="ltr">${esc(dirOf(main(x).p))}</small></span><span class="small mute">${fmt(sizeOf(x))}</span></div>`).join('')}${narrow.length>5?`<div class="small mute">+${narrow.length-5}</div>`:''}</div>
 <div class="simbtns"><button class="btn pri" data-sim="n">${ic('check',16)}${esc(k.nl)} · ${narrow.length}${a==='bin'?' · '+tot(narrow):''}</button>${broad.length>narrow.length?`<button class="btn" data-sim="b">${ic('check',16)}${esc(k.bl)} · ${broad.length}${a==='bin'?' · '+tot(broad):''}</button>`:''}<button class="btn" data-sim="x">${t('simNo')}</button></div>`;
 $('sim').classList.add('on');hydrate($('simb'));sfx(620,.07);
 $('simb').querySelectorAll('[data-sim]').forEach(b=>b.onclick=()=>{$('sim').classList.remove('on');const w=b.dataset.sim;if(w==='n')bulkApply(narrow,a,k.nl);else if(w==='b')bulkApply(broad,a,k.bl)})}
async function bulkApply(list,a,label){busy=true;const box=$('cprogb');
 box.innerHTML=`<div class="cpi" style="color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,var(--panel))">${ic('zap',26)}</div><b>${esc(label)}</b><div class="bar big"><i id="bpBar" style="width:0%"></i></div><div class="bpRow"><b id="bpPct">0%</b><span class="small mute" id="bpN"></span></div><span class="small mute bpNow" id="bpNow" dir="${FD()}">&nbsp;</span>`;$('cprog').classList.add('on');
 let res={done:[],skipped:[]};const total=list.length;
 const up=(k,name)=>{const pct=Math.round(k/total*100);$('bpBar').style.width=pct+'%';$('bpPct').textContent=pct+'%';$('bpN').textContent=tf('ofN',{a:Math.min(k+1,total),b:total});$('bpNow').textContent=name||''};
 for(let k=0;k<total;k++){const c=list[k];up(k,nameOf(c));let r={done:[],skipped:[]};
  try{if(a==='fix')r=await window.api.rename(c.items.map(x=>({p:x.p,newName:x.newName})));
   else if(a==='bin'||a==='move'){const paths=pathsFor(c,a);if(paths.length)r=await window.api.apply({action:a==='move'?'move':'quarantine',paths,dest:a==='move'?c.dest:undefined})}}catch(e){}
  res.done.push(...r.done);res.skipped.push(...r.skipped)}
 up(total,'');await new Promise(r=>setTimeout(r,250));
 $('cprog').classList.remove('on');
 const bytes=a==='bin'?res.done.reduce((s,x)=>s+(x.size||0),0):0;const ob=S.bytes,ox=S.xp;
 for(const c of list){c.decided=a;const i=Q.indexOf(c);if(i>S.idx)Q.splice(i,1)}
 S.bytes+=bytes;S.xp+=list.length*10;S.dec+=list.length;if(a==='bin')S.quar+=res.done.length;
 const h={id:Date.now().toString(36)+'s',t:Date.now(),a,label:tf('simHist',{n:list.length,k:label}),p:'',bytes,xp:list.length*10,done:res.done,cids:list.map(c=>c.id),undone:false};
 S.hist.push(h);save({hist:S.hist.slice(-400),xp:S.xp});busy=false;
 playView();roll($('cb'),ob,S.bytes,fmt);roll($('cx'),ox,S.xp,v=>Math.round(v));confetti(60);sfx(784,.15);
 toast(tf('simDone',{n:list.length})+(bytes?' · '+fmt(bytes):'')+(res.skipped.length?' · '+tf('skipped',{n:res.skipped.length}):''),{undo:h.id});window.api.qInfo().then(q=>QI=q)}
const tf2=tf;
async function undoEntry(h){if(!h||h.undone||h.noUndo)return;h.undone=true;
 if(h.a==='keep'&&h.prot)await protectPath(h.p,false);
 if(h.done&&h.done.length)await window.api.undo(h.done.filter(d=>!d.restored));
 S.xp=Math.max(0,S.xp-(h.xp||0));if(h.a==='plan'){const it=CHAT.find(x=>x.hid===h.id);if(it){it.undone=true;chatUp()}}if(h.a==='bin'){S.bytes=Math.max(0,S.bytes-(h.bytes||0));S.quar=Math.max(0,S.quar-(h.done||[]).length)}S.dec=Math.max(0,S.dec-1);
 save({hist:S.hist,xp:S.xp});toast(t('mR'));sfx(500,.08);QI=await window.api.qInfo();
 if(h.cids){for(const id of h.cids){const c2=ALL.find(x=>x.id===id);if(c2){c2.decided=null;if(!Q.includes(c2))Q.splice(S.idx,0,c2)}}S.dec=Math.max(0,S.dec-(h.cids.length-1));if(S.view==='play')playView()}
 const c=ALL.find(x=>x.id===h.cid);
 if(c&&main(c).p===h.p){c.decided=null;c.locked=false;const pos=Q.indexOf(c);if(pos>=0){Q.splice(pos,1);if(pos<S.idx)S.idx--}Q.splice(S.idx,0,c);
  if(S.view==='play'){playView();const card=$('card');if(card){card.classList.remove('enter');card.style.transition='none';card.style.transform='scale(.06)';card.style.opacity='0';void card.offsetWidth;card.style.transition='transform .5s var(--ease),opacity .4s';card.style.transform='';card.style.opacity='1'}}}
 if(S.view==='history')histView();else if(S.view==='home')home()}
function undoLast(){const h=[...S.hist].reverse().find(x=>!x.undone&&!x.noUndo);if(h&&!busy)undoEntry(h)}
function roll(el,a,b,f){if(!el||a===b)return;const t0=performance.now(),d=600;const step=n=>{const k=Math.min(1,(n-t0)/d),e=1-Math.pow(1-k,3);el.textContent=f(a+(b-a)*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
document.addEventListener('click',e=>{const p=$('pop');if(p&&p.classList.contains('on')&&!e.target.closest('#pop'))p.classList.remove('on')});

/* ---------- compare window ---------- */
let CM=null;
function openCmp(){const c=Q[S.idx];if(!c||!multi(c))return;const keep=c.items.map((_,i)=>kept(c).includes(i));CM={c,keep,i:0};$('cmp').classList.add('on');renderCmp(true);sfx(560,.06)}
function closeCmp(){$('cmp').classList.remove('on');CM=null}
function renderCmp(anim){const {c,keep,i}=CM;const it=c.items;const kN=keep.filter(Boolean).length;const qB=it.reduce((a,x,j)=>a+(keep[j]?0:(x.size||0)),0);const x=it[i];
 $('cmph').innerHTML=`<b dir="${FD()}">${esc(nameOf(c))}</b><button class="qa" data-q="all" style="--c:var(--ok)">${ic('check',16)}${t('keepAll')}</button>${c.k==='dups'?'':`<button class="qa" data-q="none" style="--c:var(--bad)">${ic('tray',16)}${t('quarAll')}</button>`}${isGroup(c)?`<button class="qa" data-q="best" style="--c:var(--acc)">${ic('star',16)}${t('keepBest')}</button>`:''}<span class="grow"></span><span class="small mute">${kN} ${t('keeping')} · ${it.length-kN} ${t('toQ')} · ${fmt(qB)}</span><button class="btn pri" id="cmpa" style="height:44px">${ic('check',18)}${t('apply')}</button><button class="ibtn" id="cmpx" aria-label="Close">${ic('x',18)}</button>`;
 const big=$('cmpbig');big.className='cmpbig '+(keep[i]?'k':'q')+(anim?' anim':'');
 if(x.isDir){big.innerHTML='<div class="rows" style="align-self:start;max-height:100%;overflow:auto"></div>';window.api.list(x.p).then(l=>{if(!CM||CM.i!==i)return;big.firstChild.innerHTML=l.map(y=>`<div class="rw"><span class="th"><span data-ic="${esc(y.p)}"></span></span><span><b dir="${FD()}">${esc(y.name)}</b></span><span class="small mute">${y.isDir?'':fmt(y.size)}</span></div>`).join('');hydrate(big)})}
 else{big.innerHTML=`<div class="bigprev">${thEl(x.p,1000,'data-fit="1"')}</div>`;hydrate(big)}
 const sub=c.k==='dups'?dirOf(x.p)+' · '+fmt(x.size||0)+' · '+dt(x.mtime):x.newName?'→ '+x.newName:x.model?[x.model,x.w&&x.h?x.w+'×'+x.h:'',fmt(x.size||0),x.blurry?(S.lang==='he'?'מטושטשת':'blurry'):''].filter(Boolean).join(' · '):x.keeper?t('sameAs')+' '+x.keeper:[dt(x.mtime),x.isDir?tf('filesN',{n:x.count||0}):'',fmt(x.size||0),x.uniq>0?tf('uniqN',{n:x.uniq}):''].filter(Boolean).join(' · ');
 $('cmpi').innerHTML=`<span class="nm"><b dir="${FD()}">${esc(x.name)}</b><span dir="auto">${esc(sub)} · ${i+1}/${it.length}</span></span><span class="kq"><button data-s="o" title="${t('open')}">${ic('ext',18)}</button><button data-s="e" title="${t('showIn')}">${ic('folder',18)}</button><button data-s="k" class="${keep[i]?'on':''}">${ic('check',18)}${t('keep')} <kbd>K</kbd></button><button data-s="q" class="${keep[i]?'':'on'}">${ic('tray',18)}${t('bin')} <kbd>Q</kbd></button></span>`;
 $('strip').innerHTML=it.slice(0,300).map((y,j)=>`<button class="sti${j===i?' on':''}${keep[j]?'':' q'}" data-j="${j}">${y.isDir?`<span data-ic="${esc(y.p)}"></span>`:thEl(y.p,200)}<span class="nmx" dir="${FD()}">${esc(y.name)}</span><span class="sb" id="sb${j}">${ic(keep[j]?'check':'tray',12,2.6)}</span></button>`).join('');
 hydrate($('strip'));
 $('cmpp').innerHTML=ic(rtl()?'cr':'cl',22);$('cmpn').innerHTML=ic(rtl()?'cl':'cr',22);
 $('cmph').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{CM.keep=CM.keep.map((_,j)=>b.dataset.q==='all'?true:b.dataset.q==='none'?false:c.win0.includes(j));sfx(b.dataset.q==='none'?330:620,.08);renderCmp()});
 $('cmpa').onclick=applyCmp;$('cmpx').onclick=closeCmp;
 $('cmpi').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=b.dataset.s;if(s==='o')openFile(x.p);else if(s==='e')window.api.show(x.p);else setCmp(s==='k')});
 $('strip').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{CM.i=+b.dataset.j;renderCmp(true)});
 const on=$('strip').querySelector('.on');if(on)on.scrollIntoView({block:'nearest',inline:'nearest'})}
function setCmp(k){if(CM.keep[CM.i]===k)return;if(!k&&CM.c.k==='dups'&&CM.keep.filter(Boolean).length<=1){toast(t('keepOne'));sfx(180,.1,'square');return}CM.keep[CM.i]=k;sfx(k?620:330,.06);renderCmp();const b=$('sb'+CM.i);if(b)b.classList.add('pop')}
function navCmp(d){const n=CM.c.items.length;CM.i=(CM.i+d+n)%n;renderCmp(true)}
function applyCmp(){const {c,keep}=CM;const k=keep.map((v,j)=>v?j:-1).filter(j=>j>=0);if(isGroup(c))c.win=k;else c.kc=k;closeCmp();
 if(k.length===c.items.length){playView();commit('keep');return}playView();commit(c.k==='hebfix'?'fix':'bin')}
$('cmpp').onclick=()=>navCmp(rtl()?1:-1);$('cmpn').onclick=()=>navCmp(rtl()?-1:1);

/* ---------- history ---------- */
const AI={keep:'check',bin:'tray',notsure:'help',move:'fmove',fix:'text',clear:'tray',plan:'spark',drop:'fmove'};
let HOPEN=new Set();
function histView(){const h=[...S.hist].reverse();
 $('history').innerHTML=`<div class="wrap"><h1>${t('history')}</h1>${h.length?`<div class="hl">${h.map(x=>{const m=Math.floor((Date.now()-x.t)/60000);const when=x.undone?t('undone'):m<1?t('now'):m<60?m+' '+t('min'):m<1440?Math.floor(m/60)+' '+t('hr'):dt(x.t);
  const canUndo=!x.undone&&!x.noUndo;const files=(x.done||[]).filter(d=>!d.mk);const card=ALL.find(c=>c.id===x.cid);const canChange=!x.undone&&!x.noUndo&&card;const open=HOPEN.has(x.id);
  return `<div class="hi${x.undone?' undone':''}${open?' open':''}"><span class="ic" style="--c:${COL[x.a]}">${ic(AI[x.a]||'check',18)}</span><button class="nm hx" data-hx="${x.id}"><bdi>${esc(x.label)}</bdi><br><span class="small mute">${x.a==='plan'?t('ai'):x.a==='drop'?t('dropzone'):t(x.a)}${x.bytes?' · '+fmt(x.bytes):''}${files.length>1?' · '+files.length+' '+t('files'):''}${files.length?' '+ic(open?'cl':'cr',12):''}</span></button><span class="small mute">${when}</span><span class="row" style="gap:6px;flex-wrap:nowrap">${canChange?`<button class="btn sm2" data-hc="${x.id}">${ic('undo',14)}${t('change')}</button>`:''}${canUndo?`<button class="ibtn" data-h="${x.id}" aria-label="${t('undo')}" title="${t('undo')}">${ic('undo',18)}</button>`:''}</span>
  ${open&&files.length?`<div class="hfiles">${!x.undone&&!x.purged&&(x.a==='bin'||x.a==='plan')&&files.some(d=>d.to&&!d.restored)?`<div class="row" style="justify-content:flex-end"><button class="btn sm2 danger" data-hp="${x.id}">${ic('x',14)}${t('purge')}</button></div>`:''}${files.map((d,k)=>`<div class="hf"><span data-ic="${esc(d.restored||x.undone?d.from:d.to)}" class="fti"></span><span class="fn"><b dir="${FD()}">${esc(base(d.from))}</b><small dir="ltr">${esc(dirOf(d.from))}</small></span>${d.restored||x.undone?`<span class="small mute">${t('restoredF')}</span>`:`<button class="btn sm2" data-hr="${x.id}" data-k="${k}">${ic('undo',14)}${t('restoreF')}</button>`}</div>`).join('')}</div>`:''}</div>`}).join('')}</div>`:`<div class="empty">${ic('hist',40,1.6)}<span>${t('empty')}</span></div>`}</div>`;
 const H=$('history');hydrate(H);
 H.querySelectorAll('[data-hx]').forEach(b=>b.onclick=()=>{const id=b.dataset.hx;HOPEN.has(id)?HOPEN.delete(id):HOPEN.add(id);histView()});
 H.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>undoEntry(S.hist.find(x=>x.id===b.dataset.h)));
 H.querySelectorAll('[data-hc]').forEach(b=>b.onclick=async()=>{const h=S.hist.find(x=>x.id===b.dataset.hc);const c=ALL.find(x=>x.id===h.cid);await undoEntry(h);if(c){if(!Q.includes(c)){Q.splice(S.idx,0,c)}go('play')}});
 H.querySelectorAll('[data-hp]').forEach(b=>b.onclick=async()=>{const h=S.hist.find(x=>x.id===b.dataset.hp);const r=await window.api.purge((h.done||[]).filter(d=>!d.restored),{title:t('purgeT'),msg:t('purgeMsg'),detail:t('purgeDetail'),del:t('purge'),cancel:t('cancel')});if(r.removed){h.purged=true;h.noUndo=true;save({hist:S.hist});toast(t('purged'));QI=await window.api.qInfo()}histView()});
 H.querySelectorAll('[data-hr]').forEach(b=>b.onclick=async()=>{const h=S.hist.find(x=>x.id===b.dataset.hr);const files=(h.done||[]).filter(d=>!d.mk);const d=files[+b.dataset.k];if(!d)return;const ok=await window.api.undo([d]);if(ok){d.restored=true;if(h.a==='bin'){S.bytes=Math.max(0,S.bytes-(d.size||0));S.quar=Math.max(0,S.quar-1)}if(files.every(f=>f.restored))h.undone=true;save({hist:S.hist});toast(t('mR'));sfx(500,.08);QI=await window.api.qInfo()}histView()});}

/* ---------- settings ---------- */
const CATI=['globe','search','shield','palette','spark'];let UPD='';
async function setView(){const seg=(id,opts,val)=>`<div class="seg" data-k="${id}">${opts.map((o,i)=>`<button class="${val===i?'on':''}" data-i="${i}">${o}</button>`).join('')}</div>`;
 const ver=await window.api.version();QI=await window.api.qInfo();const hasKey=await window.api.aiKeyHas();const st=await window.api.getSettings();const au=st.aiUsage||{in:0,out:0};const mi=['haiku','sonnet','opus'].indexOf(st.aiModel||'sonnet');
 const pages={0:`<div class="opt"><span>${t('lang')}</span>${seg('lang',['English','עברית'],S.lang==='he'?1:0)}</div><div class="row" style="justify-content:space-between;gap:16px"><span><b style="font-weight:500">${t('dropzone')}</b><br><span class="small mute">${t('dropHint')}</span></span><button class="sw${st.dropzone?' on':''}" id="dzT" aria-label="${t('dropzone')}"></button></div><div class="opt"><span>${t('version')} ${esc(ver)}</span><div class="upd"><button class="btn" id="updB">${ic('undo',16)}${t('checkUpd')}</button><span class="small mute" id="updS">${esc(UPD)}</span></div></div>`,
 1:`<div class="opt"><span>${t('scanFolders')}</span>${S.roots.length?S.roots.map(p=>`<div class="tile" style="cursor:default"><span class="ti">${ic('folder',18)}</span><span style="min-width:0"><b dir="${FD()}">${esc(rootName(p))}</b><span class="small mute" dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p)}</span></span><button class="x" data-rm="${esc(p)}" aria-label="Remove">${ic('x',15)}</button></div>`).join(''):''}<button class="btn" id="addR">${ic('fmove',16)}${t('addFolder')}</button></div>`,
 2:`<div class="opt"><span>${t('removeTo')}</span>${seg('removeTo',t('removeOpts'),S.removeTo==='quarantine'?1:0)}<span class="small mute">${t('removeHint')}</span></div>${QI.n?`<button class="btn" id="qRb">${ic('tray',16)}${t('toRbBtn')}</button>`:''}<div class="opt"><span>${tf('qInfo',{n:QI.n,s:fmt(QI.size)})}</span><div class="row"><button class="btn" id="qO">${ic('folder',16)}${t('qOpen')}</button><button class="btn" id="qE">${ic('x',16)}${t('qEmpty')}</button></div></div><div class="opt"><span>${t('protList')}</span>${(st.protected||[]).length?`<div class="hl" style="margin-top:0">${st.protected.slice().reverse().map(x=>`<div class="tile" style="cursor:default"><span class="ti" style="color:var(--acc)">${ic('shield',18)}</span><span style="min-width:0"><b dir="${FD()}">${esc(base(x.p))}</b><span class="small mute" dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.p)}</span></span><button class="x" data-unp="${esc(x.p)}" aria-label="Remove">${ic('x',15)}</button></div>`).join('')}</div>`:`<span class="small mute">${t('protNone')}</span>`}</div>`,
 4:`<div class="opt"><span>${t('aiProv')}</span>${seg('aiProv',t('aiProvs'),Math.max(0,PROVS.indexOf(st.aiProvider||'openrouter')))}</div>${(st.aiProvider||'openrouter')!=='ollama'?`<div class="row" style="justify-content:space-between;gap:16px"><span>${t('aiConsent')}</span><button class="sw${st.aiConsent?' on':''}" id="aiC" aria-label="${t('aiConsent')}"></button></div>`:`<span class="small mute">${t('aiConsentHint')}</span>`}${(st.aiProvider||'openrouter')==='ollama'?'':`<div class="opt"><span>${(st.aiProvider||'openrouter')==='claude'?t('aiKey'):t('aiKeyAny')}</span>${hasKey?`<div class="row"><span class="small">${ic('lock',14)} ${t('aiKeyOk')}</span><button class="btn" id="kRm">${t('remove')}</button></div>`:`<form class="row" id="kF"><input id="kIn" type="password" autocomplete="off" spellcheck="false" placeholder="${(st.aiProvider||'openrouter')==='claude'?'sk-ant-…':'API key'}" class="inp" dir="ltr"><button class="btn pri">${t('save')}</button></form><span class="small mute" id="kMsg"><a href="${{claude:'https://console.anthropic.com/settings/keys',gemini:'https://aistudio.google.com/apikey',openrouter:'https://openrouter.ai/keys'}[st.aiProvider||'openrouter']}" target="_blank" rel="noopener">${t('getKey')}</a></span>`}</div>`}
 ${(st.aiProvider||'openrouter')==='claude'?`<div class="opt"><span>${t('aiModel')}</span>${seg('aiModel',t('aiModels'),mi)}</div>`:''}<div class="small mute">${tf('aiUsage',{i:(au.in||0).toLocaleString(),o:(au.out||0).toLocaleString()})}</div><div class="notice">${ic('shield',18)}${t('aiPrivacy')}</div>`,
 3:`<div class="opt"><span>${t('effects')}</span>${seg('fx',t('fxo'),S.fx)}</div><div class="opt"><span>${t('labels')}</span>${seg('labels',t('labo'),S.labels)}</div><div class="row" style="justify-content:space-between"><span>${t('sound')}</span><button class="sw${S.sound?' on':''}" data-t="sound" aria-label="${t('sound')}"></button></div><div class="row" style="justify-content:space-between"><span>${t('rmo')}</span><button class="sw${S.rm?' on':''}" data-t="rm" aria-label="${t('rmo')}"></button></div>`};
 $('settings').innerHTML=`<div class="wrap"><h1>${t('settings')}</h1><div class="sets"><div class="cats">${t('cats').map((n,i)=>`<button class="cat${S.cat===i?' on':''}" data-c="${i}">${ic(CATI[i],19)}<span>${n}</span></button>`).join('')}</div><div class="page"><b>${t('cats')[S.cat]}</b>${pages[S.cat]}</div></div></div>`;
 const P=$('settings');P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{S.cat=+b.dataset.c;setView()});
 P.querySelectorAll('.seg[data-k]').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=s.dataset.k,i=+b.dataset.i;if(k==='lang')setLang(i?'he':'en');else if(k==='removeTo'){S.removeTo=i?'quarantine':'recycle';save({removeTo:S.removeTo});setView()}else if(k==='aiModel'){const m=['haiku','sonnet','opus'][i];save({aiModel:m,aiModels:{...(st.aiModels||{}),claude:'claude-'+m+'-5-5'}}).then(setView)}else if(k==='aiProv'){const p=PROVS[i];save(p==='claude'?{aiProvider:p,allowPaidAI:true}:{aiProvider:p}).then(setView)}else{S[k]=k==='sessionSize'?[10,25,50][i]:i;save({[k]:S[k]});setView()}}));
 P.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;S[k]=!S[k];save({[k]:S[k]});document.documentElement.classList.toggle('rm',S.rm);setView()});
 P.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{S.roots=S.roots.filter(r=>r!==b.dataset.rm);delete S.sel[b.dataset.rm];save({roots:S.roots,sel:S.sel});setView()});
 if($('addR'))$('addR').onclick=async()=>{const ps=await window.api.pickFolders();ps.forEach(p=>{if(!S.roots.includes(p))S.roots.push(p);S.sel[p]=1});save({roots:S.roots,sel:S.sel});setView()};
 if($('updB'))$('updB').onclick=()=>{UPD='…';$('updS').textContent=UPD;window.api.checkUpdate()};
 if($('qO'))$('qO').onclick=()=>window.api.qOpen();
 if($('qRb'))$('qRb').onclick=async()=>{const n=await window.api.qToRecycle();toast(tf('toRbDone',{n}));QI=await window.api.qInfo();setView()};
 if($('dzT'))$('dzT').onclick=async()=>{await window.api.setDropzone(!st.dropzone);setView()};
 if($('kRm'))$('kRm').onclick=async()=>{await window.api.aiKeyClear();setView()};
 if($('aiC'))$('aiC').onclick=async()=>{await save({aiConsent:!st.aiConsent});setView()};
 P.querySelectorAll('[data-unp]').forEach(b=>b.onclick=async()=>{if(await protectPath(b.dataset.unp,false)){toast(t('protectOff'));setView()}});
 if($('kF'))$('kF').onsubmit=async e=>{e.preventDefault();const r=await window.api.aiKeySet($('kIn').value);if(r.ok){toast(t('aiKeyOk'));setView()}else $('kMsg').textContent=r.reason==='format'?t('aiKeyBad'):t('aiKeyEnc')};
 if($('qE'))$('qE').onclick=async()=>{const r=await window.api.qEmpty(30,{title:t('qTitle'),msg:t('qMsg'),detail:t('qDetail'),del:t('qDel'),cancel:t('cancel')});if(r.none)toast(t('qNone'));else if(r.removed)toast(tf('qDone',{n:r.removed}));setView()}}
function setLang(l){S.lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='he'?'rtl':'ltr';$('tund').setAttribute('aria-label',t('undo'));save({lang:l});go(S.view)}
window.api.on('upd',u=>{const m={none:t('updNone'),available:tf('updAvail',{v:u.v}),progress:tf('updProg',{p:u.p}),ready:tf('updReady',{v:u.v}),error:tf('updErr',{m:u.m}),dev:t('updDev')}[u.s]||'';UPD=m;if($('updS'))$('updS').textContent=m;
 if(u.s==='ready')toast(m,{action:{label:t('restart'),fn:()=>window.api.installUpdate()},stay:true})});

/* ---------- AI assistant chat ---------- */
let CHAT=[],AIBUSY=false,HASKEY=false,INDEXED=0;const TOOLN={search_files:'tSearch',summarize:'tSum',list_folder:'tList',find_related:'tRel',ask_user:'tAsk',propose_plan:'tPlan'};
const md=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>').split('\n').map(l=>/^\s*[-•]\s+/.test(l)?'<li>'+l.replace(/^\s*[-•]\s+/,'')+'</li>':l).join('\n').replace(/(<li>.*<\/li>\n?)+/g,m=>'<ul>'+m.replace(/\n/g,'')+'</ul>').replace(/\n/g,'<br>');
const ACT={create_folder:['aCreate','folder'],move:['aMove','fmove'],rename:['aRename','text'],quarantine:['aQuar','tray']};
let RECENT=[],LASTREQ='',AIOPEN=false;
function toggleAI(on){AIOPEN=on??!AIOPEN;$('aip').classList.toggle('on',AIOPEN);$('fab').classList.toggle('on',AIOPEN);if(AIOPEN){renderChat();setTimeout(()=>{const ta=$('aiIn');if(ta)ta.focus()},60)}}
$('fab').innerHTML=ic('spark',24,2);$('fab').onclick=()=>toggleAI();
async function renderChat(){HASKEY=await window.api.aiKeyHas();INDEXED=await window.api.aiIndexed();
 const el=$('aip');const pend=CHAT.findIndex(x=>(x.type==='ask'&&!x.answered)||(x.type==='plan'&&(x.state==='pending'||x.state==='running')));
 const shown=CHAT.map((it,i)=>i===pend?'':chatItem(it,i)).join('');
 el.innerHTML=`<div class="req"><div class="aih"><b>${ic('spark',16)}${t('ai')}</b><button class="ibtn" id="aiX" aria-label="Close">${ic('x',16)}</button></div>
 ${HASKEY&&INDEXED?`<div class="ctxp">${ic('eye',13)}<span dir="auto">${esc(t('seeing'))}: ${esc(ctxLabel())}</span></div>`:''}<form class="cin big" id="cin"><span class="sp">${ic('spark',20)}</span><textarea id="aiIn" rows="1" placeholder="${t('aiPh')}" dir="auto" ${HASKEY?'':'disabled'}></textarea><button type="button" class="ibtn mic" id="aiMic" title="${t('micT')}" aria-label="${t('micT')}" ${HASKEY?'':'disabled'}>${ic('mic',19)}</button><button class="btn pri" id="aiGo" aria-label="Send" ${HASKEY&&!AIBUSY?'':'disabled'}>${AIBUSY?'<span class="spin" style="border-top-color:#fff"></span>':ic('play',16,0).replace('fill="none"','fill="currentColor"')}</button></form>
 ${!HASKEY||!INDEXED?emptyChat():!LASTREQ?`<div class="chips">${t('aiChips').map(c=>`<button class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div><p class="small mute" style="text-align:center">${t('aiSub')}</p>`:''}
 ${LASTREQ?`<div class="out" id="msgs"><div class="rq" dir="auto">${ic('spark',15)}${esc(LASTREQ)}</div>${shown}${AIBUSY&&pend<0?'<div class="typing"><i></i><i></i><i></i></div>':''}${AIBUSY?`<div class="row small mute" style="gap:10px;margin-top:6px"><span id="aiStatT">${statTxt()}</span><button type="button" class="btn sm2" id="aiStop">${ic('x',14)}${t('stop')}</button></div>`:''}</div>`:''}
 ${RECENT.length?`<div class="recent"><div class="small mute">${t('recent')}</div>${RECENT.slice(-6).reverse().map(r=>`<button class="rrow" data-re="${esc(r.text)}" dir="auto">${ic('hist',15)}<span>${esc(r.text)}</span></button>`).join('')}</div>`:''}</div>`;
 bindChat(el);hydrate(el);$('aiX').onclick=()=>toggleAI(false);el.scrollTop=el.scrollHeight;
 const m=$('aim');if(pend>=0){$('aimb').innerHTML=chatItem(CHAT[pend],pend);m.classList.add('on');bindChat($('aimb'));hydrate($('aimb'))}else m.classList.remove('on')}
function emptyChat(){if(!HASKEY)return `<div class="aiempty"><p class="mute">${t('aiNoKey')}</p><button class="btn pri" data-go="key">${ic('lock',16)}${t('aiAddKey')}</button></div>`;
 return `<div class="aiempty"><p class="mute">${INDEXED?t('aiSub'):t('aiNoScan')}</p>${INDEXED?`<div class="chips">${t('aiChips').map(c=>`<button class="chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:`<button class="btn pri" data-go="scan">${ic('search',16)}${t('scanBtn')}</button>`}</div>`}
function fileRow(f){return `<div class="frow"><span data-ic="${esc(f.p)}" class="fti"></span><span class="fn"><b dir="${FD()}">${esc(f.name)}</b><small dir="ltr">${esc(dirOf(f.p))}</small></span><span class="small mute">${fmt(f.size)}</span><span class="small mute fdt">${dt(f.mtime)}</span><button class="ibtn" data-op="${esc(f.p)}" title="${t('open')}">${ic('ext',15)}</button><button class="ibtn" data-sh="${esc(f.p)}" title="${t('showIn')}">${ic('folder',15)}</button></div>`}
function chatItem(it,i){
 if(it.type==='user')return `<div class="bub me" dir="auto">${esc(it.text)}</div>`;
 if(it.type==='ai')return `<div class="bub" dir="auto">${md(it.text)}</div>`;
 if(it.type==='tool'){const live=AIBUSY&&i===CHAT.length-1;return `<div class="tl">${live?'<span class="spin"></span>':ic('check',13)}${t(TOOLN[it.name]||'tSearch')}${live?`<span class="small mute" id="aiProg" style="margin-inline-start:6px">${progTxt()}</span>`:it.n?`<span class="small mute" style="margin-inline-start:6px">· ${it.n.toLocaleString()} ${t('files')}</span>`:''}</div>`}
 if(it.type==='error')return `<div class="bub err">${esc(it.text)}${it.key?` <button class="btn" data-go="key" style="height:36px;margin-top:8px">${t('aiAddKey')}</button>`:''}</div>`;
 if(it.type==='files'){const n=it.open?it.files.length:Math.min(8,it.files.length);return `<div class="blk"><div class="bh">${ic('search',15)}${tf('filesTotal',{n:it.count,s:fmt(it.total)})}</div>${it.files.slice(0,n).map(fileRow).join('')}${it.files.length>8&&!it.open?`<button class="more2" data-more="${i}">${tf('showAll',{n:it.files.length})}</button>`:''}</div>`}
 if(it.type==='ask'){const done=it.answered;return `<div class="blk ask${done?' answered':''}"><div class="bq" dir="auto">${esc(it.question)}</div>${it.options.map((o,j)=>`<label class="opt2${it.sel.includes(o.id)?' on':''}"><input type="${it.multi?'checkbox':'radio'}" name="q${i}" data-ask="${i}" data-oid="${esc(o.id)}" ${it.sel.includes(o.id)?'checked':''} ${done?'disabled':''}><span class="bx">${ic('check',12,3)}</span><span><b dir="auto">${esc(o.label)}</b>${o.detail?`<small dir="auto">${esc(o.detail)}</small>`:''}</span></label>`).join('')}
  ${done?`<div class="small mute">${it.cancel?t('planCancel'):tf('chosen',{a:it.options.filter(o=>it.sel.includes(o.id)).map(o=>o.label).join(', ')||'—'})}</div>`:`<div class="row"><button class="btn pri" data-ans="${i}">${t('cont')}</button><button class="btn" data-anx="${i}">${t('cancel')}</button></div>`}</div>`}
 if(it.type==='plan'){const st=it.state;const nSel=it.sel.length;const tot=it.steps.reduce((a,x,j)=>a+(it.sel.includes(j)?(x.size||0):0),0);
  return `<div class="blk plan st-${st}"><div class="bq"><b dir="${FD()}">${esc(it.title)}</b>${it.summary?`<small dir="auto">${esc(it.summary)}</small>`:''}</div>
  ${st==='pending'?`<div class="row small"><button class="lnk" data-pall="${i}">${t('selAll')}</button><button class="lnk" data-pnone="${i}">${t('selNone')}</button><span class="mute">${nSel}/${it.steps.length}${tot?' · '+fmt(tot):''}</span></div>`:''}
  <div class="steps">${it.steps.map((x,j)=>{const [lk,icn]=ACT[x.action]||['aMove','fmove'];const tgt=x.action==='move'?' → '+base(x.destination||''):x.action==='rename'?' → '+(x.new_name||''):'';return `<label class="stp${it.sel.includes(j)?' on':''}"><input type="checkbox" data-pst="${i}" data-j="${j}" ${it.sel.includes(j)?'checked':''} ${st!=='pending'?'disabled':''}><span class="bx">${ic('check',12,3)}</span><span class="sic">${ic(icn,15)}</span><span class="fn"><b dir="auto">${t(lk)}: ${esc(base(x.path))}${esc(tgt)}</b>${x.reason?`<small dir="${FD()}">${esc(x.reason)}</small>`:''}</span><span class="small mute">${x.size?fmt(x.size):''}</span></label>`}).join('')}</div>
  ${st==='pending'?`<div class="row"><button class="btn pri" data-papp="${i}" ${nSel?'':'disabled'}>${ic('check',16)}${tf('approve',{n:nSel})}</button><button class="btn" data-pcx="${i}">${t('cancel')}</button></div>`:st==='done'?`<div class="row"><span class="small">${tf('planDone',{n:it.okN})}${it.failN?' · '+tf('planFail',{n:it.failN}):''}</span>${it.undone?`<span class="small mute">${t('undone')}</span>`:`<button class="btn" data-pundo="${i}" style="height:38px">${ic('undo',15)}${t('undo')}</button>`}</div>`:st==='cancelled'?`<div class="small mute">${t('planCancel')}</div>`:'<div class="tl"><span class="spin"></span></div>'}</div>`}
 return ''}
function bindChat(el){
 el.querySelectorAll('[data-re]').forEach(b=>b.onclick=()=>aiSend(b.dataset.re));
 el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{toggleAI(false);if(b.dataset.go==='key'){S.cat=4;go('settings')}else openSheet()});
 el.querySelectorAll('[data-chip]').forEach(b=>b.onclick=()=>aiSend(b.dataset.chip));
 const ta=el.querySelector('#aiIn');if(ta){ta.oninput=()=>{ta.style.height='auto';ta.style.height=Math.min(160,ta.scrollHeight)+'px'};ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend(ta.value)}};if(HASKEY&&!AIBUSY)ta.focus()}
 const mic=el.querySelector('#aiMic');if(mic)mic.onclick=async()=>{const ta=$('aiIn');ta.focus();mic.classList.add('rec');const ok=await window.api.voice();setTimeout(()=>mic.classList.remove('rec'),4000);if(!ok)toast(t('micFail'))};
 const cf=el.querySelector('#cin');if(cf)cf.onsubmit=e=>{e.preventDefault();aiSend($('aiIn').value)};
 el.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>openFile(b.dataset.op));el.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>window.api.show(b.dataset.sh));
 el.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{CHAT[+b.dataset.more].open=true;renderChat()});
 el.querySelectorAll('[data-ask]').forEach(inp=>inp.onchange=()=>{const it=CHAT[+inp.dataset.ask];const id=inp.dataset.oid;if(it.multi){it.sel=inp.checked?[...it.sel,id]:it.sel.filter(x=>x!==id)}else it.sel=[id];renderChat()});
 el.querySelectorAll('[data-ans]').forEach(b=>b.onclick=()=>{const it=CHAT[+b.dataset.ans];it.answered=true;window.api.aiAnswer(it.id,{selected:it.sel});renderChat()});
 el.querySelectorAll('[data-anx]').forEach(b=>b.onclick=()=>{const it=CHAT[+b.dataset.anx];it.answered=true;it.cancel=true;window.api.aiAnswer(it.id,{cancel:true});renderChat()});
 el.querySelectorAll('[data-pst]').forEach(inp=>inp.onchange=()=>{const it=CHAT[+inp.dataset.pst],j=+inp.dataset.j;it.sel=inp.checked?[...it.sel,j]:it.sel.filter(x=>x!==j);renderChat()});
 el.querySelectorAll('[data-pall]').forEach(b=>b.onclick=()=>{const it=CHAT[+b.dataset.pall];it.sel=it.steps.map((_,j)=>j);renderChat()});
 el.querySelectorAll('[data-pnone]').forEach(b=>b.onclick=()=>{CHAT[+b.dataset.pnone].sel=[];renderChat()});
 el.querySelectorAll('[data-papp]').forEach(b=>b.onclick=()=>{const it=CHAT[+b.dataset.papp];it.state='running';window.api.aiAnswer(it.id,{approved:[...it.sel].sort((a,b)=>a-b)});renderChat()});
 el.querySelectorAll('[data-pcx]').forEach(b=>b.onclick=()=>{const it=CHAT[+b.dataset.pcx];it.state='cancelled';window.api.aiAnswer(it.id,{cancel:true});renderChat()});
 el.querySelectorAll('[data-pundo]').forEach(b=>b.onclick=()=>{const it=CHAT[+b.dataset.pundo];const h=S.hist.find(x=>x.id===it.hid);if(h)undoEntry(h)})}
function screenCtx(){const o={screen:S.view==='play'?'cleanup cards':S.view,scanned_folders:S.roots};
 if(S.view==='play'&&Q[S.idx]){const c=Q[S.idx];o.current_card={title:nameOf(c),kind:c.k,reason:c.reason||undefined,note:noteOf(c),items:c.items.slice(0,25).map((x,i)=>({path:x.p,size_mb:Math.round((x.size||0)/1e5)/10,changed:x.mtime?new Date(x.mtime).toISOString().slice(0,10):undefined,starred:c.win?c.win.includes(i):undefined,same_as:x.keeper||undefined,fixed_name:x.newName||undefined}))}}
 if(S.view==='history')o.recent_actions=S.hist.slice(-8).map(h=>({action:h.a,what:h.label,undone:h.undone}));return o}
function ctxLabel(){if(S.view==='play'&&Q[S.idx])return nameOf(Q[S.idx]);return t(S.view)||''}
function aiSend(text){text=String(text||'').trim();if(!text||AIBUSY||!HASKEY)return;if(LASTREQ){RECENT=RECENT.filter(r=>r.text!==LASTREQ);RECENT.push({text:LASTREQ})}if(RECENT.some(r=>r.text===text))RECENT=RECENT.filter(r=>r.text!==text);LASTREQ=text;CHAT=[];AIBUSY=true;AISTART=Date.now();AIPROG=null;aiTicker(true);renderChat();Promise.resolve(window.api.aiSend(text,screenCtx())).then(r=>{if(r===false){AIBUSY=false;renderChat()}}).catch(e=>{AIBUSY=false;CHAT.push({type:'ai',text:String(e.message||e).replace(/^Error invoking remote method '[^']+': Error: /,'')});renderChat()});sfx(560,.05)}
const chatUp=()=>{if(AIOPEN||CHAT.some(x=>(x.type==='ask'&&!x.answered)||(x.type==='plan'&&x.state==='pending')))renderChat();$('fab').classList.toggle('busy',AIBUSY)};
let AISTART=0,AIPROG=null,AITICK=null;
const progTxt=()=>AIPROG&&AIPROG.total?`${Math.round(AIPROG.done/AIPROG.total*100)}% · ${AIPROG.done.toLocaleString()} / ${AIPROG.total.toLocaleString()} ${t('files')}`:'';
const statTxt=()=>{const s=Math.max(0,Math.round((Date.now()-AISTART)/1000));const steps=CHAT.filter(x=>x.type==='tool').length;return `${t('aiThinking')} · ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}${steps?' · '+tf('aiSteps',{n:steps}):''}`};
function aiTicker(on){clearInterval(AITICK);if(on)AITICK=setInterval(()=>{const e=$('aiStatT');if(e)e.textContent=statTxt()},1000)}
window.api.on('ai:progress',m=>{AIPROG=m;const e=$('aiProg');if(e)e.textContent=progTxt();if(m.done===m.total){const last=[...CHAT].reverse().find(x=>x.type==='tool');if(last)last.n=m.total}});
document.addEventListener('click',e=>{if(e.target.closest('#aiStop')){window.api.aiReset();AIBUSY=false;AISTART=0;aiTicker(false);CHAT.push({type:'ai',text:t('aiStopped')});renderChat()}});
window.api.on('ai:busy',b=>{if(b&&!AISTART){AISTART=Date.now();AIPROG=null}if(!b)AISTART=0;AIBUSY=b;aiTicker(b);chatUp()});
window.api.on('ai:msg',m=>{CHAT.push({type:'ai',text:m.text});chatUp()});
window.api.on('ai:tool',m=>{if(m.name==='ask_user'||m.name==='propose_plan')return;CHAT.push({type:'tool',name:m.name});chatUp()});
window.api.on('ai:files',m=>{if(m.files.length)CHAT.push({type:'files',files:m.files,count:m.count,total:m.total});chatUp()});
window.api.on('ai:ask',m=>{CHAT.push({type:'ask',id:m.id,question:m.question,multi:m.multi,options:m.options,sel:m.options.filter(o=>o.preselected).map(o=>o.id)});sfx(620,.06);chatUp()});
window.api.on('ai:plan',m=>{CHAT.push({type:'plan',id:m.id,title:m.title,summary:m.summary,steps:m.steps,sel:m.steps.map((_,j)=>j),state:'pending'});sfx(620,.06);chatUp()});
window.api.on('ai:planDone',m=>{const it=CHAT.find(x=>x.type==='plan'&&x.id===m.id);const okN=m.done.filter(d=>!d.mk).length;
 if(it){it.state='done';it.okN=okN;it.failN=m.failed.length}
 if(m.done.length){const h={id:Date.now().toString(36)+'p',t:Date.now(),a:'plan',label:m.title,p:'',bytes:0,xp:20,done:m.done,undone:false};S.hist.push(h);S.xp+=20;save({hist:S.hist.slice(-400),xp:S.xp});if(it)it.hid=h.id;burst(innerWidth/2,innerHeight/2,'#4f86ff',26)}
 window.api.qInfo().then(q=>QI=q);chatUp()});
window.api.on('ai:error',m=>{CHAT.push({type:'error',text:m.code==='noKey'?t('aiNoKey'):m.message,key:m.code==='noKey'});chatUp()});
window.api.on('hist:changed',async()=>{const st=await window.api.getSettings();S.hist=st.hist||[];if(S.view==='history')histView()});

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
addEventListener('keydown',e=>{const typing=e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName);
 if(typing){if(e.key==='Escape'&&AIOPEN&&!$('aim').classList.contains('on'))toggleAI(false);return}
 if(e.key==='Escape'&&AIOPEN&&!$('aim').classList.contains('on')&&!CM){toggleAI(false);return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undoLast();return}
 if(CM){const f=rtl()?-1:1;if(e.key==='Escape')closeCmp();else if(e.key==='ArrowRight')navCmp(f);else if(e.key==='ArrowLeft')navCmp(-f);else if(e.key.toLowerCase()==='k')setCmp(true);else if(e.key.toLowerCase()==='q'||e.key==='Delete')setCmp(false);else if(e.key==='Enter')applyCmp();else return;e.preventDefault();return}
 if(e.key==='Escape'&&$('aim').classList.contains('on')){const b=$('aimb').querySelector('[data-anx],[data-pcx]');if(b)b.click();return}
 if(e.key==='Escape'){if(S.peek&&S.view==='play'){togglePeek();return}closeSheet();$('play').classList.remove('asking');return}
 if(S.view!=='play'||S.idx>=Q.length||$('sheet').classList.contains('on'))return;
 const c=Q[S.idx];const fwd=rtl()?'ArrowLeft':'ArrowRight',bk=rtl()?'ArrowRight':'ArrowLeft';const k=e.key.toLowerCase();
 if(e.key===fwd)act('keep');else if(e.key===bk)act('bin');else if(e.key==='ArrowDown'){e.preventDefault();act('notsure')}
 else if(e.key===' '){e.preventDefault();togglePeek()}else if(k==='o'&&!isBatch(c))openFile(main(c).p);else if(k==='e')window.api.show(main(c).p);else if(k==='i')$('card')?.classList.toggle('det');else if(k==='m')act('move');else if(k==='c')openCmp();else if(e.key==='Enter'){const s=sugOf(c);if(s)act(s)}});

/* ---------- v0.6 features in the classic look: largest files, protect, why-is-this-here, AI providers ---------- */
Object.assign(T.en,{protByFolder:'Protected by its folder',protByFolderHint:'This file is protected because a folder it’s in is protected. Unprotecting the folder also unprotects everything inside it.',protUnFolder:'Unprotect the folder',aiThinking:'Working',aiSteps:'step {n}',aiSteps1:'step 1',aiStopped:'Stopped. Ask again whenever you like.',bigHide:'Hide protected',cacheFail:'Couldn’t clear this cache. Nothing was deleted — try again after a rescan.',cacheLeft:'{n} files in use were kept',big:'Largest files',bigSub:'Every scanned file, biggest first. Big doesn’t mean junk.',bigNone:'Scan a folder first to see your largest files.',bigSearch:'Search name or folder',bigAll:'All',bigMore:'Show more',bigTypes:['All','Video','Images','Audio','Projects','Archives'],bigFolders:'Folders',bigFiles:'Files',protectT:'Keep forever',protectOn:'Protected. It won’t show up again, even after a rescan.',protectOff:'No longer protected.',protected:'Protected',protList:'Protected items',protNone:'Nothing protected yet. Swipe Keep on a file to protect it.',why:'Why is this here?',whyOwner:'Belongs to',whyRec:'What we suggest',whyAsk:'Ask AI',whyAsking:'Asking…',whyUnknown:'Unknown owner',whyNoAI:'Turn on AI in Settings → AI to get a deeper explanation.',aiProv:'AI provider',aiProvs:['OpenRouter (free)','Gemini (free tier)','Ollama (on this PC)','Claude (paid)'],aiConsent:'Allow sending file names and details to the AI',aiConsentHint:'Ollama runs on your PC, so nothing leaves it.',aiKeyAny:'API key',bigRecycle:'Recycle',locked2:'This is protected, so it can’t be removed.'});
Object.assign(T.he,{protByFolder:'מוגן בגלל התיקייה שלו',protByFolderHint:'הקובץ מוגן כי תיקייה שהוא נמצא בה מוגנת. ביטול ההגנה על התיקייה מבטל אותה גם לכל מה שבתוכה.',protUnFolder:'לבטל הגנה על התיקייה',aiThinking:'עובד',aiSteps:'שלב {n}',aiSteps1:'שלב 1',aiStopped:'נעצר. אפשר לשאול שוב מתי שרוצים.',bigHide:'להסתיר מוגנים',cacheFail:'לא הצלחנו לנקות את המטמון. שום דבר לא נמחק — נסו שוב אחרי סריקה.',cacheLeft:'{n} קבצים בשימוש נשמרו',big:'הקבצים הגדולים',bigSub:'כל הקבצים שנסרקו, מהגדול לקטן. גדול לא אומר מיותר.',bigNone:'סרקו תיקייה כדי לראות את הקבצים הגדולים.',bigSearch:'חיפוש שם או תיקייה',bigAll:'הכל',bigMore:'להציג עוד',bigTypes:['הכל','וידאו','תמונות','אודיו','פרויקטים','ארכיונים'],bigFolders:'תיקיות',bigFiles:'קבצים',protectT:'לשמור לתמיד',protectOn:'מוגן. לא יופיע שוב, גם אחרי סריקה חדשה.',protectOff:'כבר לא מוגן.',protected:'מוגן',protList:'פריטים מוגנים',protNone:'עוד אין פריטים מוגנים. החליקו "לשמור" על קובץ כדי להגן עליו.',why:'למה זה כאן?',whyOwner:'שייך ל',whyRec:'ההמלצה שלנו',whyAsk:'לשאול את ה-AI',whyAsking:'שואל…',whyUnknown:'בעלים לא ידוע',whyNoAI:'הפעילו AI בהגדרות ← AI כדי לקבל הסבר מעמיק.',aiProv:'ספק AI',aiProvs:['OpenRouter (חינם)','Gemini (חינם)','Ollama (במחשב)','Claude (בתשלום)'],aiConsent:'לאשר שליחת שמות קבצים ופרטים ל-AI',aiConsentHint:'Ollama רץ במחשב שלכם, כך ששום דבר לא יוצא ממנו.',aiKeyAny:'מפתח API',bigRecycle:'לסל המיחזור',locked2:'הפריט מוגן ולכן אי אפשר להסיר אותו.'});
const PROVS=['openrouter','gemini','ollama','claude'];
const BIG={rows:[],total:0,offset:0,q:'',type:0,mode:'files',busy:false,hide:null};
async function protectPath(p,on){try{await window.api.protect(p,on);return true}catch(e){toast(String(e.message||e).replace(/^Error invoking remote method '[^']+': Error: /,''));return false}}
const normP=p=>String(p).replace(/[\\/]+$/,'').toLowerCase().replace(/\//g,'\\');
const coveredBy=(p,list)=>{const n=normP(p);return (list||[]).filter(x=>{const k=normP(x.p);return n===k||n.startsWith(k+'\\')||(/^[a-z]:$/.test(k)&&n.startsWith(k+'\\'))}).sort((a,b)=>normP(b.p).length-normP(a.p).length)};
// Remove the Keep rule(s) that protect p. A rule on a parent folder protects everything inside it, so say so and ask first.
async function unprotectFlow(p){const st=await window.api.getSettings();const rules=coveredBy(p,st.protected);if(!rules.length)return true;
 const exact=rules.filter(x=>normP(x.p)===normP(p)),parents=rules.filter(x=>normP(x.p)!==normP(p));
 for(const x of exact)await protectPath(x.p,false);
 if(!parents.length){toast(t('protectOff'));sfx(440,.07);return true}
 return new Promise(res=>{const box=$('simb');box.innerHTML=`<div class="cpi">${ic('shield',26)}</div><b>${t('protByFolder')}</b><p class="mute small" style="margin:0" dir="${FD()}">${esc(base(p))}</p><div class="simlist">${parents.map(x=>`<div class="hf"><span class="fti" style="display:grid;place-items:center;color:var(--acc)">${ic('folder',18)}</span><span class="fn"><b dir="${FD()}">${esc(base(x.p)||x.p)}</b><small dir="ltr">${esc(x.p)}</small></span></div>`).join('')}</div><p class="small mute" style="margin:0">${t('protByFolderHint')}</p><div class="simbtns"><button class="btn pri" data-y>${ic('shield',16)}${t('protUnFolder')}</button><button class="btn" data-n>${t('cancel')}</button></div>`;
  $('sim').classList.add('on');
  box.querySelector('[data-y]').onclick=async()=>{$('sim').classList.remove('on');for(const x of parents)await protectPath(x.p,false);toast(t('protectOff'));sfx(440,.07);res(true)};
  box.querySelector('[data-n]').onclick=()=>{$('sim').classList.remove('on');res(false)}})}
async function bigLoad(append){if(BIG.busy)return;BIG.busy=true;try{const types=['','video','image','audio','project','archive'];
 if(BIG.hide===null)BIG.hide=!!(await window.api.getSettings()).bigHide;const r=await window.api.query({mode:BIG.mode,q:BIG.q,type:types[BIG.type],sort:'size',offset:append?BIG.offset:0,limit:100,hideProtected:BIG.hide});
 BIG.rows=append?[...BIG.rows,...r.items]:r.items;BIG.total=r.total;BIG.offset=BIG.rows.length}finally{BIG.busy=false}}
async function bigView(fresh=true){const el=$('big');if(fresh){el.innerHTML=`<div class="wrap"><h1>${t('big')}</h1><div class="tl"><span class="spin"></span></div></div>`;await bigLoad(false)}
 const seg=(k,opts,val)=>`<div class="seg" data-bk="${k}">${opts.map((o,i)=>`<button class="${val===i?'on':''}" data-i="${i}">${o}</button>`).join('')}</div>`;
 el.innerHTML=`<div class="wrap"><h1>${t('big')}</h1><p class="small mute" style="margin:-4px 0 16px">${t('bigSub')}</p>
 <div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px">${seg('mode',[t('bigFiles'),t('bigFolders')],BIG.mode==='files'?0:1)}${seg('type',t('bigTypes'),BIG.type)}<span class="row" style="gap:10px;margin-inline-start:auto"><span class="small">${t('bigHide')}</span><button class="sw${BIG.hide?' on':''}" id="bigH" aria-label="${t('bigHide')}"></button></span></div>
 <form class="cin" id="bigF" style="margin-bottom:14px"><input class="inp" id="bigQ" placeholder="${t('bigSearch')}" value="${esc(BIG.q)}" spellcheck="false"><button class="btn" aria-label="${t('bigSearch')}">${ic('search',18)}</button></form>
 ${BIG.rows.length?`<div class="small mute" style="margin-bottom:8px">${BIG.total.toLocaleString()} · ${fmt(BIG.rows.reduce((a,f)=>a+(f.size||0),0))}+</div><div class="hl" style="margin-top:0">${BIG.rows.map((f,i)=>`<div class="hi bigi">${f.isDir?`<span class="fti" style="display:grid;place-items:center;color:var(--acc)">${ic('folder',20)}</span>`:`<span class="fti" data-ic="${esc(f.p)}"></span>`}<span class="nm" style="min-width:0"><b dir="${FD()}" style="font-weight:500">${esc(f.name||f.p)}</b><br><span class="small mute" dir="ltr" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(dirOf(f.p))}</span>${f.protection?`<span class="small" style="color:var(--acc);display:inline-flex;align-items:center;gap:5px;white-space:nowrap" title="${esc(f.protection)}">${ic('shield',13)}${t('protected')}</span>`:f.owner?`<span class="small mute">${esc(f.owner)}</span>`:''}</span><b class="small" style="white-space:nowrap">${fmt(f.size)}</b><span class="row" style="gap:6px;flex-wrap:nowrap">
 ${f.isDir?'':`<button class="ibtn" data-bo="${i}" title="${t('open')}" aria-label="${t('open')}">${ic('ext',17)}</button>`}<button class="ibtn" data-bs="${i}" title="${t('show')||'Show in folder'}" aria-label="Show in folder">${ic('folder',17)}</button><button class="ibtn" data-bw="${i}" title="${t('why')}" aria-label="${t('why')}">${ic('spark',17)}</button><button class="ibtn${f.protection?' on':''}" data-bp="${i}" title="${t('protectT')}" aria-label="${t('protectT')}" style="${f.protection?'color:var(--acc)':''}">${ic('shield',17)}</button><button class="ibtn" data-bb="${i}" title="${t('bigRecycle')}" aria-label="${t('bigRecycle')}" ${f.protection?'disabled style="opacity:.35"':''}>${ic('tray',17)}</button></span></div>`).join('')}</div>${BIG.offset<BIG.total?`<div class="row" style="justify-content:center;margin:16px 0"><button class="btn" id="bigMore">${t('bigMore')}</button></div>`:''}`:`<div class="empty">${ic('search',40,1.6)}<span>${t('bigNone')}</span></div>`}</div>`;
 hydrate(el);
 el.querySelectorAll('.seg[data-bk]').forEach(s=>s.querySelectorAll('button').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(s.dataset.bk==='mode')BIG.mode=i?'folders':'files';else BIG.type=i;bigView()}));
 $('bigH').onclick=()=>{BIG.hide=!BIG.hide;save({bigHide:BIG.hide});bigView()};
 $('bigF').onsubmit=e=>{e.preventDefault();BIG.q=$('bigQ').value.trim();bigView()};
 if($('bigMore'))$('bigMore').onclick=async()=>{await bigLoad(true);bigView(false)};
 const row=b=>BIG.rows[+Object.values(b.dataset)[0]];
 el.querySelectorAll('[data-bo]').forEach(b=>b.onclick=()=>openFile(row(b).p));
 el.querySelectorAll('[data-bs]').forEach(b=>b.onclick=()=>window.api.show(row(b).p));
 el.querySelectorAll('[data-bw]').forEach(b=>b.onclick=()=>whyFile(row(b).p));
 el.querySelectorAll('[data-bp]').forEach(b=>b.onclick=async()=>{const f=row(b);const mine=f.protection==='Protected by your Keep rule';if(f.protection&&!mine){toast(f.protection);return}const on=!f.protection;if(!on&&!(await unprotectFlow(f.p)))return;if(!on){await bigLoad(false);bigView(false);return}
  if(await protectPath(f.p,on)){toast(on?t('protectOn'):t('protectOff'));sfx(on?620:440,.07);await bigLoad(false);bigView(false)}});
 el.querySelectorAll('[data-bb]').forEach(b=>b.onclick=async()=>{const f=row(b);if(f.protection){toast(t('locked2'));return}b.disabled=true;
  const res=await window.api.apply({action:'quarantine',paths:[f.p],sizes:{[f.p]:f.size||0}});
  if(!res.done.length){toast(tf2('skipped',{n:res.skipped.length||1}));sfx(180,.12,'square');b.disabled=false;return}
  const bytes=res.done.reduce((s,x)=>s+(x.size||0),0);const h={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:Date.now(),a:'bin',label:f.name,p:f.p,bytes,xp:10,done:res.done,undone:false};
  S.hist.push(h);if(S.hist.length>400)S.hist=S.hist.slice(-400);S.xp+=10;S.bytes+=bytes;save({hist:S.hist,xp:S.xp});
  const r=b.closest('.hi').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,HEX.bin,18);sfx(330,.09);
  toast(res.done.some(d=>d.hold)?t('holdNote'):t('mQ')+' · '+fmt(bytes),{undo:h.id});QI=await window.api.qInfo();await bigLoad(false);bigView(false)});}
async function whyFile(p){const box=$('simb');
 box.innerHTML=`<div class="cpi">${ic('spark',26)}</div><b>${t('why')}</b><p class="mute small" style="margin:0" dir="${FD()}">${esc(base(p))}</p><div id="whyB" class="simlist"><div class="tl"><span class="spin"></span></div></div><div class="simbtns"><button class="btn pri" id="whyAI">${ic('spark',16)}${t('whyAsk')}</button><button class="btn" id="whyX">${t('cancel')}</button></div>`;
 $('sim').classList.add('on');$('whyX').onclick=()=>$('sim').classList.remove('on');
 const show=(html)=>{const B=$('whyB');if(B)B.innerHTML=html};
 try{const r=await window.api.explain(p,{});
  show(`<div class="notice" style="margin:0">${ic(r.protection?'shield':'info',18)}<span><b style="font-size:inherit;font-weight:600">${t('whyOwner')}:</b> ${esc(r.owner?.name||r.signature?.product||t('whyUnknown'))}${r.owner?.publisher?' · '+esc(r.owner.publisher):''}<br><b style="font-size:inherit;font-weight:600">${t('whyRec')}:</b> ${esc(r.recommendation||'')}${r.protection?`<br><span style="color:var(--acc)">${ic('shield',12)} ${esc(r.protection)}</span>`:''}</span></div>`)}
 catch(e){show(`<div class="small mute">${esc(String(e.message||e).replace(/^Error invoking remote method '[^']+': Error: /,''))}</div>`)}
 $('whyAI').onclick=async()=>{const b=$('whyAI');b.disabled=true;b.innerHTML=`<span class="spin"></span>${t('whyAsking')}`;
  try{const r=await window.api.explain(p,{ai:true});show(`<div class="small" style="white-space:pre-wrap;line-height:1.7;text-align:start" dir="auto">${esc(r.answer||'')}</div>`);b.remove()}
  catch(e){show(`<div class="small mute">${esc(String(e.message||e).replace(/^Error invoking remote method '[^']+': Error: /,''))}<br>${t('whyNoAI')}</div>`);b.disabled=false;b.innerHTML=`${ic('spark',16)}${t('whyAsk')}`}}}

/* ---------- start ---------- */
(async()=>{const st=await window.api.getSettings();Object.assign(S,{removeTo:st.removeTo||'recycle',lang:st.lang||((navigator.language||'').startsWith('he')?'he':'en'),fx:st.fx??1,sound:st.sound??true,labels:st.labels??0,rm:!!st.rm,sessionSize:st.sessionSize||25,roots:st.roots||[],sel:st.sel||{},xp:st.xp||0,hist:st.hist||[],scanned:st.scanned||[]});
 document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='he'?'rtl':'ltr';document.documentElement.classList.toggle('rm',S.rm);
 [DEF,DRIVES,QI]=await Promise.all([window.api.defaultFolders(),window.api.drives(),window.api.qInfo()]);
 const mq=matchMedia('(prefers-color-scheme: dark)');window.api.setTheme(mq.matches);mq.addEventListener('change',e=>window.api.setTheme(e.matches));
 go('home')})();
}
