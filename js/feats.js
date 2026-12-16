/* أسبوعي · ميزات المزيد: العادات، الشهر، حاسبة النوم، صورة اليوم */
/* ================= daily habits =================
   Fixed: the five prayers in the mosque, each with its rawatib (10 rak'ahs: 2 before Fajr, 2+2 around Dhuhr, 2 after Maghrib, 2 after Isha).
   Plus a free list (adhkar, du'a, qiyam, wird of dhikr...). Ticks live in logs[date].h[id]. */
const PRAY=[{id:'pf',n:'الفجر',r:[['rf','قبلها']]},{id:'pd',n:'الظهر',r:[['rd1','قبلها'],['rd2','بعدها']]},{id:'pa',n:'العصر',r:[]},{id:'pm',n:'المغرب',r:[['rm','بعدها']]},{id:'pi',n:'العشاء',r:[['ri','بعدها']]}];
const RAW=PRAY.flatMap(p=>p.r.map(([id,l])=>({id,n:l.replace('ها','')+' '+p.n})));
const DEFX=['أذكار الصباح','أذكار المساء','أذكار النوم','الدعاء','القيام','ورد الذكر'].map((n,i)=>({id:'x'+i,n}));
const hcfg=()=>cfg().habits||null;
const hOn=()=>!!hcfg();
function habitList(){const c=hcfg();if(!c)return[];const L=[];
  if(c.prayers!==false)PRAY.forEach(p=>L.push({id:p.id,n:p.n+' بالمسجد',grp:'p'}));
  if(c.rawatib!==false)RAW.forEach(r=>L.push({id:r.id,n:r.n,grp:'r'}));
  (c.extra||[]).forEach(x=>L.push({id:x.id,n:x.n,grp:'x'}));return L}
const hDone=(ds,id)=>!!((logOf(ds).h||{})[id]);
const hDay=ds=>{const L=habitList();return{n:L.length,d:L.filter(x=>hDone(ds,x.id)).length}};
/* streak: consecutive days done, counting today only once it is ticked */
function hStats(id){const c=hcfg(),t=T(),start=c.start||t;let cur=0,best=0,run=0;
  let d=hDone(t,id)?t:plus(t,-1);while(d>=start&&hDone(d,id)){cur++;d=plus(d,-1)}
  for(let x=start;x<=t;x=plus(x,1)){if(hDone(x,id)){run++;best=Math.max(best,run)}else if(x<t)run=0}
  const ws=iso(sunday(new Date())),from=ws<start?start:ws;let wn=0,wd=0;for(let x=from;x<=t;x=plus(x,1)){wn++;if(hDone(x,id))wd++}
  return{cur,best,wd,wn}}
/* on «اليوم»: the five prayers always in sight; rawatib and adhkar fold under one button */
let hx=false;try{hx=localStorage.getItem('usbu3i.hx')==='1'}catch(e){}
function habitsCard(ds){
  if(!hOn())return ds===T()?'<button class="hstart" data-hstart="1">＋ تابع صلواتك وعاداتك اليومية</button>':'';
  const c=hcfg(),on=id=>hDone(ds,id),btn=(id,n)=>`<button class="xb${on(id)?' on':''}" data-hb="${esc(id)}" aria-pressed="${on(id)}">${on(id)?CKs:''}${esc(n)}</button>`;
  const raw=c.rawatib===false?[]:RAW,ext=c.extra||[],more=[...raw,...ext],moreDone=more.filter(x=>on(x.id)).length,showMore=hx||c.prayers===false;
  const prayers=c.prayers===false?'':`<div class="prs">${PRAY.map(p=>`<button class="pb${on(p.id)?' on':''}" data-hb="${p.id}" aria-pressed="${on(p.id)}" aria-label="${p.n} بالمسجد"><i>${on(p.id)?CKs:''}</i>${p.n}</button>`).join('')}</div>`;
  const rw=`<div class="xs">${raw.map(r=>btn(r.id,r.n)).join('')}</div>`;
  const body=showMore?(raw.length?`<div class="hsub">الرواتب</div>${rw}`:'')+(ext.length?`<div class="hsub">الأذكار وغيرها</div><div class="xs">${ext.map(x=>btn(x.id,x.n)).join('')}</div>`:''):'';
  return prayers+(more.length&&c.prayers!==false?`<button class="hmore" data-hx="1" aria-expanded="${hx}">الرواتب والأذكار · ${moreDone} من ${more.length}</button>`:'')+body;
}
const CKs='<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
/* one compact table: each habit, its last seven days, and its streak; tap a habit for twelve weeks */
function vHabits(){
  const ph=subHd('العادات',hOn()?'آخر 7 أيام لكل عادة':'',hOn()?'<button data-hedit="1">عدّل</button>':'');
  if(!hOn()){V.innerHTML=ph+'<div class="empty"><h3>لسا ما بلّشت تتابع عاداتك</h3><p>الصلوات بالمسجد والرواتب والأذكار، بكبسة كل يوم.</p><button class="pri" data-hstart="1">ابدأ متابعتها</button></div>';return}
  const c=hcfg(),t=T(),L=habitList(),last7=[...Array(7)].map((_,i)=>plus(t,i-6));
  const end=sunday(new Date()),s0=sunday(parse(c.start)),start=s0>addDays(end,-11*7)?s0:addDays(end,-11*7);
  const grid=id=>{let cells='';for(let d=start;d<=addDays(end,6);d=addDays(d,1)){const ds=iso(d);cells+=ds<c.start?'<i></i>':ds>t?'<i class="fu"></i>':`<i style="background:${hDone(ds,id)?'#a3b0ff':'#1c222d'}" title="${esc(longDate(d))}"></i>`}return `<div class="mh">${cells}</div>`};
  const row=x=>{const s=hStats(x.id);
    return `<details class="hrw"><summary><span class="hn">${esc(x.n)}</span><span class="d7">${last7.map(ds=>`<i class="${ds<c.start?'pre':hDone(ds,x.id)?'on':''}"></i>`).join('')}</span><span class="stk${s.cur?' on':''}">${s.cur||'—'}</span></summary>
      <div class="hdet"><p class="small mute">هالأسبوع ${s.wd} من ${s.wn}${s.cur?' · سلسلة '+esc(cnt(s.cur,'يوم')):''}${s.best?' · أطول سلسلة '+esc(cnt(s.best,'يوم')):''}</p><div class="hmwrap"><div class="hml">${SD.map(n=>`<span>${n}</span>`).join('')}</div>${grid(x.id)}</div><p class="hint">آخر 12 أسبوع، والأحدث على اليسار.</p></div></details>`};
  const sec=(t1,arr)=>arr.length?`<div class="hgrp"><div class="hgh"><b>${t1}</b><span class="d7 lbl">${last7.map(ds=>`<span>${parse(ds).getDate()}</span>`).join('')}</span><span class="stk lbl">سلسلة</span></div>${arr.map(row).join('')}</div>`:'';
  V.innerHTML=ph+`<div class="card hcard2">${sec('الصلوات بالمسجد',L.filter(x=>x.grp==='p'))}${sec('الرواتب',L.filter(x=>x.grp==='r'))}${sec('الأذكار وغيرها',L.filter(x=>x.grp==='x'))}<p class="hint">آخر 7 أيام، واليوم آخر نقطة على اليسار. اكبس على أي عادة لتشوف آخر 12 أسبوع. متابعتها من ${esc(dTxt(c.start))}.</p></div>`;
}
function openHabitsEdit(){
  const c=hcfg()||{};let extra=(c.extra||DEFX).map(x=>({...x}));
  open('عاداتي اليومية',`<label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="hp" style="width:22px;min-height:22px;margin:0"> الصلوات الخمس بالمسجد</label>
    <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="hr" style="width:22px;min-height:22px;margin:0"> الرواتب العشر</label>
    <h4>عادات ثانية</h4><div id="hl"></div><div class="row" style="margin-top:8px"><label>عادة جديدة<input id="hn" placeholder="مثلاً: صلاة الضحى"></label><button id="hadd" style="margin-bottom:0">أضف</button></div>
    <div class="acts"><button class="pri" id="hsave">احفظ</button>${hOn()?'<button class="dng" id="hoff">أوقف المتابعة</button>':''}</div><p class="hint">إنجازك المسجّل ما بينحذف حتى لو شلت عادة.</p>`,(s,q)=>{
    q('#hp').checked=c.prayers!==false;q('#hr').checked=c.rawatib!==false;
    const draw=()=>{q('#hl').innerHTML=extra.map((x,i)=>`<div class="row" style="margin-top:6px;align-items:center"><input data-i="${i}" class="hxn" aria-label="اسم العادة" style="margin:0"><button class="ib dng" data-rm="${i}" aria-label="احذف العادة">✕</button></div>`).join('')||'<p class="hint">ما في.</p>';q('#hl').querySelectorAll('.hxn').forEach(el=>el.value=extra[+el.dataset.i].n)};draw();
    q('#hl').addEventListener('input',e=>{const i=e.target.dataset.i;if(i!=null)extra[+i].n=e.target.value});
    q('#hl').addEventListener('click',e=>{const b=e.target.closest('[data-rm]');if(b){extra.splice(+b.dataset.rm,1);draw()}});
    q('#hadd').onclick=()=>{const n=q('#hn').value.trim();if(!n)return;extra.push({id:'x'+uid(),n:n.slice(0,40)});q('#hn').value='';draw()};
    q('#hn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();q('#hadd').click()}});
    q('#hsave').onclick=()=>{putCfg({habits:{start:c.start||T(),prayers:q('#hp').checked,rawatib:q('#hr').checked,extra:extra.filter(x=>x.n.trim()).map(x=>({id:x.id,n:x.n.trim().slice(0,40)}))}});close()};
    if(q('#hoff'))q('#hoff').onclick=()=>{const prev=hcfg();putCfg({habits:null});close();toast('وقفت متابعة العادات',()=>putCfg({habits:prev}))};
  });
}

/* ================= month: what each day had beyond the usual week ================= */
let mon=new Date(new Date().getFullYear(),new Date().getMonth(),1),monSel=null;
function dayExtras(ds){const all=dayItems(ds),c=logOf(ds).c||{},out=[];
  all.forEach(it=>{const nm=it.k==='wird'?((G(it.g)||{}).name||'ورد'):it.title;
    if(c[it.id])out.push({t:nm,st:'cx',to:typeof c[it.id]==='string'?c[it.id]:''});else if(it.once)out.push({t:nm+(it.k==='wird'&&G(it.g)&&G(it.g).type!=='habit'?' · '+cnt(full(it),unitOf(G(it.g))):''),st:isDone(ds,it)?'ok':ds<T()?'miss':'no'})});
  return out}
function vMonth(){
  const y=mon.getFullYear(),m=mon.getMonth(),first=new Date(y,m,1),last=new Date(y,m+1,0),t=T(),start=sunday(first);
  if(!monSel||parse(monSel).getMonth()!==m)monSel=t.slice(0,7)===iso(first).slice(0,7)?t:iso(first);
  let cells='',tot={once:0,ok:0,cx:0};
  for(let d=start;d<=last||d.getDay()!==0;d=addDays(d,1)){const ds=iso(d),inM=d.getMonth()===m,x=inM?dayExtras(ds):[];
    if(inM)x.forEach(e=>{if(e.st==='cx')tot.cx++;else{tot.once++;if(e.st==='ok')tot.ok++}});
    cells+=`<button class="mc${inM?'':' out'}${ds===t?' td':''}${ds===monSel?' sel':''}" data-msel="${ds}" aria-label="${esc(longDate(d))}${x.length?': '+x.length+' بنود':''}"><span class="dn">${d.getDate()}</span>${x.slice(0,3).map(e=>`<span class="ln ${e.st==='cx'?'cxl':e.st==='ok'?'ok':'no'}">${e.st==='ok'?'✓ ':''}${esc(e.t)}</span>`).join('')}${x.length>3?`<span class="ln mute">+${x.length-3}</span>`:''}<span class="mdots">${x.map(e=>`<i class="${e.st==='ok'?'ok':e.st==='cx'?'cx':''}"></i>`).join('')}</span></button>`;
    if(d>=last&&d.getDay()===6)break}
  const sel=dayExtras(monSel),sd=parse(monSel);
  V.innerHTML=`${subHd('الشهر','المهام اللي ضفتها ليوم بعينه، والبنود اللي ألغيتها أو أجّلتها')}<div class="mhead"><div><b>${m+1}/${y}</b><p class="mute small">${fH?esc(hij(first))+' – '+esc(fHY.format(last)):''}</p></div><div class="nv"><button class="ib" data-mon="-1" aria-label="الشهر السابق">${AR.r}</button><button data-mon="0">هالشهر</button><button class="ib" data-mon="1" aria-label="الشهر التالي">${AR.l}</button></div></div>
    <p class="hint" style="margin:0 0 14px">${tot.once||tot.cx?[tot.once?cnt(tot.once,'مهمة')+' لأيام بعينها'+(tot.ok?'، خلصت منها '+tot.ok:''):'',tot.cx?'ألغيت أو أجّلت '+cnt(tot.cx,'بند'):''].filter(Boolean).join(' · '):'ما في مهام خاصة ولا إلغاءات بهالشهر.'}</p>
    <div class="mg">${SD.map(n=>`<span class="wd">${n}</span>`).join('')}${cells}</div>
    <div class="card" style="margin-top:14px"><h3 style="display:flex;justify-content:space-between;align-items:center;gap:8px">${DAYS[sd.getDay()]} ${esc(fG.format(sd))}<a href="#${monSel===t?'today':'day-'+monSel}" class="btn small">افتح اليوم</a></h3>
    ${sel.length?`<div class="list">${sel.map(e=>`<div class="it${e.st==='ok'?' dn':''}${e.st==='cx'?' cx':''}" style="cursor:default;min-height:46px"><div class="tx"><b>${esc(e.t)}</b><small>${e.st==='cx'?(e.to?esc(toTxt(e.to)):'انلغت'):e.st==='ok'?'تمت':e.st==='miss'?'ما تمت':'لسا'}</small></div></div>`).join('')}</div>`:'<p class="mute small" style="margin:0">ما في مهام خاصة ولا إلغاءات بهاليوم.</p>'}</div>`;
}

/* ================= حاسبة النوم =================
   مواقيت الصلاة محسوبة على الجهاز (فجر وعشاء 18°، عصر شافعي، الظهر بعد الزوال بدقيقتين)، تقريبية بدقيقة أو دقيقتين. */
const CITIES={'الزرقاء':[32.0728,36.088],'عمّان':[31.9539,35.9106],'إربد':[32.5556,35.85],'السلط':[32.0392,35.7272],'المفرق':[32.3429,36.208],'جرش':[32.2808,35.8993],'مادبا':[31.7167,35.8],'الكرك':[31.1853,35.7048],'معان':[30.1962,35.7341],'العقبة':[29.5321,35.0063]};
const PN={pf:'الفجر',sr:'الشروق',pd:'الظهر',pa:'العصر',pm:'المغرب',pi:'العشاء'};
const rad=x=>x*Math.PI/180,deg=x=>x*180/Math.PI;
function prayTimes(day,lat,lng){
  const y=day.getFullYear(),m=day.getMonth()+1,dd=day.getDate();let Y=y,M=m;if(M<=2){Y--;M+=12}
  const A=Math.floor(Y/100),B=2-A+Math.floor(A/4),JD=Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+dd+B-1524.5+0.5-lng/360;
  const D=JD-2451545,g=rad((357.529+0.98560028*D)%360),q=((280.459+0.98564736*D)%360+360)%360,L=rad(q+1.915*Math.sin(g)+0.02*Math.sin(2*g)),e=rad(23.439-0.00000036*D);
  const RA=((deg(Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)))/15)%24+24)%24,dec=Math.asin(Math.sin(e)*Math.sin(L));
  let eqt=q/15-RA;if(eqt>12)eqt-=24;if(eqt<-12)eqt+=24;
  const f=rad(lat),noon=12-lng/15-eqt,ha=c=>deg(Math.acos(Math.max(-1,Math.min(1,(c-Math.sin(dec)*Math.sin(f))/(Math.cos(dec)*Math.cos(f))))))/15;
  const below=a=>ha(-Math.sin(rad(a))),asr=ha(Math.sin(Math.atan(1/(1+Math.tan(Math.abs(f-dec))))));
  const base=Date.UTC(y,m-1,dd),at=h=>new Date(base+Math.round(h*60)*60000);
  return{pf:at(noon-below(18)),sr:at(noon-below(0.833)),pd:at(noon+2/60),pa:at(noon+asr),pm:at(noon+below(0.833)),pi:at(noon+below(18))};
}
let SL={mode:'before',tgt:'pd',tt:'07:00',from:'now',fp:'pi',fm:30};
const slc=()=>({cycle:90,fall:15,buf:10,city:'الزرقاء',...(cfg().sleep||{})});
const PT=d=>{const c=CITIES[slc().city]||CITIES['الزرقاء'];return prayTimes(d,c[0],c[1])};
function nextPrayer(k,after){const d0=new Date(after.getFullYear(),after.getMonth(),after.getDate());for(let i=0;i<3;i++){const x=PT(addDays(d0,i))[k];if(x>after)return x}return null}
const tf=d=>{let h=d.getHours();const ap=h<12?'ص':'م';h=h%12||12;return h+':'+pad(d.getMinutes())+' '+ap};
const dLbl=d=>{const n=diff(T(),iso(d));return n===0?'':n===1?' (بكرة)':' ('+DAYS[d.getDay()]+')'};
const addM=(d,m)=>new Date(d.getTime()+m*60000);
const mins=n=>{n=Math.max(0,Math.round(n));const h=Math.floor(n/60),m=n%60;return[h===1?'ساعة':h===2?'ساعتين':h?cnt(h,'ساعة'):'',m?m+' '+(m>=3&&m<=10?'دقائق':'دقيقة'):''].filter(Boolean).join(' و')||'0 دقيقة'};
const cyc=k=>k===1?'دورة وحدة':k===2?'دورتين':k<=10?k+' دورات':k+' دورة';
function slTarget(start){const c=slc();
  if(SL.tgt==='t'){const[h,m]=(SL.tt||'07:00').split(':').map(Number);let x=new Date(start);x.setHours(h||0,m||0,0,0);if(x<=start)x=addM(x,1440);return{at:x,name:'الساعة '+tf(x),buf:0}}
  const p=nextPrayer(SL.tgt,addM(start,c.buf));return{at:addM(p,-c.buf),name:PN[SL.tgt],prayer:p,buf:c.buf}}
/* «بعد صلاة»: إذا الصلاة مرّت من أقل من 6 ساعات، بنحسب من هلأ بدل صلاة بكرة */
function slStart(now){if(SL.mode!=='now'||SL.from==='now')return now;
  const d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),s=addM(PT(d0)[SL.fp],SL.fm);
  if(s>=now)return s;if(now-s<6*3600000)return now;return addM(nextPrayer(SL.fp,now),SL.fm)}
function slOut(){
  const c=slc(),now=new Date(),start=slStart(now),tg=slTarget(start),wake=tg.at,el=$('#slout');if(!el)return;
  const before=tg.buf?`، قبل أذان ${esc(tg.name)} بـ${mins(tg.buf)} (الأذان ${tf(tg.prayer)}${dLbl(tg.prayer)})`:'';
  let h='',rows='';
  if(SL.mode==='before'){let rec=0;
    for(let k=6;k>=1;k--){const bed=addM(wake,-(c.fall+k*c.cycle)),past=bed<now;if(!past&&!rec&&k<=5)rec=k;
      rows+=`<div class="slr${past?' past':''}${k===rec?' on':''}"><b>${tf(bed)}${dLbl(bed)}</b><span>${cyc(k)} · ${mins(k*c.cycle)}</span><span class="mute">${past?'فات':'بعد '+mins((bed-now)/60000)}</span></div>`}
    if(rec){const bed=addM(wake,-(c.fall+rec*c.cycle));
      h=`<p class="mute small" style="margin:0">عشان تصحى ${tf(wake)}${dLbl(wake)}${before}</p><div class="slh">نام الساعة ${tf(bed)}${dLbl(bed)}</div><p>بتغفى تقريباً ${tf(addM(bed,c.fall))}، وبتنام ${cyc(rec)} (${mins(rec*c.cycle)}).${bed-now<30*60000?' يعني لازم تنام هلأ تقريباً.':''}</p>`}
    else{const left=(wake-now)/60000-c.fall;
      h=`<p class="mute small" style="margin:0">لحد ${tf(wake)}${before}</p><div class="slh">${left>=20?'قيلولة 20 دقيقة':'ما في وقت للنوم'}</div><p>${left>=20?`الوقت ما بيكفي دورة كاملة. نام هلأ وصحّي الساعة ${tf(addM(now,c.fall+20))}، القيلولة القصيرة بتنشّط بدون ما تصحى تقيل.`:'الوقت أقصر من إنك تغفى وتصحى مرتاح.'}</p>`}
    h+=`<div style="margin-top:12px"><div class="mute small">كل الخيارات</div>${rows}</div>`}
  else{const avail=(wake-start)/60000,k=Math.min(8,Math.floor((avail-c.fall)/c.cycle)),from=SL.from==='now'||start-now<60000?'إذا نمت هلأ':'إذا نمت الساعة '+tf(start)+dLbl(start);
    if(k>=1){const w=addM(start,c.fall+k*c.cycle);
      for(let j=k;j>=1;j--){const x=addM(start,c.fall+j*c.cycle);rows+=`<div class="slr${j===k?' on':''}"><b>${tf(x)}${dLbl(x)}</b><span>${cyc(j)} · ${mins(j*c.cycle)}</span><span class="mute">قبلها بـ${mins((wake-x)/60000)}</span></div>`}
      h=`<p class="mute small" style="margin:0">معك ${mins(avail)} لحد ${tf(wake)}${dLbl(wake)}${before}</p><div class="slh">صحّي الساعة ${tf(w)}${dLbl(w)}</div><p>${from}، بتنام ${cyc(k)} (${mins(k*c.cycle)}) وبتصحى بآخر دورة، أخف من إنك تصحى بنصها.</p><div style="margin-top:12px"><div class="mute small">لو بدك أقل</div>${rows}</div>`}
    else if(avail-c.fall>=20)h=`<p class="mute small" style="margin:0">معك ${mins(avail)} لحد ${tf(wake)}${before}</p><div class="slh">قيلولة 20 دقيقة</div><p>الوقت ما بيكفي دورة كاملة. ${from} صحّي الساعة ${tf(addM(start,c.fall+20))}.</p>`;
    else h=`<div class="slh">الوقت قصير</div><p>معك ${mins(Math.max(0,avail))} بس لحد ${tf(wake)}، ما بيكفي لتغفى وتصحى مرتاح.</p>`}
  el.innerHTML=h}
function vSleep(){
  const c=slc(),now=new Date(),td=PT(now),tm=PT(addDays(now,1)),keys=['pf','sr','pd','pa','pm','pi'];
  const times=keys.map(k=>({k,t:td[k]>now?td[k]:tm[k]})),nk=times.slice().sort((a,b)=>a.t-b.t)[0].k;
  const chip=(key,val,txt)=>`<button class="${SL[key]===val?'on':''}" data-sl="${key}" data-val="${val}">${txt}</button>`;
  V.innerHTML=`${subHd('حاسبة النوم','مواقيت '+c.city+'، تقريبية بدقيقة أو دقيقتين')}
    <div class="ptimes">${times.map(({k,t})=>`<div class="${k===nk?'nx':''}"><small>${PN[k]}${t.getDate()!==now.getDate()?' بكرة':''}</small><b>${tf(t)}</b></div>`).join('')}</div>
    <div class="cols2"><div class="card slf">
      <div class="seg" style="max-width:460px">${chip('mode','before','متى لازم أنام؟')}${chip('mode','now','بدي أنام، متى أصحى؟')}</div>
      ${SL.mode==='now'?`<label>بنام</label><div class="chips2">${chip('from','now','هلأ')}${chip('from','p','بعد صلاة')}</div>${SL.from==='p'?`<div class="row"><label>الصلاة<select id="slfp">${['pf','pd','pa','pm','pi'].map(k=>`<option value="${k}"${SL.fp===k?' selected':''}>${PN[k]}</option>`).join('')}</select></label><label>بعدها بـ (دقيقة)<input id="slfm" type="number" inputmode="numeric" min="0" max="240" value="${SL.fm}"></label></div>`:''}`:''}
      <label>${SL.mode==='now'?'ولازم أصحى قبل':'بدي أصحى قبل'}</label><div class="chips2">${['pf','pd','pa','pm','pi'].map(k=>chip('tgt',k,PN[k])).join('')}${chip('tgt','t','ساعة معينة')}</div>
      ${SL.tgt==='t'?`<input type="time" id="sltt" value="${esc(SL.tt)}" style="max-width:200px" aria-label="الساعة">`:''}
      <div class="calc" id="slout" style="margin-top:16px"></div>
    </div><div class="sidebar"><div class="card slf"><h3>إعداداتك</h3>
      <label>طول دورة النوم (دقيقة)<input id="slc" type="number" inputmode="numeric" min="60" max="120" value="${c.cycle}"></label>
      <label>قديش بتاخذ لتغفى (دقيقة)<input id="slf" type="number" inputmode="numeric" min="0" max="60" value="${c.fall}"></label>
      <label>صحّيني قبل الأذان بـ (دقيقة)<input id="slb" type="number" inputmode="numeric" min="0" max="60" value="${c.buf}"></label>
      <label>المدينة<select id="slcity">${Object.keys(CITIES).map(n=>`<option${n===c.city?' selected':''}>${n}</option>`).join('')}</select></label>
      <p class="hint">الدورة عند أغلب الناس بين 80 و110 دقيقة. إذا لاحظت إنك بتصحى تقيل على 90، جرّب تغيّرها 10 دقايق.</p></div></div></div>`;
  slOut();
  const bindN=(id,key,lo,hi)=>{const el=$('#'+id);el.onchange=()=>{const v=Math.max(lo,Math.min(hi,Math.round(+el.value||0)));putCfg({sleep:{...slc(),[key]:v}})}};
  bindN('slc','cycle',60,120);bindN('slf','fall',0,60);bindN('slb','buf',0,60);
  $('#slcity').onchange=e=>putCfg({sleep:{...slc(),city:e.target.value}});
  if($('#sltt'))$('#sltt').oninput=e=>{SL.tt=e.target.value;slOut()};
  if($('#slfp'))$('#slfp').onchange=e=>{SL.fp=e.target.value;slOut()};
  if($('#slfm'))$('#slfm').oninput=e=>{SL.fm=Math.max(0,Math.min(240,+e.target.value||0));slOut()};
}
function slAct(b){SL[b.dataset.sl]=b.dataset.val;vSleep()}

/* ================= صورة اليوم =================
   بترسم على الجهاز نفسه (بدون كلود وبدون نت): العادات اللي خلصت واللي لسا، وأهداف اليوم وشو خلص منها. */
async function dayImage(ds){
  try{await Promise.all(['600 40px "IBM Plex Sans Arabic"','400 30px "IBM Plex Sans Arabic"','700 60px "IBM Plex Sans Arabic"'].map(f=>document.fonts.load(f)))}catch(e){}
  const W=1080,P=64,cv=document.createElement('canvas');cv.width=W;cv.height=5000;
  const x=cv.getContext('2d');x.direction='rtl';x.textBaseline='alphabetic';
  const F=(w,s,fam)=>x.font=`${w} ${s}px "${fam||'IBM Plex Sans Arabic'}", sans-serif`;
  const C={bg:'#0e1117',sf:'#151a22',ln:'#252c39',ink:'#e6e8ee',mute:'#8a92a5',lamp:'#a3b0ff',good:'#8fd0b0'};
  const txt=(t,X,Y,col,al)=>{x.fillStyle=col;x.textAlign=al||'right';x.fillText(t,X,Y)};
  const rr=(X,Y,w,h,r,fill,stroke)=>{x.beginPath();x.roundRect(X,Y,w,h,r);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=3;x.stroke()}};
  const fit=(t,max)=>{if(x.measureText(t).width<=max)return t;while(t.length>1&&x.measureText(t+'…').width>max)t=t.slice(0,-1);return t+'…'};
  x.fillStyle=C.bg;x.fillRect(0,0,W,cv.height);
  const d=parse(ds);let y=P+30;
  F(500,30);txt('أسبوعي',W-P,y,C.lamp);
  y+=78;F(700,62);txt((ds===T()?'يومي · ':'')+DAYS[d.getDay()]+' '+fG.format(d)+'/'+d.getFullYear(),W-P,y,C.ink);
  if(fHY){y+=46;F(400,30);txt(fHY.format(d),W-P,y,C.mute)}
  /* رقمين كبار */
  const hs=hOn()?hDay(ds):null,st=dayStat(ds);y+=40;
  const box=(X,w,lab,a,b)=>{rr(X,y,w,150,28,C.sf);F(400,28);txt(lab,X+w-32,y+50,C.mute);F(600,58);txt(b?a+' من '+b:'—',X+w-32,y+122,a&&a===b?C.good:C.ink)};
  const bw=(W-2*P-24)/2;box(W-P-bw,bw,'العادات',hs?hs.d:0,hs?hs.n:0);box(P,bw,'مهام اليوم',st.d,st.n);y+=150;
  /* العادات */
  if(hs&&hs.n){const L=habitList(),done=L.filter(h=>hDone(ds,h.id)),left=L.filter(h=>!hDone(ds,h.id));
    const pills=(arr,fill,col,mark)=>{F(400,30);let X=W-P;y+=16;let row=y;
      arr.forEach(h=>{const t=(mark?'✓ ':'')+h.n,w=x.measureText(t).width+44;if(X-w<P){X=W-P;row+=68}rr(X-w,row,w,56,28,fill,fill?null:C.ln);txt(t,X-22,row+38,col);X-=w+12});y=row+56};
    y+=74;F(600,38);txt('العادات',W-P,y,C.ink);
    if(done.length){y+=52;F(400,28);txt('خلصت ('+done.length+')',W-P,y,C.good);pills(done,'#262d52',C.ink,true)}
    if(left.length){y+=52;F(400,28);txt('لسا ('+left.length+')',W-P,y,C.mute);pills(left,null,C.mute,false)}
  }
  /* الأهداف والمهام */
  const items=planOf(ds).filter(it=>it.k!=='busy');
  if(items.length){y+=80;F(600,38);txt('أهداف اليوم',W-P,y,C.ink);y+=24;
    items.forEach(it=>{const g=it.k==='wird'?G(it.g):null,f=full(it),n=Math.min(nDone(ds,it),f),dn=isDone(ds,it),c=col(g?g.color:'#7d918d');
      const name=it.k==='wird'?(g?g.name:'ورد'):it.title,amt=it.k==='wird'&&g&&g.type!=='habit'?nf(n)+' من '+cnt(f,unitOf(g)):f>1?nf(n)+' من '+cnt(f,'جزء'):dn?'تمت':'لسا';
      rr(P,y,W-2*P,112,24,C.sf);x.fillStyle=c;x.fillRect(W-P-8,y+18,8,76);
      /* دائرة الإنجاز */
      const cx=W-P-58,cy=y+56;x.beginPath();x.arc(cx,cy,24,0,7);x.lineWidth=4;x.strokeStyle=c;x.stroke();
      if(dn){x.fillStyle=c;x.fill();x.strokeStyle=C.bg;x.lineWidth=5;x.beginPath();x.moveTo(cx-11,cy);x.lineTo(cx-3,cy+8);x.lineTo(cx+12,cy-8);x.stroke()}
      else if(n>0){x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,24,-Math.PI/2,-Math.PI/2+2*Math.PI*n/f);x.fillStyle=c;x.fill()}
      F(500,34);const nm=fit(name,560);txt(nm,W-P-104,y+50,dn?C.mute:C.ink);
      F(400,27);txt(amt,W-P-104,y+90,dn?C.good:C.mute);
      if(f>1&&!dn&&n>0){const bw2=220;rr(P+32,y+46,bw2,14,7,'#1c222d');rr(P+32+bw2*(1-n/f),y+46,bw2*n/f,14,7,c)}
      y+=124});
    const ex=Object.values(logOf(ds).v||{}).filter(e=>e&&e.x&&e.n>0);
    if(ex.length){F(400,28);y+=20;txt('وفوقها خارج الخطة: '+ex.map(e=>{const g=G(e.g);return(g?g.name:'')+' '+cnt(e.n,unitOf(g))}).join('، '),W-P,y+10,C.lamp);y+=30}}
  else{y+=80;F(400,32);txt('ما في أهداف مخططة لهاليوم',W-P,y,C.mute)}
  y+=70;F(400,26);const now=new Date();txt(ds===T()?'لحد الساعة '+tf(now):'',W-P,y,C.mute);txt('أسبوعي',P,y,C.ln,'left');y+=P;
  const out=document.createElement('canvas');out.width=W;out.height=Math.max(y,900);out.getContext('2d').drawImage(cv,0,0);
  return new Promise(r=>out.toBlob(r,'image/png'));
}
async function openShare(ds){
  ds=ds||T();open('صورة اليوم','<p class="mute small" style="margin:0">لحظة…</p>',()=>{});
  const blob=await dayImage(ds);if(!blob){toast('ما قدرت أعمل الصورة');return}
  const url=URL.createObjectURL(blob),name='يومي-'+ds+'.png',file=new File([blob],name,{type:'image/png'});
  const canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}));
  open('صورة اليوم',`<img src="${url}" alt="صورة إحصاءات اليوم" style="width:100%;border-radius:14px;border:1px solid var(--ln);display:block">
    <div class="acts">${canShare?'<button class="pri" id="shs">شارك (واتساب…)</button>':''}<button class="${canShare?'':'pri'}" id="shd">احفظ الصورة</button></div>
    <p class="hint">إذا ما اشتغل الزر: اكبس مطوّل على الصورة واختار «مشاركة» أو «حفظ».</p>`,(s,q)=>{
    q('#shd').onclick=()=>{const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()};
    if(q('#shs'))q('#shs').onclick=async()=>{try{await navigator.share({files:[file],title:'يومي'})}catch(e){if(e&&e.name!=='AbortError')toast('المشاركة مش متاحة هون، نزّل الصورة')}};
  });
}
