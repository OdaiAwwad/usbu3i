/* أسبوعي · النوافذ: إضافة وتعديل، أهداف، إلغاء وتأجيل، مراجعة، إعدادات */
/* ================= sheets ================= */
function open(title,body,mount){
  sheet.innerHTML=`<div class="panel" role="dialog" aria-modal="true"><div class="sh"><h2></h2><button class="ib x" aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${body}</div>`;
  sheet.querySelector('h2').textContent=title;sheet.hidden=false;$('#toast').hidden=true;sheet.querySelector('.x').onclick=close;if(mount)mount(sheet,k=>sheet.querySelector(k));
}
function close(){sheet.hidden=true;sheet.innerHTML='';render()}
sheet.addEventListener('click',e=>{if(e.target===sheet)close()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden)close()});
function toast(msg,undo,cel){const t=$('#toast');t.className='toast'+(cel?' cel':'');t.innerHTML='<span></span>'+(undo?'<button>تراجع</button>':'');t.firstChild.textContent=msg;t.hidden=false;
  if(undo)t.querySelector('button').onclick=()=>{undo();t.hidden=true};clearTimeout(toast.h);toast.h=setTimeout(()=>t.hidden=true,cel?3500:5000)}
function celebrate(msg){toast(msg,null,true);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const b=document.createElement('div');b.className='burst';
  b.innerHTML=[...Array(14)].map((_,i)=>{const a=i/14*Math.PI*2,r=60+Math.random()*50;return `<i style="background:${GC[i%16]};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r-30}px"></i>`}).join('');
  document.body.appendChild(b);setTimeout(()=>b.remove(),1000)}
function seg(el,val,cb){el.onclick=e=>{const b=e.target.closest('button');if(!b)return;el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));cb(b.dataset.v)};el.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===val))}
const togVals=el=>[...el.querySelectorAll('.tog.on')].map(b=>b.dataset.v);
const swatches=sel=>GC.map(c=>`<button type="button" class="swb${c===sel?' on':''}" data-c="${c}" style="background:${c}" aria-label="${CN[c]||'لون'}" title="${CN[c]||''}"></button>`).join('');

/* ----- new goal: what, until when, how much a day ----- */
function deadlineFields(){return `<div class="seg" id="gdm"><button data-v="hijri">شهر هجري</button><button data-v="greg">شهر ميلادي</button><button data-v="date">تاريخ</button><button data-v="none">بدون موعد</button></div>
  <select id="ghm" style="margin-top:8px" aria-label="الشهر الهجري">${HM.map((n,i)=>`<option value="${i+1}">بداية ${n}</option>`).join('')}</select>
  <select id="ggm" style="margin-top:8px" aria-label="الشهر الميلادي">${GM.map((n,i)=>`<option value="${i+1}">بداية شهر ${i+1}</option>`).join('')}</select>
  <input id="gdd" type="date" style="margin-top:8px" aria-label="التاريخ"><div class="hint" id="gdl" style="color:var(--lamp)"></div>`}
function deadlineCtl(q,init){let dm=init.dm,touched=false;
  const upd=()=>{q('#ghm').hidden=dm!=='hijri';q('#ggm').hidden=dm!=='greg';q('#gdd').hidden=dm!=='date';const D=get();q('#gdl').textContent=D&&!D.open?longDate(parse(D.ds)):''};
  const get=()=>{if(dm==='none')return{ds:OPEN,lb:'',open:true};if(dm==='hijri'){const d=nextHijri(+q('#ghm').value);return d&&{ds:iso(d),lb:'بداية '+HM[+q('#ghm').value-1]}}
    if(dm==='greg')return{ds:iso(nextGreg(+q('#ggm').value)),lb:'بداية شهر '+q('#ggm').value};return isoOk(q('#gdd').value)&&q('#gdd').value>T()?{ds:q('#gdd').value,lb:''}:null};
  q('#ghm').value=String(init.hm||9);if(init.date)q('#gdd').value=init.date;
  seg(q('#gdm'),dm,v=>{dm=v;touched=true;upd();init.onChange&&init.onChange()});['#ghm','#ggm','#gdd'].forEach(k=>q(k).addEventListener('input',()=>{touched=true;upd();init.onChange&&init.onChange()}));upd();
  get.touched=()=>touched;
  return get;
}
function openNewGoal(){
  const used=goals().map(g=>g.color),color=GC.find(c=>!used.includes(c))||GC[goals().length%16];
  let type='qty',days=[1,1,1,1,1,0,1],manualA=false;
  open('هدف جديد',`
    <h4><i>1</i>شو الهدف؟</h4>
    <div class="seg" id="gt" style="margin-top:8px"><button data-v="qty">كمية بتنعد</button><button data-v="habit">عادة متكررة</button></div>
    <label>اسم الهدف<input id="gn" placeholder="مثلاً: حفظ سورة البقرة"></label>
    <div id="qf"><div class="row"><label><span id="gtl">المجموع</span><input id="gtot" type="number" inputmode="decimal" min="0" step="any"></label><label>الوحدة<input id="gu" list="units" placeholder="صفحة، درس، آية…"></label></div>
    <datalist id="units">${Object.keys(UN).filter(k=>!['مرة','مهمة','يوم','أسبوع'].includes(k)).map(k=>`<option value="${k}">`).join('')}</datalist>
    <label>أنجزت منه قبل اليوم (اختياري)<input id="gb" type="number" inputmode="decimal" min="0" step="any" placeholder="0"></label></div>
    <h4><i>2</i>لإمتى؟</h4><div style="margin-top:8px">${deadlineFields()}</div>
    <h4><i>3</i>وردك</h4>
    <label>بأي أيام؟</label><div class="togs" id="gdays">${SD.map((n,i)=>`<button type="button" class="tog${days[i]?' on':''}" data-v="${i}">${n}</button>`).join('')}</div>
    <div class="row" id="gaw"><label>قديش بكل يوم؟<input id="ga" type="number" inputmode="decimal" min="0" step="any"></label><span class="unit" id="gau"></span></div>
    <div class="calc" id="gcalc"></div>
    <div class="acts"><button class="pri" id="gsave">اتفقنا، احفظ</button></div>`,(s,q)=>{
    const dl=deadlineCtl(q,{dm:'hijri',onChange:()=>calc()});
    const nDays=()=>togVals(q('#gdays')).length;
    const calc=()=>{
      q('#qf').hidden=type!=='qty';q('#gaw').hidden=type!=='qty';
      const D=dl(),u=q('#gu').value.trim(),tot=num(q('#gtot').value),base=num(q('#gb').value),rem=Math.max(0,tot-base),nd=nDays(),box=q('#gcalc');
      q('#gtl').textContent=D&&D.open?'المجموع (اختياري، عشان أحسب متى بتخلص)':'المجموع';q('#gau').textContent=unitLbl(u);
      if(!D){box.innerHTML='<p>اختار موعد بالمستقبل، أو «بدون موعد».</p>';return}
      if(!nd){box.innerHTML='<p>اختار يوم واحد على الأقل لوردك.</p>';return}
      if(type==='habit'){box.innerHTML=`<div class="hero">${esc(cnt(nd,'مرة'))} <small>بالأسبوع</small></div><p>${D.open?'بدون موعد نهاية.':'لحد '+esc(dTxt(D.ds))+'.'}</p>`;return}
      const days2=D.open?null:diff(T(),D.ds);
      if(!D.open&&!tot){box.innerHTML='<p>اكتب <b>المجموع</b> (قديش الهدف كامل) لأحسبلك وردك.</p>';return}
      if(!manualA){const need=rem&&days2?Math.ceil(rem/(days2/7*nd)):'';q('#ga').value=need||q('#ga').value}
      const a=num(q('#ga').value);
      if(!a){box.innerHTML='<p>اكتب <b>قديش بكل يوم</b>، رقم أكبر من صفر.</p>';return}
      const days3=togVals(q('#gdays')).map(Number),per=[0,1,2,3,4,5,6].map(w=>days3.includes(w)?a:0),wk=a*nd,fin=rem?walkFinish(rem,d=>per[parse(d).getDay()],per):null;
      let p=`${esc(cnt(wk,u))} بالأسبوع`;
      if(fin&&!D.open){const dd=diff(fin,D.ds);p+=dd>=0?` · <b class="ok-t">بتخلص قبل الموعد بـ${esc(dur(dd))}</b>`:` · <b class="wn-t">بتتأخر ${esc(dur(-dd))} عن الموعد</b>، بدك تقريباً ${esc(cnt(Math.ceil(rem/(days2/7*nd)),u))} باليوم`}
      box.innerHTML=fin?`<div class="hero">${esc(dTxt(fin))} <small>موعدك التقريبي</small></div><p>${p}</p>`:`<div class="hero">${esc(cnt(wk,u))} <small>بالأسبوع</small></div><p>اكتب المجموع لأحسبلك متى بتخلص.</p>`;
    };
    seg(q('#gt'),type,v=>{type=v;calc()});
    q('#gdays').onclick=e=>{const b=e.target.closest('.tog');if(b){b.classList.toggle('on');calc()}};
    ['#gtot','#gb','#gu'].forEach(k=>q(k).addEventListener('input',calc));q('#ga').addEventListener('input',()=>{manualA=true;calc()});calc();
    q('#gsave').onclick=()=>{const D=dl(),name=q('#gn').value.trim(),nd=togVals(q('#gdays')).map(Number);
      if(!name){q('#gn').focus();return}if(!D){q('#gdl').textContent='اختار موعد بالمستقبل.';return}if(!nd.length)return;
      const g={id:uid(),type,name:name.slice(0,60),unit:type==='qty'?q('#gu').value.trim().slice(0,24):'',total:type==='qty'?num(q('#gtot').value):0,base:type==='qty'?num(q('#gb').value):0,start:T(),deadline:D.ds,open:!!D.open,dlLabel:D.lb,color,ord:Date.now()};
      if(type==='qty'&&!D.open&&!g.total){q('#gtot').focus();return}
      const a=type==='habit'?1:num(q('#ga').value);if(!a){q('#ga').focus();return}
      put('goals2',g,true);setWird(g.id,[0,1,2,3,4,5,6].map(w=>nd.includes(w)?a:0));
      sheet.hidden=true;sheet.innerHTML='';location.hash='goal-'+g.id;render();toast('انحفظ الهدف، وورده صار بأسبوعك المعتاد')};
  });
}
function openEditGoal(id){
  const g=G(id),open_=isOpen(g),hijriLb=/^بداية /.test(g.dlLabel||'')&&HM.includes(g.dlLabel.slice(6));
  let cc=col(g.color);
  open('تعديل الهدف',`<label>الاسم<input id="gn"></label>
    ${g.type==='qty'?`<div class="row"><label>المجموع<input id="gtot" type="number" inputmode="decimal" min="0" step="any"></label><label>الوحدة<input id="gu"></label></div><label>أنجزت قبل البداية<input id="gb" type="number" inputmode="decimal" min="0" step="any"></label>`:''}
    <label>الموعد</label>${deadlineFields()}
    <label>اللون</label><div class="sws" id="gcl">${swatches(cc)}</div>
    <div class="acts"><button class="pri" id="gsave">احفظ</button><button class="dng" id="gdel">احذف الهدف</button></div>`,(s,q)=>{
    q('#gn').value=g.name;if(q('#gtot')){q('#gtot').value=g.total||'';q('#gu').value=g.unit||'';q('#gb').value=g.base||''}
    const dl=deadlineCtl(q,{dm:open_?'none':hijriLb?'hijri':'date',hm:hijriLb?HM.indexOf(g.dlLabel.slice(6))+1:9,date:open_?'':g.deadline});
    q('#gcl').onclick=e=>{const b=e.target.closest('.swb');if(b){cc=b.dataset.c;s.querySelectorAll('.swb').forEach(x=>x.classList.toggle('on',x===b))}};
    q('#gsave').onclick=()=>{const D=dl();const o={...g,name:q('#gn').value.trim()||g.name,color:cc};
      if(D&&dl.touched()){o.deadline=D.ds;o.open=!!D.open;o.dlLabel=D.lb||(D.ds===g.deadline?g.dlLabel||'':'')}
      if(q('#gtot')){o.total=num(q('#gtot').value);o.unit=q('#gu').value.trim().slice(0,24);o.base=num(q('#gb').value)}
      put('goals2',o);close()};
    let armed=false;q('#gdel').onclick=()=>{if(!armed){armed=true;q('#gdel').textContent='متأكد؟ رح ينحذف «'+g.name+'» وورده';return}const prev={...g},tp={};for(let w=0;w<7;w++)tp[w]=S.tpl['d'+w]?JSON.parse(JSON.stringify(S.tpl['d'+w])):null;
      setWird(id,[0,0,0,0,0,0,0]);del('goals2',id,true);sheet.hidden=true;sheet.innerHTML='';location.hash='goals';render();
      toast('انحذف الهدف',()=>{put('goals2',prev,true);for(const w in tp)if(tp[w])put('tpl',tp[w],true);render()})};
  });
}

/* ----- add / edit an item (wird, task, busy) ----- */
function ctxItems(ctx){return (ctx.ds?rawItems(ctx.ds):tplItems(ctx.wd)).map(x=>({...x}))}
function saveItems(ctx,items){if(ctx.ds)put('days',{id:ctx.ds,items});else saveTpl(ctx.wd,items)}
function openItem(ctx,id,pre){
  const items=ctxItems(ctx),ex=id&&items.find(x=>x.id===id),ds=ctx.ds,wd0=ds?parse(ds).getDay():ctx.wd;
  const it=ex?{...ex}:{id:uid(),k:goals().length?'wird':'task',in:(pre&&pre.in)||'',g:'',a:0,title:''};
  const gl=goals().filter(g=>active(g,T())||g.start>T()||g.id===it.g),busy=items.filter(x=>x.k==='busy'&&x.id!==it.id),n=ds&&ex?nDone(ds,ex):0;
  const typical=gid=>{const w=wirdDays(gid).filter(x=>x>0);return w.length?w[0]:1};
  open(ex?'تعديل':'إضافة',`
    <div class="seg" id="ik" style="margin-top:10px"><button data-v="wird">ورد هدف</button><button data-v="task">مهمة</button><button data-v="busy">انشغال</button></div>
    <div id="fw"><label>الهدف<select id="ig">${gl.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select></label>
      <div class="row" id="fa"><label>الكمية<input id="ia" type="number" inputmode="decimal" min="0" step="any"></label><span class="unit" id="iu"></span></div>
      ${gl.length?'':'<p class="hint">ما في أهداف لسا. أضفها من صفحة الأهداف.</p>'}</div>
    <div id="ft"><label><span id="itl">المهمة</span><input id="it"></label><div id="fpp"><label>كم جزء فيها؟ (اختياري)<input id="ip" type="number" inputmode="numeric" min="0" max="60" step="1" placeholder="مثلاً 6 شباتر، بيطلعلك 6 مربعات"></label></div></div>
    ${ds&&ex&&ex.k==='wird'?'<div id="fdn"><label>أنجزت اليوم<input id="idn" type="number" inputmode="decimal" min="0" step="any" placeholder="0"></label></div>':''}
    <div id="fin"${busy.length?'':' hidden'}><label>خلال<select id="iin"><option value="">— لا —</option>${busy.map(b=>`<option value="${esc(b.id)}">${esc(b.title)}</option>`).join('')}</select></label></div>
    ${ex?'':`<label>وين؟</label>${ds?'<div class="seg" id="iwh" style="margin-top:6px"><button data-v="tpl">بأسبوعي المعتاد</button><button data-v="day">هاليوم بس</button></div>':''}<div id="iwd"><div class="togs" id="idays">${SD.map((nm,i)=>`<button type="button" class="tog${i===wd0?' on':''}" data-v="${i}">${nm}</button>`).join('')}</div><p class="hint">بتتكرر كل أسبوع بالأيام اللي بتختارها.</p></div>`}
    ${ex?`<label>الترتيب</label><div class="togs"><button type="button" class="tog" id="iup">طلّعها لفوق</button><button type="button" class="tog" id="idown">نزّلها لتحت</button></div>`:''}
    ${ds&&ex?`<label>انقل ليوم ثاني بهالأسبوع</label><div class="togs" id="imv">${[...Array(7)].map((_,i)=>{const x=iso(addDays(sunday(parse(ds)),i));return x===ds?'':`<button type="button" class="tog" data-v="${x}">${SD[i]}</button>`}).join('')}</div><p class="hint">التعديل هون لهاليوم بس، وأسبوعك المعتاد ما بيتغير.</p>`:''}
    <div class="acts"><button class="pri" id="isave">احفظ</button>${ex?'<button class="dng" id="idel">احذف</button>':''}</div>`,(s,q)=>{
    let kind=it.k,mv='',where='tpl';
    q('#ig').value=it.g&&G(it.g)?it.g:(gl[0]||{}).id||'';q('#ia').value=it.a||(gl[0]&&!ex?typical(q('#ig').value):'');q('#it').value=it.title||'';q('#ip').value=+it.p>1?it.p:'';q('#iin').value=it.in||'';
    if(q('#idn'))q('#idn').value=n||'';
    if(q('#iwh'))seg(q('#iwh'),where,v=>{where=v;q('#iwd').hidden=v!=='tpl'});
    if(q('#idays'))q('#idays').onclick=e=>{const b=e.target.closest('.tog');if(b)b.classList.toggle('on')};
    if(q('#imv'))q('#imv').onclick=e=>{const b=e.target.closest('.tog');if(!b)return;const on=!b.classList.contains('on');q('#imv').querySelectorAll('.tog').forEach(x=>x.classList.remove('on'));if(on){b.classList.add('on');mv=b.dataset.v}else mv=''};
    const upd=()=>{const g=G(q('#ig').value);q('#fw').hidden=kind!=='wird';q('#ft').hidden=kind==='wird';q('#fin').hidden=kind==='busy'||!busy.length;
      q('#fpp').hidden=kind!=='task';q('#fa').hidden=!!(g&&g.type==='habit');q('#iu').textContent=unitLbl(unitOf(g));q('#itl').textContent=kind==='busy'?'شو الانشغال؟':'المهمة';q('#it').placeholder=kind==='busy'?'مثلاً: الجامعة':'مثلاً: تسليم تقرير';
      if(q('#fdn'))q('#fdn').hidden=kind!=='wird'||!!(g&&g.type==='habit')};
    seg(q('#ik'),kind,v=>{kind=v;upd()});q('#ig').onchange=()=>{if(!ex)q('#ia').value=typical(q('#ig').value);upd()};upd();
    q('#isave').onclick=()=>{
      const o={id:it.id,k:kind};if(it.once)o.once=true;
      if(kind==='wird'){o.g=q('#ig').value;const g=G(o.g);if(!g)return;o.a=g.type==='habit'?1:num(q('#ia').value);if(!o.a){q('#ia').focus();return}}
      else o.title=q('#it').value.trim()||(kind==='busy'?'انشغال':'مهمة');
      if(kind==='task'){const p=Math.round(num(q('#ip').value));if(p>1)o.p=Math.min(p,60)}
      if(kind!=='busy')o.in=q('#iin').value||'';
      if(!ex&&where==='tpl'){const wds=togVals(q('#idays')).map(Number);if(!wds.length)return;
        const par=o.in&&items.find(x=>x.id===o.in),prev={tpl:{},days:{}};
        const addTo=list=>{const x={...o,id:uid()};if(par){const b=list.find(y=>y.k==='busy'&&y.title===par.title);x.in=b?b.id:''}list.push(x);return list};
        wds.forEach(w=>{prev.tpl['d'+w]=S.tpl['d'+w]?JSON.parse(JSON.stringify(S.tpl['d'+w])):null;saveTpl(w,addTo(tplItems(w).map(x=>({...x}))),true)});
        const ws=iso(sunday(ds?parse(ds):new Date())),from=ds&&ds<T()?ds:T();
        for(let i=0;i<7;i++){const x=plus(ws,i);if((x<from&&x!==ds)||!S.days[x]||!wds.includes(i))continue;prev.days[x]=JSON.parse(JSON.stringify(S.days[x]));put('days',{id:x,items:addTo(S.days[x].items.map(y=>({...y})))},true)}
        close();toast('انضافت لأسبوعك المعتاد: '+wds.map(w=>SD[w]).join('، '),()=>{for(const k in prev.tpl){if(prev.tpl[k])put('tpl',prev.tpl[k],true);else del('tpl',k,true)}for(const k in prev.days)put('days',prev.days[k],true);render()});return}
      if(!ex&&ds)o.once=true;
      let list=items.filter(x=>x.id!==it.id);
      if(mv&&ds){const tl=rawItems(mv).map(x=>({...x}));tl.push({...o,in:''});put('days',{id:mv,items:tl},true);
        if(kind==='busy')list=list.map(x=>x.in===it.id?{...x,in:''}:x);saveItems(ctx,list);close();toast('انتقلت ليوم '+DAYS[parse(mv).getDay()]);return}
      if(ex)list=items.map(x=>x.id===it.id?o:x);else list.push(o);
      if(ex&&ex.k==='busy'&&kind!=='busy')list=list.map(x=>x.in===it.id?{...x,in:''}:x);
      const same=ex&&JSON.stringify(norm(ex))===JSON.stringify(norm(o));if(!same)saveItems(ctx,list);
      if(ds&&ex&&q('#idn')&&!q('#fdn').hidden){const v=num(q('#idn').value),L=logCopy(ds);if(v)L.v[o.id]={n:v,g:o.g||''};else delete L.v[o.id];put('logs',L,true)}
      close()};
    const mvIt=dir=>{const list=items.map(x=>({...x})),i=list.findIndex(x=>x.id===it.id),sib=j=>(list[j].in||'')===(list[i].in||'');
      let j=i+dir;while(j>=0&&j<list.length&&!sib(j))j+=dir;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];saveItems(ctx,list);close()};
    if(ex){q('#iup').onclick=()=>mvIt(-1);q('#idown').onclick=()=>mvIt(1);
      q('#idel').onclick=()=>{const prev=items.map(x=>({...x}));saveItems(ctx,items.filter(x=>x.id!==it.id).map(x=>x.in===it.id?{...x,in:''}:x));close();toast('انحذف',()=>saveItems(ctx,prev))}}
  });
}
const norm=x=>({once:!!x.once,k:x.k,in:x.k==='busy'?'':x.in||'',g:x.k==='wird'?x.g:'',a:x.k==='wird'?+x.a||0:0,title:x.k==='wird'?'':x.title||'',p:x.k==='task'?+x.p||0:0});
function openExtra(ds){
  const gl=goals().filter(g=>active(g,ds));if(!gl.length){toast('ما في أهداف شغالة بهاليوم');return}
  open('إنجاز خارج الخطة',`<label>الهدف<select id="xg">${gl.map(g=>`<option value="${esc(g.id)}">${esc(g.name)}</option>`).join('')}</select></label><div class="row"><label>قديش أنجزت؟<input id="xa" type="number" inputmode="decimal" min="0" step="any" value="1"></label><span class="unit" id="xu"></span></div><div class="acts"><button class="pri" id="xsave">سجّل</button></div>`,(s,q)=>{
    const u=()=>q('#xu').textContent=unitLbl(unitOf(G(q('#xg').value)));u();q('#xg').onchange=u;
    q('#xsave').onclick=()=>{const n=num(q('#xa').value);if(!n)return;const L=logCopy(ds);L.v['x'+uid()]={n,g:q('#xg').value,x:1};put('logs',L,true);close()};
  });
}
function openCopy(w){
  open('انسخ '+DAYS[w],`<p class="hint">بيستبدل ترتيب الأيام اللي بتختارها بنسخة من ${DAYS[w]}.</p><div class="togs" id="cpd">${SD.map((n,i)=>i===w?'':`<button type="button" class="tog" data-v="${i}">${n}</button>`).join('')}</div><div class="acts"><button class="pri" id="cpgo">انسخ</button></div>`,(s,q)=>{
    q('#cpd').onclick=e=>{const b=e.target.closest('.tog');if(b)b.classList.toggle('on')};
    q('#cpgo').onclick=()=>{const ts=togVals(q('#cpd')).map(Number);if(!ts.length)return;const src=tplItems(w),prev=ts.map(x=>S.tpl['d'+x]?JSON.parse(JSON.stringify(S.tpl['d'+x])):{id:'d'+x,items:[]});
      ts.forEach(x=>{const map={};const cp=src.map(y=>{const n={...y,id:uid()};map[y.id]=n.id;return n}).map(y=>y.in?{...y,in:map[y.in]||''}:y);saveTpl(x,cp,true)});
      close();toast('انتسخ إلى '+ts.map(x=>SD[x]).join('، '),()=>{prev.forEach(x=>put('tpl',x,true));render()})};
  });
}

/* ----- cancel or postpone one item for one day ----- */
function dayName(ds){const t=T(),d=parse(ds),dd=Math.round((d-parse(t))/864e5);
  if(dd===0)return 'اليوم';if(dd===1)return 'بكرا';
  const same=iso(sunday(d))===iso(sunday(parse(t)));return DAYS[d.getDay()]+(same||dd<0?'':' الجاي')}
function toTxt(ds){const n=dayName(ds);return n==='بكرا'?'تأجلت لبكرا':'تأجلت ليوم '+n}
function openCancel(ds,it){
  if(it.k==='task'&&it.once){const prev=S.days[ds]?JSON.parse(JSON.stringify(S.days[ds])):null;put('days',{id:ds,items:rawItems(ds).filter(x=>x.id!==it.id)});
    toast('انحذفت «'+it.title+'»',()=>{if(prev)put('days',prev,true);render()});return}
  const g=it.k==='wird'?G(it.g):null,qty=g&&g.type!=='habit',u=unitOf(g),left=qty?Math.max(0,full(it)-nDone(ds,it)):1;
  const nm=it.k==='wird'?(g?g.name:'ورد'):it.title,ws=sunday(parse(ds)),t=T();
  const chip=x=>`<button type="button" class="tog" data-to="${x}">${esc(DAYS[parse(x).getDay()])}</button>`;
  const thisW=[...Array(7)].map((_,i)=>iso(addDays(ws,i))).filter(x=>x>ds&&x>=t),nextW=[...Array(7)].map((_,i)=>iso(addDays(ws,7+i)));
  open('شو بدك بـ«'+nm+'» '+(ds===t?'اليوم':'هاليوم')+'؟',`
    <button class="opt" id="cxdrop"><b>${it.k==='wird'?'ألغِه وخلّي الخطة تتأخر':'ألغِها وخلص'}</b><small>${it.k==='wird'?(qty?'ما رح تعوّض '+esc(cnt(left,u))+'، فموعد إنهاء الهدف بيتأخر شوي وما بينحسب عليك تأخير.':'ما بتنحسب عليك هالمرة.'):'بتنشال من هاليوم بس.'}</small></button>
    <div class="opt" style="cursor:default"><b>${it.k==='wird'?'أجّله لأعوّضه':'انقلها ليوم ثاني'}</b><small>${qty?'بتنزاد '+esc(cnt(left,u))+' على اليوم اللي بتختاره، والموعد بيضل زي ما هو.':'بتنتقل لليوم اللي بتختاره.'}</small>
      ${thisW.length?`<div class="mute small" style="margin-top:10px">هالأسبوع</div><div class="togs" id="tw">${thisW.map(chip).join('')}</div>`:''}
      <div class="mute small" style="margin-top:10px">الأسبوع الجاي</div><div class="togs" id="nw">${nextW.map(chip).join('')}</div></div>`,(s,q)=>{
    q('#cxdrop').onclick=()=>{close();doCancel(ds,it,1)};
    s.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{close();doCancel(ds,it,b.dataset.to,left)});
  });
}
function doCancel(ds,it,to,amt){
  const L=logCopy(ds),prevL=JSON.parse(JSON.stringify(logOf(ds)));L.c={...(L.c||{}),[it.id]:to};
  let prevD;
  if(typeof to==='string'){prevD=S.days[to]?JSON.parse(JSON.stringify(S.days[to])):null;
    const items=rawItems(to).map(x=>({...x})),g=it.k==='wird'?G(it.g):null;
    if(it.k==='wird'){const w=items.find(x=>x.k==='wird'&&x.g===it.g);const a=g&&g.type!=='habit'?amt:1;
      if(w&&g&&g.type!=='habit'){w.a=Math.round(((+w.a||0)+a)*10)/10;w.mv=Math.round(((+w.mv||0)+a)*10)/10}
      else if(!w)items.push({id:uid(),k:'wird',g:it.g,a,mv:a,once:true,in:''})}
    else items.push({id:uid(),k:'task',title:it.title,once:true,mv:1,in:''});
    put('days',{id:to,items},true)}
  put('logs',L);
  toast(typeof to==='string'?toTxt(to):'انلغت لهاليوم بس',()=>{put('logs',prevL,true);if(typeof to==='string'){if(prevD)put('days',prevD,true);else del('days',to,true)}render()});
}
function unmove(ds,it,to){
  const items=rawItems(to).map(x=>({...x}));let out=items;
  if(it.k==='wird'){const g=G(it.g),w=items.find(x=>x.k==='wird'&&x.g===it.g&&x.mv);
    if(w){const a=g&&g.type!=='habit'?Math.max(0,full(it)-nDone(ds,it)):1;
      if(w.once&&(+w.mv||0)<=a)out=items.filter(x=>x!==w);else{w.a=Math.max(0,Math.round(((+w.a||0)-a)*10)/10);w.mv=Math.max(0,Math.round(((+w.mv||0)-a)*10)/10);if(!w.mv)delete w.mv}}}
  else{const i=items.findIndex(x=>x.k==='task'&&x.mv&&x.title===it.title);if(i>=0)out=items.filter((_,j)=>j!==i)}
  put('days',{id:to,items:out},true);
}

/* ----- weekly review ----- */
function openReview(lw){
  const ws=parse(lw),gl=goals().filter(g=>g.start<=plus(lw,6)&&g.deadline>=lw);
  const ds=[...Array(7)].map((_,i)=>{const s=dayStat(plus(lw,i));return{day:addDays(ws,i),n:s.n,d:s.d}}),tot=ds.reduce((a,b)=>({n:a.n+b.n,d:a.d+b.d}),{n:0,d:0});
  const best=ds.filter(x=>x.n).sort((a,b)=>b.d/b.n-a.d/a.n)[0];
  open('مراجعة الأسبوع الماضي',`<p class="hint">${esc(weekRange(ws))}</p>
    <div class="calc"><div class="hero">${tot.n?Math.round(tot.d/tot.n*100):0}% <small>من الخطة، ${tot.d} من ${esc(cnt(tot.n,'مهمة'))}</small></div>${best?`<p>أحسن يوم: <b>${DAYS[best.day.getDay()]}</b> (${best.d} من ${best.n}).</p>`:''}</div>
    <div class="pv">${gl.map(g=>{const w=weekOf(g,ws),u=unitOf(g),s=stat(g);return `<div style="--c:${col(g.color)}"><b>${esc(g.name)}</b><small>أنجزت ${nf(w.done)} من ${esc(cnt(w.planned,u))}${w.done>=w.planned?' · تمت':' · نقص '+esc(cnt(w.planned-w.done,u))}${s.behind>=1?' · متأخر بالمجمل '+esc(cnt(s.behind,u)):''}</small></div>`}).join('')}</div>
    <div class="acts"><button class="pri" id="rvok">تمت المراجعة</button></div>`,(s,q)=>{
    q('#rvok').onclick=()=>{putCfg({reviewed:{...(cfg().reviewed||{}),[lw]:1}});close()};
  });
}

/* ----- settings: sync, desktop app, backup ----- */
function openSettings(){
  const TOKEN_URL='https://github.com/settings/tokens/new?scopes=repo&description=%D8%A3%D8%B3%D8%A8%D9%88%D8%B9%D9%8A';
  const acct=GH?`<p class="hint">موصول بحساب قيت هب <b style="color:var(--ink)" dir="ltr">${esc(GH.u)}</b>. بياناتك بمستودع خاص <b dir="ltr">${esc(GH.r)}</b>، محد بيشوفه غيرك.${lastSync?' آخر تزامن '+new Date(lastSync).toLocaleTimeString('ar',{hour:'numeric',minute:'2-digit'})+'.':''}</p>${ghErr?`<p class="hint" style="color:var(--warn)">${esc(ghErr)}</p>`:''}
      <div class="acts" style="margin-top:8px"><button class="pri" id="gsy">زامن هلأ</button></div>
      <h4>وصّل التلفون</h4><p class="hint">افتح كاميرا الآيفون ووجّهها على المربع، واكبس على الرابط اللي بيطلع. بينفتح بسفاري وبيتوصّل لحاله، وبعدين اعمل «إضافة إلى الشاشة الرئيسية».</p>
      <div id="gqr" style="background:#fff;border-radius:14px;padding:10px;width:min(240px,100%);margin:10px auto 0"></div>
      <div class="acts" style="margin-top:10px"><button id="glk">أو انسخ رابط التلفون</button></div>
      <p class="hint">المربع والرابط فيهم مفتاحك، فما تصورهم أو تبعثهم لحدا.</p>
      <div class="acts" style="margin-top:4px"><button class="dng" id="gout">افصل هالجهاز</button></div>`
    :`<p class="hint">عشان التلفون والكمبيوتر يتزامنوا، وصّله بحسابك على قيت هب زي الدكتور. بياناتك بتنحفظ بمستودع <b>خاص</b> اسمه <span dir="ltr">usbu3i-data</span>.</p>
      <ol class="hint" style="line-height:1.9;padding-inline-start:20px"><li>على التلفون: الصق «رابط التلفون» اللي نسخته من الكمبيوتر هون.</li><li>عندك مفتاح الدكتور (بيبدأ بـ <span dir="ltr">ghp_</span>)؟ الصقه هون وخلصنا.</li><li>ما عندك؟ <a href="${TOKEN_URL}" target="_blank" rel="noopener" style="color:var(--acc)">افتح صفحة المفتاح</a>، انزل تحت واكبس <b>Generate token</b>، وانسخه.</li></ol>
      <label>مفتاح قيت هب، أو رابط التلفون<input id="gtk" dir="ltr" placeholder="ghp_… أو https://…?c=…" autocomplete="off" spellcheck="false"></label>
      <div class="acts"><button class="pri" id="gin">وصّل</button></div><p class="hint" id="gmsg"></p>`;
  open('الإعدادات',`<p class="hint" style="margin-top:12px"><span class="dot ${syncState}" style="display:inline-block;margin-inline-end:6px"></span>${SYNC[syncState]}</p>
    <h4>التزامن مع قيت هب</h4>${acct}
    <h4>ثبّته كتطبيق</h4><ol class="hint" style="line-height:1.9;padding-inline-start:20px">
    <li><b>الآيفون:</b> افتح الرابط بسفاري ← زر المشاركة ← «إضافة إلى الشاشة الرئيسية».</li>
    <li><b>الكمبيوتر:</b> افتحه بكروم أو إيدج ← أيقونة التثبيت بآخر شريط العنوان.</li>
    <li><b>يفتح مع تشغيل ويندوز:</b> Win + R ← اكتب <b>shell:startup</b> ← انسخ اختصار «أسبوعي» لهالمجلد.</li></ol>
    <h4>نسخة احتياطية</h4><p class="hint">انسخ كل بياناتك كنص واحفظه بملف. لترجّعها الصقه تحت.</p>
    <div class="acts" style="margin-top:8px"><button id="bcp">انسخ النسخة</button></div>
    <label>الصق نسخة لترجيعها<textarea id="bin" rows="3" placeholder="الصق النص هون"></textarea></label>
    <div class="acts"><button class="dng" id="bgo">رجّع النسخة</button></div><p class="hint" id="bmsg"></p>`,(s,q)=>{
    if(q('#gin'))q('#gin').onclick=async()=>{let t=q('#gtk').value.trim();if(!t){q('#gmsg').textContent='الصق المفتاح أو الرابط أول.';return}
      if(!/^(ghp_|github_pat_)/.test(t)){const g=fromLink(t);if(!g){q('#gmsg').textContent='هاد مش مفتاح ولا رابط تلفون صالح.';return}t=g.t}
      q('#gin').disabled=true;q('#gmsg').textContent='لحظة، بوصّل…';
      try{await ghConnect(t);close();toast('توصّل، وبياناتك صارت تتزامن')}
      catch(e){q('#gin').disabled=false;q('#gmsg').textContent=e.status===401?'المفتاح غلط أو انتهى.':e.status===403?'المفتاح ما إله صلاحية repo. اعمل مفتاح جديد من الرابط فوق.':e.status===-1?e.message:'ما زبط الوصل، تأكد من النت وجرّب كمان مرة.'}};
    if(q('#gsy'))q('#gsy').onclick=async()=>{q('#gsy').textContent='لحظة…';await sync();close();toast(syncState==='ok'?'تزامن':ghErr||'ما زبط التزامن')};
    if(q('#gqr')){try{const r=qrcode(0,'L');r.addData(phoneLink());r.make();q('#gqr').innerHTML=r.createSvgTag({cellSize:4,margin:0,scalable:true})}catch(e){q('#gqr').hidden=true}}
    if(q('#glk'))q('#glk').onclick=async()=>{try{await navigator.clipboard.writeText(phoneLink());toast('انسخ الرابط. افتحه على التلفون')}catch(e){toast('ما قدرت أنسخ')}};
    if(q('#gout'))q('#gout').onclick=()=>{if(q('#gout').dataset.sure){ghDisconnect();close();toast('انفصل هالجهاز. بياناتك ضلت عليه وعلى قيت هب')}else{q('#gout').dataset.sure=1;q('#gout').textContent='متأكد؟ هالجهاز ما رح يتزامن بعدها'}};
    q('#bcp').onclick=()=>{const txt=JSON.stringify({app:'usbu3i',v:5,at:new Date().toISOString(),data:S});
      navigator.clipboard.writeText(txt).then(()=>q('#bmsg').textContent='انسخت. الصقها بملاحظة أو ملف واحفظها.',()=>{q('#bin').value=txt;q('#bin').select();q('#bmsg').textContent='ما قدرت أنسخ تلقائياً. النص صار بالمربع، انسخه يدوياً.'})};
    let armed=false;
    q('#bgo').onclick=()=>{let d;try{d=JSON.parse(q('#bin').value)}catch(e){q('#bmsg').textContent='النص مش نسخة صالحة.';return}
      if(!d||d.app!=='usbu3i'||!d.data){q('#bmsg').textContent='النص مش نسخة من أسبوعي.';return}
      if(!armed){armed=true;q('#bgo').textContent='متأكد؟ رح تنكتب فوق بياناتك الحالية';return}
      for(const k of KINDS){const src=d.data[k]||{};for(const id of Object.keys(S[k]))if(!src[id])del(k,id,true);for(const o of Object.values(src))if(o&&o.id)put(k,o,true)}
      close();toast('رجعت النسخة')};
  });
}

/* ================= logging & cheers ================= */
function setDone(ds,it,n){
  const before=dayStat(ds),g=it.k==='wird'?G(it.g):null,wb=g?weekOf(g,sunday(parse(ds))):null,L=logCopy(ds);
  if(n>0)L.v[it.id]={n,g:it.g||''};else delete L.v[it.id];put('logs',L);
  if(g){const wa=weekOf(g,sunday(parse(ds)));if(wb.left>0&&wa.left<=0&&wa.planned>0){celebrate('ما شاء الله، خلصت ورد '+g.name+' لهالأسبوع');return}}
  const after=dayStat(ds);if(after.n&&after.d===after.n&&before.d<before.n)celebrate(ds===T()?'ما شاء الله، خلصت كل خطة اليوم':'خلصت كل خطة هاليوم');
}

