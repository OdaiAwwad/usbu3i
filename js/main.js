/* أسبوعي · الكبسات والتشغيل */
document.addEventListener('submit',e=>{const f=e.target.closest('[data-idea]');if(!f)return;e.preventDefault();const inp=f.querySelector('input'),t=inp.value.trim();if(!t)return;
  putIdeas([{id:uid(),t:t.slice(0,2000),at:T()},...ideas()]);render();toast('انحفظت الفكرة');
  setTimeout(()=>{const n=document.querySelector('[data-idea] input');if(n)n.focus()},0)});
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a[data-reset],[data-it]');if(!b||b.closest('#sheet'))return;
  const d=b.dataset,inDay=!!b.closest('#day'),ds=inDay?curDay:null,r=sideR;
  if(d.settings){openSettings();return}
  if(d.hb&&ds){const L=logCopy(ds),h={...(L.h||{})},before=hDay(ds);if(h[d.hb])delete h[d.hb];else h[d.hb]=1;L.h=h;put('logs',L);
    const a=hDay(ds);if(a.n&&a.d===a.n&&before.d<before.n)celebrate('ما شاء الله، كل عاداتك اليوم تمّت');return}
  if(d.hstart){putCfg({habits:{start:T(),prayers:true,rawatib:true,extra:DEFX}});return}
  if(d.hx){hx=!hx;try{localStorage.setItem('usbu3i.hx',hx?'1':'0')}catch(e){}render();return}
  if(d.hedit){openHabitsEdit();return}
  if(d.shot){openShare(d.shot);return}
  if(d.ideaOpen){openIdea(d.ideaOpen);return}
  if(d.sl){slAct(b);return}
  if(d.catchmenu){openCatch();return}
  if(d.review){openReview(d.review);return}
  if(d.newgoal){openNewGoal();return}
  if(d.editgoal){openEditGoal(d.editgoal);return}
  if(d.restart){doRestart(d.restart.split(','));return}
  if(d.mon!=null){mon=d.mon==='0'?new Date(new Date().getFullYear(),new Date().getMonth(),1):new Date(mon.getFullYear(),mon.getMonth()+(+d.mon),1);monSel=null;render();return}
  if(d.msel){monSel=d.msel;render();return}
  if(d.wk!=null){wk=d.wk==='0'?sunday(new Date()):addDays(wk,+d.wk);wSel=null;render();return}
  if(d.wsel){wSel=d.wsel;render();return}
  if(d.open){location.hash=d.open===T()?'today':'day-'+d.open;return}
  if(d.uday!=null){uDay=+d.uday;render();return}
  if(d.copy!=null){openCopy(+d.copy);return}
  if(d.addw!=null){openItem({wd:+d.addw},null,{});return}
  if(r.v==='goal'&&!inDay){const g=G(r.id);if(!g)return;
    if(d.wd!=null){const w=wirdDays(r.id);w[+d.wd]=Math.max(0,Math.round((w[+d.wd]+(+d.d))*10)/10);setWird(r.id,w);render();return}
    if(d.hw!=null){const w=wirdDays(r.id).map(x=>x>0?1:0);w[+d.hw]=w[+d.hw]?0:1;setWird(r.id,w);render();return}
    if(d.gsq!=null){const s=stat(g),cur=Math.floor(s.cur+1e-9),i=+d.gsq,tg=cur===i+1?i:i+1,delta=tg-cur;if(!delta)return;
      const L=logCopy(T()),k='sq'+g.id,n=Math.round((((L.v[k]||{}).n||0)+delta)*10)/10;if(n)L.v[k]={n,g:g.id,x:1};else delete L.v[k];put('logs',L);
      if(tg>=+g.total)celebrate('ما شاء الله، خلصت «'+g.name+'»');return}}
  if(r.v==='usual'&&!inDay&&d.it){openItem({wd:uDay},d.it);return}
  if(!ds)return;
  if(d.day){const n=plus(ds,+d.day);location.hash=n===T()?'today':'day-'+n;return}
  if(d.daymenu){openDayMenu(ds);return}
  if(d.add){openAdd(ds);return}
  if(d.rmx){const L=logCopy(ds);delete L.v[d.rmx];put('logs',L);return}
  if(d.unms){const L=logCopy(ds);L.c={...(L.c||{}),[d.unms]:0};put('logs',L);return}
  if(d.uncx){const all=dayItems(ds),it=all.find(x=>x.id===d.uncx);if(!it)return;const to=(logOf(ds).c||{})[it.id];if(typeof to==='string')unmove(ds,it,to);
    const ids=[it.id,...(it.k==='busy'?all.filter(x=>x.in===it.id).map(x=>x.id):[])],L=logCopy(ds);L.c={...(L.c||{})};
    ids.forEach(x=>{if(ds<T())L.c[x]=0;else delete L.c[x]});put('logs',L);return}
  if(d.ck){const it=planOf(ds).find(x=>x.id===d.ck);if(it)setDone(ds,it,isDone(ds,it)?0:full(it));return}
  if(d.it){const it=dayItems(ds).find(x=>x.id===d.it);if(it)openRow(ds,it);return}
});
render();connect();
/* بين 10:55 و11:30 بالليل: أول ما ينفتح التطبيق بيجهّز صورة اليوم مرة وحدة باليوم (للأتمتة على التلفون) */
function autoShot(){const n=new Date(),m=n.getHours()*60+n.getMinutes();let last='';try{last=localStorage.getItem('usbu3i.shot')||''}catch(e){}
  if(m>=22*60+55&&m<=23*60+30&&last!==T()&&!busyUI()){try{localStorage.setItem('usbu3i.shot',T())}catch(e){}location.hash='today';setTimeout(()=>openShare(T()),400)}}
setTimeout(autoShot,800);document.addEventListener('visibilitychange',()=>{if(!document.hidden)autoShot()});
/* لما يتغير اليوم وإنت فاتح التطبيق: اليوم الجديد بيبين لحاله، واللي فات بينلغى لحاله */
let lastT=T();setInterval(()=>{if(busyUI())return;if(T()!==lastT){if(curDay===lastT&&route().v==='day'&&!/^#day-/.test(location.hash))curDay=T();lastT=T()}if(['day','week','sleep'].includes(route().v))render()},60000);
