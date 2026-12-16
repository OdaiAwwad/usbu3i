/* أسبوعي · الأساس: أدوات، تواريخ، تخزين ومزامنة، وحسابات الأهداف (بدون واجهة) */
/* ================= helpers ================= */
const $=s=>document.querySelector(s),V=$('#side'),DV=$('#day');
const LS='usbu3i.v2',KINDS=['goals2','tpl','days','logs','cfg'],OPEN='9999-12-31';
const DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const SD=['أحد','اثنين','ثلاثاء','أربعاء','خميس','جمعة','سبت'];
const HM=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
const GM=['كانون الثاني','شباط','آذار','نيسان','أيار','حزيران','تموز','آب','أيلول','تشرين الأول','تشرين الثاني','كانون الأول'];
const GC=['#3aa58e','#dd6a4a','#8a7ae0','#b88f22','#4590d0','#cc6297','#79ad45','#d0505a','#2a9fb2','#c97d2e','#5c6fd8','#8aa035','#b4559e','#3f9c63','#9b5fc0','#c26a6a','#1c1d21','#22375e','#5f6b75','#6b4a2e'];
const CN={'#1c1d21':'أسود','#22375e':'كحلي','#5f6b75':'سكني','#6b4a2e':'بني'};
const SEQ=['#1c222d','#2a3158','#3c4794','#6574d6','#a3b0ff'];
const CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
const AR={r:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',l:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()+n);return x};
const plus=(s,n)=>iso(addDays(parse(s),n));
const sunday=d=>addDays(d,-d.getDay());
const diff=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const nf=n=>String(Math.round(n*10)/10);
const num=v=>{const n=parseFloat(v);return isFinite(n)&&n>0?n:0};
const col=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#7d918d';
const T=()=>iso(new Date());
const isoOk=s=>/^\d{4}-\d{2}-\d{2}$/.test(s||'');
/* counting: digits always; plural word for 3–10 (1 صفحة، 2 صفحة، 5 صفحات، 12 صفحة) */
const UN={'صفحة':'صفحات','درس':'دروس','مرة':'مرات','آية':'آيات','جزء':'أجزاء','محاضرة':'محاضرات','باب':'أبواب','ساعة':'ساعات','مهمة':'مهام','يوم':'أيام','أسبوع':'أسابيع','حزب':'أحزاب','حديث':'أحاديث','سطر':'أسطر','فصل':'فصول','سورة':'سور','مسألة':'مسائل','ربع':'أرباع','وجه':'أوجه','متن':'متون','بيت':'أبيات'};
const SG=Object.fromEntries(Object.entries(UN).map(([a,b])=>[b,a]));
const unitLbl=u=>{u=cleanU(u);return /^[0-9٠-٩]/.test(u)?'× '+u:u};
const cleanU=u=>String(u||'').trim().replace(/^[(（]\s*(.*?)\s*[)）]$/,'$1').trim();
function cnt(n,u){n=Math.round((+n||0)*10)/10;u=cleanU(u);if(!u)return nf(n);if(/^[0-9٠-٩]/.test(u))return nf(n)+' × '+u;const sg=SG[u]||u,pl=UN[sg];return nf(n)+' '+(pl&&Number.isInteger(n)&&n>=3&&n<=10?pl:sg)}
const dur=n=>n<7?cnt(n,'يوم'):cnt(Math.floor(n/7),'أسبوع')+(n%7?' و'+cnt(n%7,'يوم'):'');
let fG,fH,fHY,hp;
fG={format:d=>d.getDate()+'/'+(d.getMonth()+1)};
try{fH=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long'});fHY=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'});hp=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric'})}catch(e){}
const hij=d=>fH?fH.format(d):'';
const dTxt=s=>{const d=parse(s);return fG.format(d)+(d.getFullYear()!==new Date().getFullYear()?'/'+d.getFullYear():'')+ramNote(d)};
const longDate=d=>`${DAYS[d.getDay()]} ${fG.format(d)}/${d.getFullYear()}`+(fHY?' · '+fHY.format(d):'')+ramNote(d);
function hparts(d){const o={};for(const p of hp.formatToParts(d))o[p.type]=parseInt(p.value,10);return o}
/* ملحة رمضان: إذا التاريخ قريب من رمضان (شهر أو أقل)، بنقول قبله أو بعده بكم يوم */
const RAM_NEAR=30,RAMC={};
function ramNote(d){if(!hp)return'';const k=iso(d);if(k in RAMC)return RAMC[k];let out='';
  if(hparts(d).month!==9){
    for(let i=1;i<=RAM_NEAR;i++){const x=hparts(addDays(d,i));if(x.month===9&&x.day===1){out=' · قبل رمضان بـ'+cnt(i,'يوم');break}}
    if(!out)for(let i=1;i<=RAM_NEAR;i++){if(hparts(addDays(d,-i)).month===9){out=i===1?' · يوم العيد':' · بعد رمضان بـ'+cnt(i,'يوم');break}}}
  return RAMC[k]=out}
function nextHijri(m){if(!hp)return null;let d=addDays(new Date(),1);for(let i=0;i<420;i++){const o=hparts(d);if(o.month===m&&o.day===1)return d;d=addDays(d,1)}return null}
function nextGreg(m){const t=new Date();let d=new Date(t.getFullYear(),m-1,1);if(d<=t)d=new Date(t.getFullYear()+1,m-1,1);return d}

/* ================= state & sync ================= */
let S={goals2:{},tpl:{},days:{},logs:{},cfg:{}};
try{const c=JSON.parse(localStorage.getItem(LS));if(c)for(const k of KINDS)S[k]=c[k]||{}}catch(e){}
let cols=null,syncState='wait';
/* every change waits here until the server confirms it; kept on the device so a closed tab or a dropped connection loses nothing */
const QK='usbu3i.queue';let Q={},qv=0;
try{Q=JSON.parse(localStorage.getItem(QK))||{}}catch(e){Q={}}
const saveQ=()=>{try{localStorage.setItem(QK,JSON.stringify(Q))}catch(e){}};
const sheet=$('#sheet');
function cache(){try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}}
const SYNC={wait:'جاري الاتصال…',ok:'محفوظ ومتزامن',local:'محفوظ على هالجهاز بس. ادخل حسابك من الإعدادات ليتزامن',err:'في تعديلات لسا ما وصلت، ورح أحاول كمان مرة لحالي'};
function setSync(s){syncState=s;const el=$('#sync');el.className='dot '+s;el.title=SYNC[s];el.hidden=s==='ok'||s==='wait';const m=$('#syncm');if(m)m.textContent=SYNC[s]}
function send(key){const e=Q[key];if(!e||!cols)return;const v=e.v,d=cols[e.k].doc(e.id);
  (e.o?d.set(JSON.parse(JSON.stringify(e.o))):d.delete()).then(()=>{if(Q[key]&&Q[key].v===v){delete Q[key];saveQ()}if(!Object.keys(Q).length&&syncState==='err')setSync('ok')},()=>{if(Q[key]&&Q[key].v===v)setSync('err')})}
function write(k,id,o){const key=k+'/'+id;Q[key]={k,id,o:o||null,v:++qv+Date.now()};saveQ();send(key)}
const flushQ=()=>Object.keys(Q).forEach(send);
addEventListener('online',flushQ);setInterval(()=>{if(Object.keys(Q).length)flushQ()},20000);
function put(k,o,quiet){MEMO={};S[k][o.id]=o;cache();if(!quiet)render();write(k,o.id,o)}
function del(k,id,quiet){if(!S[k][id])return;MEMO={};delete S[k][id];cache();if(!quiet)render();write(k,id,null)}
const busyUI=()=>!sheet.hidden||['TEXTAREA','INPUT'].includes(document.activeElement&&document.activeElement.tagName);
/* المزامنة: Firebase (حساب بإيميل وكلمة سر). بدونها التطبيق بيشتغل على الجهاز بس.
   المسار: u/<uid>/<kind>/<id> — القواعد بـfirestore.rules بتخلي كل واحد يشوف بياناته بس */
let FB=null,ME=null,UNSUB=[];
const fbReady=()=>!!(window.firebase&&window.FIREBASE_CONFIG&&window.FIREBASE_CONFIG.apiKey&&!/ضع|PUT/.test(window.FIREBASE_CONFIG.apiKey));
function connect(){
  if(!fbReady()){setSync('local');return}
  try{if(!firebase.apps.length)firebase.initializeApp(window.FIREBASE_CONFIG);FB={auth:firebase.auth(),db:firebase.firestore()}}catch(e){setSync('local');return}
  setSync('wait');
  FB.auth.onAuthStateChanged(u=>{ME=u||null;UNSUB.forEach(f=>f());UNSUB=[];cols=null;
    if(!u){setSync('local');if(!busyUI())render();return}
    attach(u.uid).catch(()=>setSync('err'))});
}
async function attach(uid){
  const c={};for(const k of KINDS)c[k]=FB.db.collection('u/'+uid+'/'+k);
  /* أول دخول على حساب فاضي: بنرفع اللي على هالجهاز قبل ما نسمع للسحابة، عشان ما ينمسح */
  const snaps=await Promise.all(KINDS.map(k=>c[k].get()));
  if(snaps.every(x=>x.empty))for(const k of KINDS)for(const o of Object.values(S[k]))Q[k+'/'+o.id]={k,id:o.id,o,v:++qv+Date.now()};
  saveQ();cols=c;flushQ();
  for(const k of KINDS)UNSUB.push(c[k].onSnapshot(snap=>{
    if(snap.metadata&&snap.metadata.fromCache&&!snap.docs.length)return;
    const o={};snap.docs.forEach(d=>{o[d.id]={...d.data(),id:d.id}});
    for(const e of Object.values(Q))if(e.k===k){if(e.o)o[e.id]=e.o;else delete o[e.id]}
    S[k]=o;MEMO={};cache();if(syncState!=='err'||!Object.keys(Q).length)setSync('ok');
    if(!busyUI())render();
  },()=>setSync('err')));
}
async function signIn(email,pw,isNew){if(!FB)throw{code:'no-fb'};return isNew?FB.auth.createUserWithEmailAndPassword(email,pw):FB.auth.signInWithEmailAndPassword(email,pw)}
/* الخروج بيمسح النسخة اللي على هالجهاز، عشان ما يضل إشي لحدا ثاني يفتح نفس الجهاز */
async function signOut(){if(!FB)return;await FB.auth.signOut();for(const k of KINDS)S[k]={};Q={};saveQ();cache();MEMO={};render()}

/* ================= model =================
   One source of truth: a goal's wird lives in the usual week (tpl d0..d6), a single day may override it (days).
   Everything else (this week, behind, finish date) is computed from that plan and the logs. */
const cfg=()=>S.cfg.main||{id:'main'};
/* dismissals and reviews older than 8 weeks are dropped whenever settings are saved */
function putCfg(ch){const c={...cfg(),...ch,id:'main'},cut=iso(addDays(sunday(new Date()),-56)),trim=m=>Object.fromEntries(Object.entries(m||{}).filter(([k])=>k.slice(0,10)>=cut));
  c.hide=trim(c.hide);c.reviewed=trim(c.reviewed);put('cfg',c,true);render()}
const goals=()=>Object.values(S.goals2).sort((a,b)=>(a.ord||0)-(b.ord||0));
const G=id=>S.goals2[id];
const isOpen=g=>g.open||g.deadline===OPEN;
const unitOf=g=>g?(g.type==='habit'?'مرة':cleanU(g.unit)):'';
let MEMO={};
/* the day a goal with a total got finished (null if not yet) */
function doneDate(g){if(!g.total||g.type==='habit')return null;const k='dd'+g.id;if(k in MEMO)return MEMO[k];
  let cum=g.base||0,res=null;for(const ds of Object.keys(S.logs).sort()){if(ds<g.start)continue;for(const e of Object.values(S.logs[ds].v||{}))if(e&&e.g===g.id)cum+=+e.n||0;if(cum>=g.total){res=ds;break}}
  return MEMO[k]=res}
const active=(g,ds)=>{if(!g||ds<g.start)return false;const d=doneDate(g);return d===null||ds<=d};
const tplItems=w=>(S.tpl['d'+w]||{}).items||[];
/* the usual week keeps its old versions: each entry says the last day it was in effect, so past days keep the plan they really had */
function tplItemsAt(w,ds){const doc=S.tpl['d'+w];if(!doc)return[];if(ds>=T()||!Array.isArray(doc.hist))return doc.items||[];
  const h=doc.hist.find(x=>x.until>=ds);return h?h.items||[]:doc.items||[]}
function saveTpl(w,items,quiet){const cur=S.tpl['d'+w],t=T();let hist,since;
  if(!cur){hist=[{until:plus(t,-1),items:[]}];since=t}
  else{hist=Array.isArray(cur.hist)?cur.hist:[];since=cur.since||'0000-00-00';
    if(since<t&&JSON.stringify(cur.items||[])!==JSON.stringify(items)){hist=[...hist.filter(x=>x.until<plus(t,-1)),{until:plus(t,-1),items:cur.items||[]}].slice(-120);since=t}}
  put('tpl',{id:'d'+w,items,since,hist},quiet)}
function rawItems(ds){return (S.days[ds]&&S.days[ds].items)||tplItemsAt(parse(ds).getDay(),ds)}
/* everything that shows on a day, cancelled ones included (for display) */
function dayItems(ds){return rawItems(ds).filter(it=>it.k!=='wird'||active(G(it.g),ds))}
/* cancelled for that day only: kept visible, but not planned (no stats, no "behind") */
const isCx=(ds,it)=>!!((logOf(ds).c||{})[it.id]);
function planOf(ds){const c=logOf(ds).c||{};return dayItems(ds).filter(it=>!c[it.id])}
/* يوم خلص: اللي ما انعمل بينلغى لحاله وبينحسب تأخير. c[id]===0 معناه رجّعته للقائمة بإيدك */
const isMiss=(ds,it)=>ds<T()&&it.k!=='busy'&&!isDone(ds,it)&&(logOf(ds).c||{})[it.id]===undefined;
const logOf=ds=>S.logs[ds]||{id:ds,v:{},note:''};
const logCopy=ds=>{const L=logOf(ds);return{...L,v:{...(L.v||{})}}};
const nDone=(ds,it)=>((logOf(ds).v||{})[it.id]||{}).n||0;
const full=it=>it.k==='wird'&&G(it.g)&&G(it.g).type!=='habit'?(+it.a||0):it.k==='task'&&+it.p>1?+it.p:1;
/* مربعات الأجزاء: كل مربع جزء، بتكبس على عدد اللي خلصته */
const sqHTML=(id,n,p)=>'<div class="sqs">'+[...Array(p)].map((_,i)=>`<button class="${i<n?'on':''}" data-sq="${esc(id)}" data-i="${i}" aria-label="الجزء ${i+1}${i<n?'، خالص':''}"></button>`).join('')+'</div>';
const isDone=(ds,it)=>full(it)>0&&nDone(ds,it)>=full(it);
function dayStat(ds){const l=planOf(ds).filter(i=>i.k!=='busy');return{n:l.length,d:l.filter(i=>isDone(ds,i)).length}}
function doneRange(gid,a,b){let s=0;for(const L of Object.values(S.logs)){if(L.id<a||L.id>b)continue;for(const e of Object.values(L.v||{}))if(e&&e.g===gid)s+=+e.n||0}return s}
function doneOn(gid,ds){let s=0;for(const e of Object.values(logOf(ds).v||{}))if(e&&e.g===gid)s+=+e.n||0;return s}
function plannedOn(gid,ds){let s=0;for(const it of planOf(ds))if(it.k==='wird'&&it.g===gid)s+=full(it);return s}
function plannedRange(gid,a,b){let s=0;for(let d=a;d<=b;d=plus(d,1))s+=plannedOn(gid,d);return s}
/* the plan without catch-up extras: catching up must not raise what was expected */
function basePlanned(gid,a,b){let s=0;for(let d=a;d<=b;d=plus(d,1))for(const it of planOf(d))if(it.k==='wird'&&it.g===gid)s+=Math.max(0,full(it)-(+it.cu||0));return s}
/* walk forward from today over the real plan (today's unfinished part, then each day) until the remaining amount is covered */
function walkFinish(rem,amtOn,weekAmt){const t=T();let left=rem,d=t;
  for(let i=0;i<14;i++){left-=amtOn(d,i);if(left<=0)return d;d=plus(d,1)}
  const wk=weekAmt.reduce((a,b)=>a+b,0);if(!wk)return null;
  const k=Math.max(0,Math.ceil(left/wk)-1);d=plus(d,7*k);left-=k*wk;
  for(let i=0;i<14;i++){left-=weekAmt[parse(d).getDay()];if(left<=0)return d;d=plus(d,1)}return d}
const wirdDays=gid=>[0,1,2,3,4,5,6].map(w=>tplItems(w).filter(it=>it.k==='wird'&&it.g===gid).reduce((s,it)=>s+(+it.a||0),0));
const weeklyOf=g=>{const w=wirdDays(g.id);return g.type==='habit'?w.filter(x=>x>0).length:w.reduce((a,b)=>a+b,0)};
/* everything about one goal */
function stat(g){
  const t=T(),y=plus(t,-1),doneAll=doneRange(g.id,g.start,'9999'),cur=(g.base||0)+doneAll,weekly=weeklyOf(g);
  const rem=g.type!=='habit'&&g.total?Math.max(0,g.total-cur):null;
  /* «ابدأ من اليوم» moves the starting line: behind is counted only from there */
  const from=g.restart&&g.restart>g.start?g.restart:g.start,doneFrom=from===g.start?doneAll:doneRange(g.id,from,'9999');
  let exp=t>from?basePlanned(g.id,from,y):0;if(g.total)exp=Math.min(exp,g.total-cur+doneFrom);
  const behind=g.type==='habit'?0:Math.max(0,Math.round((exp-doneFrom)*10)/10);
  const wd=wirdDays(g.id),finish=rem===null?null:rem<=0?(doneDate(g)||t):weekly>0?walkFinish(rem,(d,i)=>i===0?Math.max(0,plannedOn(g.id,d)-doneOn(g.id,d)):plannedOn(g.id,d),wd):null;
  const dl=isOpen(g)?null:g.deadline,dleft=dl?diff(t,dl):null;
  const needW=rem&&dleft>0?Math.ceil(rem*7/dleft):null;
  return{doneAll,cur,rem,exp,behind,weekly,finish,dl,dleft,needW,fits:finish&&dl?finish<=dl:null,pct:g.total&&g.type!=='habit'?Math.min(1,cur/g.total):null,done:rem!==null&&rem<=0};
}
/* التأخيرات: كل يوم فات فيه من ورد الهدف شي، من نقطة البداية لأمس */
function missLog(g){const k='ml'+g.id;if(k in MEMO)return MEMO[k];const days=[];let tot=0;
  if(g.type!=='habit'){const y=plus(T(),-1),from=g.restart&&g.restart>g.start?g.restart:g.start,dd=doneDate(g),end=dd&&dd<y?dd:y;
    for(let d=from;d<=end;d=plus(d,1)){const p=basePlanned(g.id,d,d);if(!p)continue;const n=Math.round((p-doneOn(g.id,d))*10)/10;if(n>0){days.push({ds:d,n});tot+=n}}}
  return MEMO[k]={days,tot:Math.round(tot*10)/10}}
function weekOf(g,ws){const a=iso(ws),b=iso(addDays(ws,6)),from=a<g.start?g.start:a;const planned=from<=b?plannedRange(g.id,from,b):0,done=doneRange(g.id,a,b);return{planned,done,left:Math.max(0,planned-done)}}
/* catch-up: what is behind, spread on the rest of this week's wird days */
/* catch-up: spread what is behind on this week's remaining wird days, at most doubling them; beyond that, offer a fresh start */
function catchUp(g){
  if(g.type==='habit'||isOpen(g))return null;const ws=iso(sunday(new Date()));if((cfg().hide||{})[ws+g.id])return null;
  const s=stat(g);if(s.behind<1)return null;const t=T(),we=plus(ws,6),days=[];let room=0;
  for(let d=t;d<=we;d=plus(d,1)){const p=plannedOn(g.id,d);if(p>0){days.push(d);room+=p}}
  const e=Math.ceil(s.behind);
  if(!days.length||e>room)return{big:true,extra:e};
  const b=Math.floor(e/days.length),r=e-b*days.length;
  return{extra:e,adds:days.map((ds,i)=>({ds,a:b+(i<r?1:0)})).filter(x=>x.a>0)};
}
/* set a goal's wird in the usual week: amounts[w] per weekday (0 = none) */
function setWird(gid,amounts){
  for(let w=0;w<7;w++){const a=+amounts[w]||0,items=tplItems(w).map(x=>({...x}));let first=true;
    const out=items.filter(it=>{if(it.k!=='wird'||it.g!==gid)return true;if(a>0&&first){first=false;it.a=a;return true}return false});
    if(a>0&&first)out.push({id:uid(),k:'wird',g:gid,a,in:''});
    if(JSON.stringify(out)!==JSON.stringify(tplItems(w)))saveTpl(w,out,true)}
}

