// The screens: this week's sessions, one session, progress and more.
const $=i=>document.getElementById(i),DAY=864e5;
const at=n=>new Date(2026,11,28+n),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fmt=(d,o={day:'numeric',month:'short'})=>d.toLocaleDateString('en-GB',o);
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())},since=()=>Math.round((today()-at(0))/DAY);
const nowWeek=()=>Math.max(1,Math.min(19,Math.floor(since()/7)+1));
{
let weeks={},checks={},live=false,db=null,wk=nowWeek(),got={},openId=null;
const dirty=new Set();let busy=false,timer=0,fail=false;
const W=n=>weeks['w'+n]||{},isDone=(n,id)=>(W(n).done||{})[id],done=n=>PLANS[n-1].filter(s=>isDone(n,s.id)).length;

// The moves of a session: those with a drawing. The other lines are tips.
const parts=x=>{
  if(x.fig)return{moves:STRETCHES.map((f,i)=>({k:'st'+i,text:f[0],how:f[1],svg:f[2],h:120})),tips:['Hold each one gently and keep breathing']};
  const moves=[],tips=[];
  for(const l of x.l){const plain=l.replace(/^🌀 /,''),m=MOVES.find(m=>m[1].test(plain));
    if(m)moves.push({k:m[0],text:plain.replace(/^Then h/,'H').replace(/^Optional: i/,'I')+(/^Optional/.test(plain)?' (optional)':''),opt:/^Optional/.test(plain),how:m[2],svg:m[3],h:136,kg:LIFTS[m[0]]&&(plain.match(/(?:\d+ to )?(\d+(?:\.\d+)?)kg/)||[])[1]});else tips.push(l)}
  return{moves,tips}};
const ticked=(n,x)=>{const p=parts(x).moves,e=(W(n).ex||{})[x.id]||{};return[p.filter(m=>e[m.k]).length,p.length]};
const lastKg=(n,k)=>{for(let i=n-1;i>0;i--){const v=(W(i).kg||{})[k];if(v!=null)return[v,i]}};

const opts=(lo,hi,a,b)=>'<option value="">Choose</option>'+Array.from({length:hi-lo+1},(_,i)=>`<option value="${i+lo}">${i+lo}${i==0?' – '+a:i+lo==hi?' – '+b:''}</option>`).join('');
$('p1').innerHTML=$('p2').innerHTML=opts(0,10,'none','worst');$('energy').innerHTML=opts(1,10,'flat','flying');
$('strip').innerHTML=PLANS.map((_,i)=>`<button data-w="${i+1}"><i></i>${(i+1)%2?`<span>${i+1}</span>`:''}</button>`).join('');
$('checks').innerHTML=CHECKS.map(c=>`<label class="tick"><input type="checkbox" id="c-${c[0]}" data-c="${c[0]}"><span>${esc(c[1])}</span></label>`).join('');

function build(){
  const e=EASY.includes(wk);
  $('wt').textContent='Week '+wk;
  $('wnote').textContent=fmt(at(wk*7-7))+' to '+fmt(at(wk*7-1))+' · '+(e?'Easier week':PH[phase(wk)]);
  $('tiles').innerHTML=PLANS[wk-1].map(x=>`<button data-id="${x.id}"><em aria-hidden="true">${x.n=='Bike or swim'?'🚴':ICON[x.id]}</em><b>${esc(x.n)}</b><small></small><u></u></button>`).join('');
  $('prev').disabled=wk==1;$('next').disabled=wk==19;
  $('bikeL').hidden=!e;$('dryT').textContent=wk==1?'No alcohol since 1 January':'No alcohol this week';$('ciWeek').textContent='Week '+wk;
  paint()}
const put=(el,v)=>{if(el&&document.activeElement!==el&&el.value!==String(v??''))el.value=v??''};
function paint(){
  const d=since(),left=Math.round((new Date(2027,4,6)-today())/DAY),w=W(wk),plan=PLANS[wk-1];
  $('days').textContent=Math.max(0,left);$('dlabel').textContent=left>0?(left==1?'day':'days')+' to go':left==0?'It’s tonight':'Fight done';
  $('where').textContent=d<0?'Starts Monday':left<0?'Camp complete':'Week '+nowWeek()+' of 19';
  document.querySelectorAll('main input,main select,main textarea').forEach(x=>x.disabled=!live);
  plan.forEach(x=>{const b=document.querySelector(`#tiles [data-id=${x.id}]`),v=isDone(wk,x.id),[a,n]=ticked(wk,x);
    b.className=v?'won':'';b.querySelector('small').textContent=v?fmt(new Date(v+'T12:00'),{weekday:'short',day:'numeric',month:'short'}):a?a+' of '+n+' moves':x.b;
    b.querySelector('u').style.width=v||!n?'0':a/n*100+'%';b.setAttribute('aria-label',x.t+(v?', done':''))});
  const dn=done(wk);$('cheer').textContent=!live?'':dn==plan.length?CHEER[6]:CHEER[dn];
  const checked=['p1','p2','energy','rest'].some(k=>w[k]!=null);
  $('nudge').hidden=!live||checked||!(wk<nowWeek()||(wk==nowWeek()&&today().getDay()==0));
  document.querySelectorAll('#strip button').forEach((b,i)=>{const n=done(i+1),t=PLANS[i].length;b.firstChild.style.height=n/t*100+'%';b.setAttribute('aria-pressed',i+1==wk);b.setAttribute('aria-label',`Week ${i+1}, ${n} of ${t} sessions done`)});
  for(const k of['p1','p2','energy','rest','bike','notes'])put($(k),w[k]);
  $('dry').checked=!!w.dry;
  const hurt=['p1','p2'].filter(k=>w[k]>3);$('pain').textContent=hurt.length?'Your '+hurt.map(k=>NAME(k).toLowerCase()).join(' and ')+' went above 3/10. Cut back this week, and see a physio if it doesn’t settle.':'';
  CHECKS.forEach(c=>$('c-'+c[0]).checked=!!checks[c[0]]);$('cN').textContent=CHECKS.filter(c=>checks[c[0]]).length+' of '+CHECKS.length;
  const all=PLANS.map((_,i)=>i+1);
  $('n1').textContent=live?all.reduce((a,n)=>a+done(n),0):'–';$('n3').textContent=live?all.filter(n=>W(n).dry).length:'–';
  // Weights: the first and the latest of each lift
  const lifts=Object.entries(LIFTS).map(([k,name])=>[name,all.filter(n=>(W(n).kg||{})[k]!=null).map(n=>[n,W(n).kg[k]])]).filter(l=>l[1].length),top=Math.max(1,...lifts.map(l=>l[1].at(-1)[1]));
  $('lifts').innerHTML=lifts.length?lifts.map(([name,v])=>{const a=v[0],z=v.at(-1),diff=+(z[1]-a[1]).toFixed(1);return`<div class="lift"><span>${name}</span><b>${z[1]}kg</b><i style="width:${Math.max(3,z[1]/top*100)}%"></i><small>${v.length<2?'Logged in week '+z[0]:(diff>0?'Up '+diff+'kg':diff<0?'Down '+-diff+'kg':'Same')+' since week '+a[0]}</small></div>`}).join(''):'<p class="soft">Log a weight in your next strength session and it shows here.</p>';
  const b=all.filter(n=>W(n).bike>0),f=b[0],l=b.at(-1);
  $('bikeP').textContent=!b.length?'':b.length<2?`Bike test: ${W(f).bike}km in week ${f}.`:`Bike test: ${W(f).bike}km in week ${f}, ${W(l).bike}km in week ${l}.`;
  chart();paintSession()}
function chart(){
  const c=$('chart'),pts=k=>PLANS.map((_,i)=>[i+1,W(i+1)[k]]).filter(p=>typeof p[1]=='number'),K=pts('p1'),S=pts('p2');
  $('painBox').hidden=!K.length&&!S.length;const w=c.clientWidth;if(!w)return;
  const x=n=>28+(n-1)/18*(w-128),y=v=>12+(10-v)/10*176;
  let h=[0,3,10].map(v=>`<line x1="28" x2="${w-100}" y1="${y(v)}" y2="${y(v)}" stroke="var(--${v==3?'alert':'line'})" ${v==3?'stroke-dasharray="5 4"':''}/><text x="0" y="${y(v)+4}">${v}</text>`).join('')+[1,6,10,18].map(n=>`<text x="${x(n)}" y="214" text-anchor="middle">wk ${n}</text>`).join('');
  const end=a=>a.length?y(a.at(-1)[1]):-99;let ky=end(K),sy=end(S);if(Math.abs(ky-sy)<16){ky=Math.max(12,ky-8);sy=ky+16}
  for(const[a,col,name,ly]of[[K,'var(--alert)',esc(NAME('p1')),ky],[S,'var(--blue)',esc(NAME('p2')),sy]])if(a.length){const e=a.at(-1);
    h+=`<polyline fill="none" stroke="${col}" stroke-width="3" points="${a.map(p=>x(p[0])+','+y(p[1])).join(' ')}"/>`+a.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="4.5" fill="${col}"/>`).join('')+`<text x="${x(e[0])+10}" y="${ly+4}" style="fill:${col}">${name} ${e[1]}</text>`}
  c.innerHTML=h}

// ONE SESSION
function openSession(id){
  const x=PLANS[wk-1].find(p=>p.id==id);if(!x)return;openId=id;const{moves,tips}=parts(x);
  $('sT').textContent=x.t;
  $('sBody').innerHTML=`<p>${esc(x.s)}</p>${x.timer?'<button class="btn" id="toTimer">⏱️ Open the timer: '+x.timer[0]+' rounds</button>':''}`
    +moves.map(m=>{const last=m.kg&&lastKg(wk,m.k);return`<div class="mv"><input type="checkbox" data-m="${m.k}" aria-label="${esc(m.text)}, done"><details><summary>${esc(m.text)}</summary><div class="fig"><svg viewBox="0 0 240 ${m.h}" role="img" aria-label="How to do it">${m.svg}</svg><p>${m.how}</p></div></details>${m.kg?`<label class="kg">I did <input type="number" inputmode="decimal" min="0" max="500" step="0.5" data-kg="${m.k}" placeholder="${m.kg}"> kg <span>${last?'Last: '+last[0]+'kg':''}</span></label>`:''}</div>`}).join('')
    +(tips.length?`<ul class="tips">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'')
    +'<p style="margin-top:18px"><button class="btn solid fin" id="fin"></button></p><label class="when" id="when">Done on <input type="date" id="whenD"></label>';
  paintSession();if(!$('sess').open)$('sess').showModal();$('sess').scrollTop=0}
function paintSession(){
  if(!openId||!$('fin'))return;const w=W(wk),v=isDone(wk,openId),e=(w.ex||{})[openId]||{};
  document.querySelectorAll('#sBody input').forEach(i=>i.disabled=!live);
  document.querySelectorAll('[data-m]').forEach(i=>i.checked=!!e[i.dataset.m]);
  document.querySelectorAll('[data-kg]').forEach(i=>put(i,(w.kg||{})[i.dataset.kg]));
  $('fin').disabled=!live;$('fin').textContent=v?'Done. Tap to undo':'Mark session done';$('when').hidden=!v;put($('whenD'),v||'')}
const dayFor=x=>{const n=since()-(wk*7-7);return iso(at(wk*7-7+(n>=0&&n<=6&&(x.day==null||n>=x.day)&&x.day==null?n:x.day??Math.max(0,Math.min(6,n)))))};
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)openSession(b.dataset.id)};
$('sX').onclick=()=>$('sess').close();$('sess').onclose=()=>{openId=null};
$('sBody').onclick=e=>{
  const x=PLANS[wk-1].find(p=>p.id==openId);if(!x)return;
  if(e.target.id=='toTimer'){$('sess').close();show('timer');window.mfnTimer.load(...x.timer)}
  if(e.target.id=='fin')edit('w'+wk,o=>{o.done=o.done||{};if(o.done[x.id])delete o.done[x.id];else o.done[x.id]=dayFor(x)})};
$('sBody').addEventListener('change',e=>{
  const x=PLANS[wk-1].find(p=>p.id==openId),{m,kg}=e.target.dataset,t=e.target;if(!x)return;
  if(m)edit('w'+wk,o=>{const s=((o.ex=o.ex||{})[x.id]=o.ex[x.id]||{});if(t.checked)s[m]=true;else delete s[m];
    // The last move finishes the session
    if(t.checked&&!(o.done||{})[x.id]&&parts(x).moves.every(p=>p.opt||s[p.k]))(o.done=o.done||{})[x.id]=dayFor(x)});
  if(kg)edit('w'+wk,o=>{o.kg=o.kg||{};if(t.value===''||isNaN(+t.value))delete o.kg[kg];else o.kg[kg]=Math.max(0,Math.min(500,+t.value))});
  if(t.id=='whenD'&&t.value)edit('w'+wk,o=>{(o.done=o.done||{})[x.id]=t.value})});

// SAVING
const msg=(t,retry)=>{$('msg').textContent=t;$('msg').hidden=!t;if(retry){const b=document.createElement('button');b.textContent='Try again';b.onclick=()=>{fail=false;flush()};$('msg').append(b)}};
function edit(id,fn){if(!live)return;const o=JSON.parse(JSON.stringify(id=='checks'?checks:weeks[id]||{}));fn(o);if(id=='checks')checks=o;else weeks[id]=o;dirty.add(id);paint();clearTimeout(timer);timer=setTimeout(flush,300)}
async function flush(){
  if(busy||!db)return;busy=true;
  while(dirty.size){const id=[...dirty][0];dirty.delete(id);
    try{await db.doc(id=='checks'?'camp/checks':'weeks/'+id).set(id=='checks'?checks:weeks[id]);fail=false;msg('')}
    catch(e){dirty.add(id);fail=true;msg('That didn’t save. Keep the app open.',true);break}}
  busy=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!fail){clearTimeout(timer);flush()}});

// GETTING ABOUT
const go=n=>{wk=Math.max(1,Math.min(19,n));build()};
const show=t=>{document.querySelectorAll('.tab').forEach(s=>s.hidden=s.id!='tab-'+t);document.querySelectorAll('#tabs button').forEach(b=>b.dataset.t==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));scrollTo(0,0);if(t=='progress')chart()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
$('prev').onclick=()=>go(wk-1);$('next').onclick=()=>go(wk+1);
$('strip').onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.w);show('train')}};
$('nudge').onclick=()=>{show('progress');$('ci').open=true;$('ci').scrollIntoView()};
for(const k of['p1','p2','energy','rest','bike'])$(k).addEventListener('change',e=>{const t=e.target,v=t.value===''?null:Math.max(+t.min||0,Math.min(+t.max||10,+t.value));edit('w'+wk,o=>{if(v==null||isNaN(v))delete o[k];else o[k]=v})});
$('notes').addEventListener('input',e=>{const v=e.target.value;edit('w'+wk,o=>{o.notes=v})});
$('dry').addEventListener('change',e=>{const v=e.target.checked;edit('w'+wk,o=>{o.dry=v})});
$('checks').addEventListener('change',e=>{const c=e.target.dataset.c,v=e.target.checked;edit('checks',o=>{o[c]=v})});
const names=()=>{$('n-p1').textContent=NAME('p1')+' pain';$('n-p2').textContent=NAME('p2')+' pain';PLANS=Array.from({length:19},(_,i)=>plan(i+1));build()};
window.mfn.onSettings(names);names();show('train');
window.mfnWeek=()=>PLANS[nowWeek()-1];
// A new day while the app was away
let seen=since();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&since()!=seen){seen=since();go(nowWeek())}});
addEventListener('resize',chart);
(async()=>{
  try{db=await window.claude?.use('db')}catch(e){}
  if(!db)return msg('Your phone isn’t letting this app save. Check Chrome isn’t in Incognito.');
  const take=(name,s)=>{
    s.docs.forEach(d=>{const id=name=='camp'?'checks':d.id;if(dirty.has(id)||busy)return;const v=d.data();if(name=='camp'){if(d.id=='checks')checks=v}else weeks[id]=v});
    got[name]=1;if(got.weeks&&got.camp&&!live){live=true;msg('')}
    paint()};
  for(const n of['weeks','camp'])db.collection(n).onSnapshot(s=>take(n,s));
})();
}
