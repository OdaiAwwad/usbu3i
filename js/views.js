/* أسبوعي · الشاشات: اليوم، الأسبوع، الأهداف، المزيد */
/* ================= التنقل =================
   عالتلفون شاشة وحدة. عالكمبيوتر اليوم دايماً عاليمين، والشاشة الثانية عاليسار */
let wk=sunday(new Date()),wSel=null,uDay=new Date().getDay(),curDay=T(),sideR={v:'week'};
const DOTS='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
const PLUS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const sD=s=>{const d=parse(s);return fG.format(d)+(d.getFullYear()!==new Date().getFullYear()?'/'+String(d.getFullYear()).slice(2):'')};
const SIDE=['week','usual','goals','more','habits','month','sleep','ideas'];
function route(){const h=location.hash.slice(1);
  if(/^day-\d{4}-\d{2}-\d{2}$/.test(h))return{v:'day',ds:h.slice(4)};
  if(/^goal-[a-z0-9]+$/.test(h)&&G(h.slice(5)))return{v:'goal',id:h.slice(5)};
  if(h==='share'){setTimeout(()=>openShare(T()),300);history.replaceState(null,'','#today');return{v:'day',ds:T()}}
  if(SIDE.includes(h))return{v:h};
  return{v:'day',ds:T()}}
const tabOf=v=>v==='day'?'today':v==='goal'||v==='goals'?'goals':v==='week'||v==='usual'?'week':'more';
function render(){
  MEMO={};const r=route();
  if(r.v==='day')curDay=r.ds;else sideR=r;
  document.body.dataset.pane=r.v==='day'?'day':'side';
  const wide=matchMedia('(min-width:900px)').matches,on=r.v==='day'&&wide?tabOf(sideR.v):tabOf(r.v);
  document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.v===on));
  if(wide||r.v==='day')vDay(curDay);
  if(wide||r.v!=='day')({week:vWeek,usual:vUsual,goals:vGoals,goal:()=>vGoal(sideR.id),more:vMore,habits:vHabits,month:vMonth,sleep:vSleep,ideas:vIdeas})[sideR.v]();
}
addEventListener('hashchange',()=>{render();if(!matchMedia('(min-width:900px)').matches)scrollTo(0,0)});
matchMedia('(min-width:900px)').addEventListener('change',render);
const subHd=(title,sub,right,back)=>`<a href="#${back||'more'}" class="back">${back==='week'?'الأسبوع':back==='goals'?'الأهداف':'المزيد'}</a><div class="hd sub"><div><h1>${esc(title)}</h1>${sub?`<p>${esc(sub)}</p>`:''}</div>${right?`<div class="nv">${right}</div>`:''}</div>`;

/* ================= البنود =================
   الدائرة بتعلّم البند خالص، والكبسة عالاسم بتفتح تفاصيله (جزئي، تأجيل، إلغاء، تعديل) */
function rowHTML(it,ctx){
  const ds=ctx.ds,g=it.k==='wird'?G(it.g):null,c=g?col(g.color):'#8a92a5',u=unitOf(g),f=full(it),n=ds?nDone(ds,it):0,dn=!!ds&&f>0&&n>=f,qty=!!g&&g.type!=='habit',parts=it.k==='task'&&+it.p>1;
  const name=it.k==='wird'?(g?g.name:'هدف محذوف'):it.title,pt=ds&&n>0&&!dn;
  const sub=[qty?(pt?nf(n)+' من '+cnt(f,u):cnt(f,u)):'',parts?(pt?nf(n)+' من '+cnt(f,'جزء'):cnt(f,'جزء')):'',it.mv?(qty?'منها '+cnt(it.mv,u)+' مؤجلة':'مؤجلة من يوم ثاني'):'',it.once&&!it.mv&&!ctx.ro?'لهاليوم بس':''].filter(Boolean).join(' · ');
  const p=pt?Math.round(n/f*100):0,ms=ctx.ro&&ds&&isMiss(ds,it);
  const ck=ds&&!ctx.ro?`<button class="ck" data-ck="${esc(it.id)}" aria-label="${dn?'رجّعها مش منجزة: ':'تمت: '}${esc(name)}"><i style="--p:${p}">${CK}</i></button>`:`<span class="ck" aria-hidden="true"><i style="--p:${p}">${CK}</i></span>`;
  const tx=ctx.ro?`<a class="tx" href="#day-${ds}" style="text-decoration:none">`:`<button class="tx" data-it="${esc(it.id)}">`;
  return `<div class="it${dn?' dn':''}" style="--c:${c}${ms?';opacity:.45':''}">${ck}${tx}<b>${esc(name)}</b>${sub?`<small>${esc(sub)}${ms?' · فاتت':''}</small>`:ms?'<small>فاتت</small>':''}${ctx.ro?'</a>':'</button>'}</div>`;
}
function itemsHTML(items,ctx){
  const ds=ctx.ds;if(ds&&!ctx.ro)items=items.filter(it=>!isCx(ds,it)&&!isMiss(ds,it));
  const top=items.filter(it=>!it.in||!items.some(b=>b.id===it.in&&b.k==='busy'));
  const done=it=>ds&&it.k!=='busy'&&isDone(ds,it),ord=[...top.filter(it=>!done(it)),...top.filter(done)];
  let h='',run='';const flush=()=>{if(run){h+=`<div class="list">${run}</div>`;run=''}};
  ord.forEach(it=>{if(it.k!=='busy'){run+=rowHTML(it,ctx);return}flush();
    const kids=items.filter(x=>x.in===it.id);
    h+=`<div class="grp">${ctx.ro?`<div class="gh">${esc(it.title)}</div>`:`<button class="gh" data-it="${esc(it.id)}" aria-label="${esc(it.title)}: خيارات"><span>${esc(it.title)}</span>${DOTS}</button>`}${kids.length?`<div class="list">${kids.map(k=>rowHTML(k,ctx)).join('')}</div>`:''}</div>`});
  flush();return h}

/* ================= اليوم ================= */
function vDay(ds){
  const t=T(),isT=ds===t,d=parse(ds),items=dayItems(ds),st=dayStat(ds),L=logOf(ds);
  const hd=`<div class="hd"><div><h1>${isT?'اليوم':DAYS[d.getDay()]}</h1><p>${esc((isT?DAYS[d.getDay()]+' ':'')+fG.format(d)+(fH?' · '+fH.format(d):''))}${esc(ramNote(d))}</p></div>
    <div class="nv">${isT?'':'<a class="btn" href="#today">اليوم</a>'}<button class="ib" data-day="-1" aria-label="اليوم السابق">${AR.r}</button><button class="ib" data-day="1" aria-label="اليوم التالي">${AR.l}</button><button class="ib" data-daymenu="1" aria-label="ملاحظة وخيارات اليوم">${DOTS}</button></div></div>`;
  if(!goals().length&&!items.length){DV.innerHTML=hd+habitsCard(ds)+`<div class="empty"><h3>ابدأ بأهدافك</h3><p>سجّل كل هدف وموعده وورده، وأنا بحسبلك الباقي.</p><button class="pri" data-newgoal="1">أضف أول هدف</button></div><button class="fab" data-add="1" aria-label="أضف">${PLUS}</button>`;return}
  const pct=st.n?Math.round(st.d/st.n*100):0,left=st.n-st.d;
  const head=!st.n?'ما في إشي مخطط لهاليوم':!left?'خلصت كل شي، ما شاء الله':(ds<t?'فاتك ':'ضايلك ')+cnt(left,'مهمة');
  const extras=Object.entries(L.v||{}).filter(([,e])=>e&&e.x).map(([k,e])=>{const g=G(e.g);
    return `<div class="it dn" style="--c:${col(g&&g.color)}"><span class="ck" aria-hidden="true"><i>${CK}</i></span><div class="tx"><b>${esc(g?g.name:'هدف محذوف')}</b><small>${e.n<0?'تصحيح: ':'إنجاز إضافي: '}${esc(cnt(e.n,unitOf(g)))}</small></div><button class="ib" data-rmx="${esc(k)}" aria-label="احذف الإنجاز الإضافي">✕</button></div>`}).join('');
  DV.innerHTML=hd+`<div class="meter"><i style="width:${pct}%"></i></div><div class="mline"><span>${esc(head)}</span>${st.n?`<b>${st.d} من ${st.n}</b>`:''}</div>`
    +(ds<=t?habitsCard(ds):'')
    +itemsHTML(items,{ds})+(extras?`<div class="list">${extras}</div>`:'')
    +`<div class="folds">${missStrip(ds,items)}${cxStrip(ds,items)}</div>`
    +(L.note?`<button class="hint" data-daymenu="1" style="background:none;padding:0;text-align:start;white-space:pre-wrap;margin-top:14px;min-height:0">${esc(L.note)}</button>`:'')
    +(S.days[ds]?`<p class="hint">هاليوم معدّل لحاله، ومش زي أسبوعك المعتاد.</p>`:'')
    +`<button class="fab" data-add="1" aria-label="أضف">${PLUS}</button>`;
}
/* تفاصيل بند: الجزئي، وتمت، وأجّل أو ألغِ، وعدّل */
function openRow(ds,it){
  const g=it.k==='wird'?G(it.g):null,u=unitOf(g),f=full(it),qty=!!g&&g.type!=='habit'&&f>1,parts=it.k==='task'&&+it.p>1,name=it.k==='wird'?(g?g.name:'ورد'):it.title;
  if(it.k==='busy'){open(it.title,`<button class="opt" id="rbx"><b>ألغِه لهاليوم</b><small>مع المهام اللي جواه.</small></button><button class="opt" id="re"><b>عدّل</b><small>الاسم، أو انقله ليوم ثاني.</small></button>`,(s,q)=>{
    q('#rbx').onclick=()=>{close();const all=dayItems(ds),ids=[it.id,...all.filter(x=>x.in===it.id).map(x=>x.id)],L=logCopy(ds),prev=JSON.parse(JSON.stringify(logOf(ds)));L.c={...(L.c||{})};ids.forEach(x=>L.c[x]=1);put('logs',L);toast('انلغى لهاليوم بس',()=>put('logs',prev))};
    q('#re').onclick=()=>openItem({ds},it.id)});return}
  let n=nDone(ds,it);const dn=()=>n>=f;
  open(name,`${qty||parts?`<div class="stp"><button id="rm" aria-label="أنقص واحد">−</button><b id="rn">${nf(n)}</b><button id="rp" aria-label="زيد واحد">+</button></div><p class="stp-l">من ${esc(cnt(f,qty?u:'جزء'))}</p>`:''}
    <div class="acts"><button class="pri" id="rd"></button></div>
    <button class="opt" id="rc"><b>${it.once&&it.k==='task'&&!it.mv?'احذفها':'أجّل أو ألغِ'}</b><small>${it.once&&it.k==='task'&&!it.mv?'مهمة لهاليوم بس، بتنحذف.':'أجّله ليوم ثاني لتعوّضه، أو ألغِه وخلّي الموعد يتأخر.'}</small></button>
    <button class="opt" id="re"><b>عدّل</b><small>الكمية، أو انقلها ليوم ثاني، أو غيّر ترتيبها.</small></button>`,(s,q)=>{
    const lab=()=>{q('#rd').textContent=dn()?'رجّعها مش منجزة':qty||parts?'تمت كلها':'تمت';if(q('#rn'))q('#rn').textContent=nf(n)};lab();
    const step=x=>{n=Math.max(0,Math.min(f*3,Math.round((n+x)*10)/10));setDone(ds,it,n);lab()};
    if(q('#rm')){q('#rm').onclick=()=>step(-1);q('#rp').onclick=()=>step(1)}
    q('#rd').onclick=()=>{close();setDone(ds,it,dn()?0:f)};
    q('#rc').onclick=()=>{close();openCancel(ds,it)};
    q('#re').onclick=()=>openItem({ds},it.id)});
}
function openAdd(ds){
  open('أضف لـ'+(ds===T()?'اليوم':DAYS[parse(ds).getDay()]),`<form class="quick" id="aq" style="margin-top:12px"><input id="aqt" placeholder="مهمة لهاليوم بس" aria-label="مهمة لهاليوم بس" maxlength="80"><input class="qp" id="aqp" type="number" inputmode="numeric" min="0" step="1" placeholder="أجزاء" aria-label="كم جزء فيها (اختياري)"></form>
    <div class="acts"><button class="pri" id="aqs">أضف</button></div>
    <button class="opt" id="am1"><b>ورد أو مهمة أو انشغال</b><small>لأسبوعك المعتاد (بيتكرر)، أو لهاليوم بس.</small></button>
    <button class="opt" id="am2"><b>إنجاز خارج الخطة</b><small>أنجزت من هدف إشي مش مكتوب بيومك.</small></button>`,(s,q)=>{
    const go=e=>{if(e)e.preventDefault();const t=q('#aqt').value.trim();if(!t){q('#aqt').focus();return}
      const items=rawItems(ds).map(x=>({...x})),p=Math.round(num(q('#aqp').value)),o={id:uid(),k:'task',title:t.slice(0,80),once:true,in:''};if(p>1)o.p=Math.min(p,60);items.push(o);put('days',{id:ds,items},true);
      q('#aqt').value='';q('#aqp').value='';q('#aqt').focus();render();toast('انضافت «'+o.title+'»')};
    q('#aq').onsubmit=go;q('#aqs').onclick=go;
    q('#am1').onclick=()=>openItem({ds},null,{});q('#am2').onclick=()=>openExtra(ds);
    setTimeout(()=>q('#aqt').focus(),50)});
}
function openDayMenu(ds){
  const isT=ds===T(),L=logOf(ds);
  open(isT?'اليوم':DAYS[parse(ds).getDay()]+' '+fG.format(parse(ds)),`<label>ملاحظة ${isT?'اليوم':'هاليوم'}<textarea id="dnt" placeholder="اكتب أي إشي…"></textarea></label>
    <div class="acts"><button class="pri" id="dns">احفظ الملاحظة</button></div>
    ${ds<=T()?'<button class="opt" id="dm2"><b>صورة اليوم</b><small>العادات والأهداف بصورة وحدة، لصاحبك.</small></button>':''}
    <button class="opt" id="dm1"><b>إنجاز خارج الخطة</b><small>أنجزت من هدف إشي مش مكتوب بيومك.</small></button>
    ${S.days[ds]?'<button class="opt" id="dm3"><b>رجّعه زي أسبوعي المعتاد</b><small>بينشال أي تعديل عملته على هاليوم لحاله.</small></button>':''}`,(s,q)=>{
    q('#dnt').value=L.note||'';
    q('#dns').onclick=()=>{const n=logCopy(ds);n.note=q('#dnt').value;put('logs',n,true);close()};
    q('#dm1').onclick=()=>openExtra(ds);
    if(q('#dm2'))q('#dm2').onclick=()=>openShare(ds);
    if(q('#dm3'))q('#dm3').onclick=()=>{const prev=S.days[ds];close();del('days',ds);toast('رجع زي المعتاد',()=>put('days',prev))}});
}

/* ================= الأسبوع: شريط أيام وحد، وتحته اليوم المختار ================= */
function vWeek(){
  const t=T(),ws=iso(wk),we=plus(ws,6);if(!wSel||wSel<ws||wSel>we)wSel=t>=ws&&t<=we?t:ws;
  const cur=ws===iso(sunday(new Date()));
  let h=`<div class="hd"><div><h1>الأسبوع</h1><p>${esc(weekRange(wk))}</p></div><div class="nv">${cur?'':'<button class="btn" data-wk="0">هالأسبوع</button>'}<button class="ib" data-wk="-7" aria-label="الأسبوع السابق">${AR.r}</button><button class="ib" data-wk="7" aria-label="الأسبوع التالي">${AR.l}</button></div></div>`;
  h+=`<div class="strip">${[...Array(7)].map((_,i)=>{const ds=plus(ws,i),s=dayStat(ds),p=s.n?s.d/s.n*100:0;
    return `<button class="dch${ds===t?' td':''}${ds===wSel?' sel':''}" data-wsel="${ds}" aria-pressed="${ds===wSel}" aria-label="${esc(DAYS[i])}">${SD[i]}<b>${parse(ds).getDate()}</b><span class="pg"><i style="width:${p}%"></i></span></button>`}).join('')}</div>`;
  const sd=parse(wSel),items=planOf(wSel),s=dayStat(wSel);
  h+=`<div class="wday"><div class="wdh"><b>${DAYS[sd.getDay()]} ${esc(fG.format(sd))}</b><a class="btn" href="#${wSel===t?'today':'day-'+wSel}">افتح اليوم</a></div>${s.n?`<p class="hint">${s.d} من ${s.n}${S.days[wSel]?' · معدّل لحاله':''}</p>`:''}
    ${items.length?itemsHTML(items,{ds:wSel,ro:1}):'<p class="mute" style="margin:12px 2px">يوم فاضي.</p>'}</div>`;
  h+=`<a class="plan" href="#usual" style="text-decoration:none"><span>خطتي المعتادة<small>الأسبوع اللي بيتكرر، ومنه بتطلع كل الأيام</small></span></a>`;
  if(reviewDue())h+=`<button class="plan" data-review="${lastWeek()}" style="margin-top:8px"><span>راجع الأسبوع الماضي<small>قديش خلصت من خطتك، وأحسن يوم</small></span></button>`;
  const end=sunday(new Date()),start=addDays(end,-11*7);let cells='';
  for(let d=start;d<=addDays(end,6);d=addDays(d,1)){const ds=iso(d),lb=esc(longDate(d));
    if(ds>t){cells+=`<button class="fu" data-open="${ds}" aria-label="${lb}"></button>`;continue}
    const x=dayStat(ds);if(!x.n){cells+=`<button class="em${ds===t?' td':''}" data-open="${ds}" aria-label="${lb}: ما في خطة"></button>`;continue}
    const r=x.d/x.n,lv=r>=1?4:r>=.67?3:r>=.34?2:r>0?1:0;
    cells+=`<button class="${ds===t?'td':''}" style="background:${SEQ[lv]}" data-open="${ds}" title="${lb}: ${x.d} من ${x.n}" aria-label="${lb}: ${x.d} من ${x.n}"></button>`}
  h+=`<details class="fold" style="margin-top:22px"><summary><b>آخر 12 أسبوع</b><span class="mute small">كل مربع يوم</span></summary><div><div class="hmw"><div class="hml">${SD.map(n=>`<span>${n}</span>`).join('')}</div><div class="hm">${cells}</div></div><div class="lg"><span><i style="background:${SEQ[0]}"></i>ولا إشي</span><span><i style="background:${SEQ[2]}"></i>جزء</span><span><i style="background:${SEQ[4]}"></i>كامل</span></div><p class="hint">الأحدث على اليسار. اكبس على أي يوم لتفتحه.</p></div></details>`;
  V.innerHTML=h;
}
function vUsual(){
  let h=subHd('خطتي المعتادة','بتتكرر كل أسبوع. تعديل يوم لحاله ما بيأثر هون.','','week');
  h+=`<div class="strip">${SD.map((n,i)=>{const k=tplItems(i).filter(x=>x.k!=='busy').length;return `<button class="dch${i===uDay?' sel':''}" data-uday="${i}" aria-pressed="${i===uDay}" aria-label="${DAYS[i]}: ${k} بنود">${n}<b class="cnt">${k||'–'}</b></button>`}).join('')}</div>`;
  const it=tplItems(uDay);
  h+=`<div class="wday ulst"><div class="wdh"><b>${DAYS[uDay]}</b><button class="btn" data-copy="${uDay}">انسخه لأيام ثانية</button></div>${it.length?itemsHTML(it,{wd:uDay}):'<p class="mute" style="margin:12px 2px">فاضي.</p>'}
    <button class="addw" data-addw="${uDay}">${PLUS}<span>أضف ${DAYS[uDay].replace(/^ال/,'لل')}</span></button></div>`;
  const ag=goals().filter(g=>active(g,T())||g.start>T());
  if(ag.length)h+=`<p class="sec">ورد كل هدف بالأسبوع</p><div class="uw">${ag.map(g=>{const s=stat(g);return `<a href="#goal-${esc(g.id)}" style="--c:${col(g.color)}"><span>${esc(g.name)}</span><span class="mute">${s.weekly?esc(cnt(s.weekly,unitOf(g))):'ما إله ورد'}</span></a>`}).join('')}</div>`;
  V.innerHTML=h;
}

/* ================= الأهداف ================= */
function gState(g,s){const u=unitOf(g),ml=missLog(g);
  if(s.done)return['ok','<b>خلص الهدف</b>، ما شاء الله'];
  if(!s.weekly)return['wn','<b>ما إله ورد</b> · حدّد ورده'];
  const a=s.behind>=1?`<b>متأخر ${esc(cnt(s.behind,u))}</b>${ml.days.length?' · فاتك '+esc(cnt(ml.days.length,'يوم')):''}`:'<b>ماشي على وردك</b>';
  return[s.fits===false?'bd':s.behind>=1?'wn':'ok',a+(s.finish?' · بتخلص '+esc(sD(s.finish))+(s.fits===false?' <b class="bd-t">بعد الموعد</b>':''):'')]}
function vGoals(){
  const gl=goals();let h=`<div class="hd"><div><h1>الأهداف</h1>${gl.length?`<p>${esc(cnt(gl.length,'هدف'))}</p>`:''}</div><div class="nv"><button class="btn acc" data-newgoal="1">+ هدف</button></div></div>`;
  if(!gl.length){V.innerHTML=h+`<div class="empty"><h3>ما في أهداف لسا</h3><p>ابدأ بهدف كبير، مثلاً: حفظ جزء عمّ قبل رمضان.</p><button class="pri" data-newgoal="1">أضف هدف</button></div>`;return}
  const L=lagList();
  if(L.length)h+=`<button class="lag" data-catchmenu="1"><span>متأخر عن وردك ${L.length===1?'بـ«'+esc(L[0].g.name)+'»':'بـ'+esc(cnt(L.length,'هدف'))} · رتّبه</span></button>`;
  h+='<div class="gl">'+gl.map(g=>{const s=stat(g),c=col(g.color),u=unitOf(g),[k,t]=gState(g,s);
    const hw=g.type==='habit'?weekOf(g,sunday(new Date())):null,p=hw?(hw.planned?Math.min(1,hw.done/hw.planned):0):s.pct;
    const pc=hw?`${hw.done}/${hw.planned}`:g.total?Math.round(s.pct*100)+'%':nf(s.cur)+' '+esc(u);
    return `<a class="gc" href="#goal-${esc(g.id)}" style="--c:${c}"><div class="gt"><h3>${esc(g.name)}</h3><span class="pc">${pc}</span></div><div class="bar"><i style="width:${(p||0)*100}%"></i></div><p class="gst ${k}">${t}</p></a>`}).join('')+'</div>';
  V.innerHTML=h;
}
function vGoal(id){
  const g=G(id),s=stat(g),u=unitOf(g),c=col(g.color),wd=wirdDays(id),habit=g.type==='habit';
  let h=`<a href="#goals" class="back">الأهداف</a><div class="hd sub"><h1 class="gname" style="--c:${c}">${esc(g.name)}</h1><div class="nv"><button class="btn" data-editgoal="${esc(id)}">عدّل</button></div></div><div class="big3">`;
  if(habit){const w=weekOf(g,sunday(new Date()));h+=`<div><small>هالأسبوع</small><b>${w.done} من ${w.planned}</b></div><div><small>من البداية</small><b>${s.doneAll}</b><span>مرة</span></div><div><small>الموعد</small><b>${isOpen(g)?'بدون':esc(sD(g.deadline))}</b><span>${isOpen(g)?'':esc(s.dleft>0?'باقي '+dur(s.dleft):'')}</span></div>`}
  else{
    h+=`<div><small>أنجزت</small><b>${nf(s.cur)}</b><span>${g.total?'من '+nf(g.total)+' ':''}${esc(u)}</span></div>`;
    h+=`<div class="${s.behind>=1?'wn':'ok'}"><small>حسب وردك</small><b>${s.behind>=1?'متأخر '+nf(s.behind):'ماشي'}</b><span>${s.behind>=1?esc(u):s.exp?'على الخطة':'ما بلّش لسا'}</span></div>`;
    h+=s.done?`<div class="ok"><small>خلص</small><b>${esc(sD(s.finish))}</b><span>ما شاء الله</span></div>`:`<div class="${s.fits===false?'bd':''}"><small>بتخلص تقريباً</small><b>${s.finish?esc(sD(s.finish)):'–'}</b><span>${s.finish?(s.fits===false?'بعد الموعد':'على وردك'):g.total?'حدّد ورد':'بدون مجموع'}</span></div>`}
  h+=`</div><p class="dl">${esc(dlLine(g,s))}</p>`;
  if(s.behind>=1)h+=`<div class="note-row"><span>بدك تصفّر التأخير وتحسب موعدك من جديد؟ إنجازك بيضل محفوظ.</span><button class="btn" data-restart="${esc(id)}">ابدأ من اليوم</button></div>`;
  if(!habit){const ml=missLog(g);h+='<p class="sec">التأخيرات</p>';
    if(ml.days.length){const R=ml.days.slice().reverse(),row=x=>`<li><span>${esc(DAYS[parse(x.ds).getDay()])} ${esc(fG.format(parse(x.ds)))}</span><b>فاتك ${esc(cnt(x.n,u))}</b></li>`,comp=Math.max(0,Math.round((ml.tot-s.behind)*10)/10);
      h+=`<div class="card" style="padding:4px 16px"><ul class="ml">${R.slice(0,7).map(row).join('')}</ul>${R.length>7?`<details><summary class="mute small" style="cursor:pointer;min-height:44px;display:flex;align-items:center">و${esc(cnt(R.length-7,'يوم'))} أقدم</summary><ul class="ml">${R.slice(7).map(row).join('')}</ul></details>`:''}</div>
        <p class="ml-sum">فاتك بالمجموع ${esc(cnt(ml.tot,u))}${comp>0?'، عوّضت منه '+esc(cnt(comp,u)):''}${s.behind>=1?'، وضايل عليك '+esc(cnt(s.behind,u)):'، وعوّضته كله'}.</p>`}
    else h+=`<div class="calm">${s.exp?'ما فاتك ولا يوم من وردك، الله يبارك فيك.':'لسا ما بلّش وردك، فما في تأخيرات.'}</div>`}
  const w=weekOf(g,sunday(new Date()));
  let det=`<p class="small mute" style="margin:0 0 8px">وردك بأسبوعك المعتاد</p><div class="wgrid">${[0,1,2,3,4,5,6].map(i=>habit?
      `<div class="wc"><span>${SD[i]}</span><button class="tog${wd[i]>0?' on':''}" data-hw="${i}" aria-pressed="${wd[i]>0}" aria-label="${DAYS[i]}">${wd[i]>0?'✓':'–'}</button></div>`:
      `<div class="wc"><span>${SD[i]}</span><button data-wd="${i}" data-d="1" aria-label="زيد ${DAYS[i]}">+</button><b>${nf(wd[i])}</b><button data-wd="${i}" data-d="-1" aria-label="أنقص ${DAYS[i]}">−</button></div>`).join('')}</div>
    <p class="small" style="margin:12px 0 0">${s.weekly?`المجموع <b>${esc(cnt(s.weekly,habit?'مرة':u))}</b> بالأسبوع${s.needW&&!habit?` · للموعد بدك ${esc(cnt(s.needW,u))}`:''}`:'ما في ورد. زيد أي يوم.'} · هالأسبوع ${nf(w.done)} من ${nf(w.planned)}</p>`;
  if(g.type==='qty'&&Number.isInteger(+g.total)&&g.total>1&&g.total<=100){const n=Math.min(+g.total,Math.floor(s.cur+1e-9));
    det+=`<p class="small mute" style="margin:20px 0 0">مربعات الإنجاز: اكبس على عدد اللي خلصته (${n} من ${+g.total})</p><div class="sqs big" style="--c:${c}">${[...Array(+g.total)].map((_,i)=>`<button class="${i<n?'on':''}" data-gsq="${i}" aria-label="${i+1}${i<n?'، خالص':''}"></button>`).join('')}</div>`}
  det+=`<p class="small mute" style="margin:20px 0 4px">الأسابيع</p>${weeksTable(g)}`;
  h+=`<details class="fold" id="gdet"${detOpen?' open':''} style="margin-top:22px"><summary><b>تفاصيل</b><span class="mute small">الورد بالأيام${habit?'':'، المربعات'}، والأسابيع</span></summary><div>${det}</div></details>`;
  V.innerHTML=h;const dw=$('#gdet');if(dw)dw.addEventListener('toggle',()=>detOpen=dw.open);
}
let detOpen=false;

/* ================= المزيد ================= */
const IC={hab:'<path d="M5 12l4 4 10-10"/>',mon:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',img:'<rect x="3" y="5" width="18" height="15" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M21 17l-5-5-8 8"/>',moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',idea:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',rev:'<path d="M4 12a8 8 0 1 0 3-6.2M4 4v4h4"/>',set:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16v4z"/>'};
const mi=(ic,t,sm,attr)=>`<${attr.startsWith('href')?'a':'button'} ${attr}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[ic]}</svg><span>${t}${sm?`<small>${sm}</small>`:''}</span></${attr.startsWith('href')?'a':'button'}>`;
function vMore(){
  const n=ideas().length;
  V.innerHTML=`<div class="hd"><div><h1>المزيد</h1><p><span class="dot ${syncState}" style="margin-inline-end:6px"></span><span id="syncm">${esc(SYNC[syncState])}</span></p></div></div>
  <div class="menu">${mi('hab','العادات','جدول آخر 7 أيام والسلسلة','href="#habits"')}${mi('mon','الشهر','المهام الخاصة والإلغاءات','href="#month"')}${reviewDue()?mi('rev','مراجعة الأسبوع الماضي','قديش خلصت من خطتك','data-review="'+lastWeek()+'"'):''}</div>
  <div class="menu" style="margin-top:12px">${mi('img','صورة اليوم','لصاحبك على الواتساب','data-shot="'+T()+'"')}${mi('idea','صندوق الأفكار',n?cnt(n,'فكرة'):'أي فكرة بتخطر ببالك','href="#ideas"')}${mi('moon','حاسبة النوم','متى تنام لتصحى عالصلاة','href="#sleep"')}</div>
  <div class="menu" style="margin-top:12px">${hOn()?mi('edit','عدّل العادات','الصلوات والرواتب والأذكار','data-hedit="1"'):''}${mi('set','الإعدادات','المزامنة، والتثبيت عالكمبيوتر، والنسخة الاحتياطية','data-settings="1"')}</div>`;
}
function vIdeas(){const L=ideas();
  V.innerHTML=subHd('صندوق الأفكار','أي فكرة بتخطر ببالك، اكتبها وارتاح منها')+`<form class="quick" data-idea="1"><input placeholder="فكرة جديدة…" aria-label="فكرة جديدة" maxlength="300"><button type="submit" class="pri">احفظ</button></form>
    ${L.length?`<div class="idl">${L.map(x=>`<button class="idx" data-idea-open="${esc(x.id)}"><span>${esc(x.t)}</span><small>${esc(dTxt(x.at))}</small></button>`).join('')}</div>`:'<p class="hint" style="margin-top:14px">لسا ما في أفكار.</p>'}`}

/* ===== قطع من النسخة القديمة بتستعملها الشاشات ===== */
/* صندوق الأفكار: فكرة بسطر، بتنحفظ وبتتزامن، وبكبسة بتفتحها لتعدّلها أو تحذفها */
const ideas=()=>((S.cfg.ideas||{}).list||[]);
const putIdeas=list=>put('cfg',{id:'ideas',list},true);
function openIdea(id){const x=ideas().find(i=>i.id===id);if(!x)return;
  open('فكرة',`<textarea id="idt" class="note" style="min-height:140px">${esc(x.t)}</textarea><p class="hint">من ${esc(dTxt(x.at))}</p><div class="acts"><button class="pri" id="ids">احفظ</button><button id="idd" class="dng">احذفها</button></div>`,(s,q)=>{
    q('#ids').onclick=()=>{const t=q('#idt').value.trim();if(!t)return;putIdeas(ideas().map(i=>i.id===id?{...i,t:t.slice(0,2000)}:i));close();render()};
    q('#idd').onclick=()=>{const prev=ideas();putIdeas(prev.filter(i=>i.id!==id));close();render();toast('انحذفت الفكرة',()=>{putIdeas(prev);render()})};
  })}

/* ما انلغى من خطة اليوم: مخفي من القائمة، وبسطر هادي تحتها بترجّعه بكبسة */
function cxStrip(ds,items){const c=logOf(ds).c||{},cx=items.filter(it=>c[it.id]&&!(it.in&&c[it.in]));if(!cx.length)return '';
  return `<details class="cxs"><summary>${cx.length===1?'بند واحد ملغى لهاليوم':cx.length===2?'بندين ملغيين لهاليوم':cx.length<=10?cx.length+' بنود ملغاة لهاليوم':cx.length+' بند ملغى لهاليوم'}</summary><div class="cxl">${cx.map(it=>{const g=it.k==='wird'?G(it.g):null,nm=it.k==='wird'?(g?g.name:'ورد'):it.title,v=c[it.id];
    return `<button class="cxp" data-uncx="${esc(it.id)}" style="--c:${g?col(g.color):'#7d918d'}" title="رجّعها"><span class="sw"></span>${esc(nm)}${typeof v==='string'?`<small>${esc(toTxt(v))}</small>`:''}<i aria-hidden="true">↺</i></button>`}).join('')}</div></details>`}

/* اللي فات من يوم خلص: سطر مطوي، وكل بند بكبسة برجع للقائمة لتسجّل إنجازه */
function missStrip(ds,items){if(ds>=T())return '';const ms=items.filter(it=>isMiss(ds,it));if(!ms.length)return '';const n=ms.length;
  const lbl=n===1?'بند واحد فاتك هاليوم':n===2?'بندين فاتوك هاليوم':n<=10?n+' بنود فاتتك هاليوم':n+' بند فاتك هاليوم';
  return `<details class="cxs ms"><summary>${lbl}</summary><div class="cxl">${ms.map(it=>{const g=it.k==='wird'?G(it.g):null,nm=it.k==='wird'?(g?g.name:'ورد'):it.title,q=g&&g.type!=='habit',l=q?Math.round((full(it)-nDone(ds,it))*10)/10:0;
    return `<button class="cxp" data-unms="${esc(it.id)}" style="--c:${g?col(g.color):'#7d918d'}" title="رجّعها للقائمة"><span class="sw"></span>${esc(nm)}${q?`<small>نقص ${esc(cnt(l,unitOf(g)))}</small>`:''}<i aria-hidden="true">↺</i></button>`}).join('')}</div>${ms.some(it=>it.k==='wird')?'<p class="hint" style="margin:6px 2px 0">ورد الأهداف اللي فاتك انحسب عليك تأخير.</p>':''}</details>`}
/* the goals that are behind today and can be caught up (or need a fresh start) */
const lagList=()=>goals().filter(g=>active(g,T())).map(g=>({g,c:catchUp(g)})).filter(x=>x.c);
const lastWeek=()=>iso(addDays(sunday(new Date()),-7));
const reviewDue=()=>{const lw=lastWeek();return !(cfg().reviewed||{})[lw]&&goals().some(g=>g.start<=plus(lw,6)&&g.deadline>=lw)};

function openCatch(){
  const L=lagList();if(!L.length)return;
  const sm=L.filter(x=>!x.c.big).map(x=>x.g.id),bg=L.filter(x=>x.c.big).map(x=>x.g.id);
  open('متأخر عن وردك',`<div class="pv">${L.map(x=>`<div style="--c:${col(x.g.color)}"><b>${esc(x.g.name)}</b><small>${esc(cnt(x.c.extra,unitOf(x.g)))}${x.c.big?' · أكبر من إنه ينلحق هالأسبوع':' · بينلحق هالأسبوع'}</small></div>`).join('')}</div>
    ${sm.length?'<p class="hint">«وزّعه» بيزيد الناقص على أيام ورده الباقية بهالأسبوع.</p>':''}${bg.length?'<p class="hint">«ابدأ من اليوم» بيصفّر التأخير وبيحسب موعدك من جديد، وإنجازك بيضل محفوظ.</p>':''}
    <div class="acts">${sm.length?'<button class="pri" id="kc">وزّعه على باقي الأسبوع</button>':''}${bg.length?`<button${sm.length?'':' class="pri"'} id="kr">ابدأ من اليوم</button>`:''}<button id="kh">مش هلأ</button></div>`,(s,q)=>{
    if(q('#kc'))q('#kc').onclick=()=>{close();doCatch(sm)};
    if(q('#kr'))q('#kr').onclick=()=>{close();doRestart(bg)};
    q('#kh').onclick=()=>{close();doHide(L.map(x=>x.g.id))};
  });
}
function doCatch(ids){const prev=JSON.parse(JSON.stringify(S.days));let tot=0;
  ids.forEach(id=>{const g=G(id),c=g&&catchUp(g);if(!c||c.big)return;tot++;
    c.adds.forEach(({ds,a})=>{const items=rawItems(ds).map(x=>({...x})),w=items.find(x=>x.k==='wird'&&x.g===g.id);
      if(w){w.a=Math.round(((+w.a||0)+a)*10)/10;w.cu=Math.round(((+w.cu||0)+a)*10)/10}else items.push({id:uid(),k:'wird',g:g.id,a,cu:a,in:''});
      put('days',{id:ds,items},true)})});
  const prevCfg=JSON.parse(JSON.stringify(cfg())),h={...(cfg().hide||{})},ws=iso(sunday(new Date()));ids.forEach(id=>h[ws+id]=1);putCfg({hide:h});
  if(tot)toast('توزّع التأخير على باقي الأسبوع',()=>{for(const k of Object.keys(S.days))if(!prev[k])del('days',k,true);for(const k in prev)put('days',prev[k],true);put('cfg',prevCfg,true);render()})}
function doRestart(ids){const prev=ids.map(id=>({...G(id)})).filter(g=>g.id);prev.forEach(g=>put('goals2',{...g,restart:T()},true));render();
  toast('صفّرت التأخير، والحساب بلّش من اليوم',()=>{prev.forEach(g=>put('goals2',g,true));render()})}
function doHide(ids){const h={...(cfg().hide||{})},ws=iso(sunday(new Date()));ids.forEach(id=>h[ws+id]=1);putCfg({hide:h});toast('انخفى لهالأسبوع')}


function weekRange(ws){const b=addDays(ws,6);return `${fG.format(ws)} – ${fG.format(b)}`+(fH?` · ${fH.format(ws)} – ${fH.format(b)}`:'')}

const dlLine=(g,s)=>isOpen(g)?'بدون موعد':'الموعد '+(g.dlLabel||dTxt(g.deadline))+(s.done?'':s.dleft>0?' · باقي '+dur(s.dleft):s.dleft===0?' · اليوم':' · فات من '+dur(-s.dleft));

function weeksTable(g){
  const t=T(),s=stat(g),end=[s.dl,s.finish,plus(t,21)].filter(Boolean).sort().pop(),cw=iso(sunday(new Date()));
  const near=[],all=[];let i=1;
  for(let ws=sunday(parse(g.start));iso(ws)<=end&&i<=104;ws=addDays(ws,7),i++){const a=iso(ws),b=plus(a,6),w=weekOf(g,ws),fut=a>t,cur=a<=t&&b>=t,off=diff(cw,a)/7;
    const st=fut?'':cur?(w.left?`<span class="mute">ضايل ${nf(w.left)}</span>`:'<span class="ok-t">تمت</span>'):w.done>=w.planned?'<span class="ok-t">تمت</span>':`<span class="bd-t">نقص ${nf(w.planned-w.done)}</span>`;
    const row=`<tr${cur?' class="cur"':''}><td>${esc(fG.format(ws))}</td><td class="n">${fut?nf(w.planned):nf(w.done)+' من '+nf(w.planned)}</td><td>${st}</td></tr>`;
    all.push(row);if(off>=-2&&off<=4)near.push(row)}
  const head=`<thead><tr><th>الأسبوع</th><th>${esc(unitOf(g)||'الكمية')}</th><th>الحالة</th></tr></thead>`;
  return `<table class="wt">${head}<tbody>${near.join('')}</tbody></table>${all.length>near.length?`<details style="margin-top:8px"><summary class="mute small" style="cursor:pointer;min-height:40px;display:flex;align-items:center">كل الأسابيع (${all.length})</summary><table class="wt">${head}<tbody>${all.join('')}</tbody></table></details>`:''}`;
}
