// The screens: this week's sessions, one session, progress and more.
const $=i=>document.getElementById(i),DAY=864e5;
const at=n=>new Date(2026,11,28+n),iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fmt=(d,o={day:'numeric',month:'short'})=>d.toLocaleDateString('en-GB',o);
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())},since=()=>Math.round((today()-at(0))/DAY);
const nowWeek=()=>Math.max(1,Math.min(19,Math.floor(since()/7)+1));
{
let weeks={},hub={},live=false,db=null,wk=nowWeek(),openId=null;
const dirty=new Set();let busy=false,timer=0,fail=false;
const W=n=>weeks['w'+n]||{},isDone=(n,id)=>(W(n).done||{})[id],done=n=>PLANS[n-1].filter(s=>isDone(n,s.id)).length;

// The plan's sets, reps and weight for a move
const guide=t=>{const s=t.match(/(\d+) x (\d+)( seconds)?/)||[],[kg,what]=(t.split(' @')[1]||'').split('|');return{what,log:true,sets:s[1],reps:s[2],secs:!!s[3],kg}};
// The moves of a session: those with a drawing. The other lines are tips.
const parts=(x,n=wk)=>{
  if(x.fig)return{moves:STRETCHES.map((f,i)=>({k:'st'+i,text:f[0],how:f[1]})),tips:['Hold each one gently and keep breathing']};
  const moves=[],tips=[];
  for(const l of x.l){const plain=l.replace(/^🌀 /,''),m=MOVES.find(m=>m[1].test(plain));
    if(m)moves.push({k:m[0],text:plain.split(' @')[0].replace(/^Optional: (.)/,(_,c)=>c.toUpperCase())+(/^Optional/.test(plain)?' (optional)':''),opt:/^Optional/.test(plain),how:m[2],...(x.id=='strength'?guide(plain):{})});else tips.push(l)}
  if(x.id=='strength')for(const e of ownFor(n)){const v=lastLog(n,e.id)||e;moves.push({k:e.id,text:e.n,opt:true,log:true,own:true,kg:v.kg,reps:v.reps,sets:v.sets})}
  if(x.id=='strength')moves.sort((a,b)=>a.text.localeCompare(b.text));
  return{moves,tips}};
const ticked=(n,x)=>{const p=parts(x,n).moves,e=(W(n).ex||{})[x.id]||{};return[p.filter(m=>e[m.k]).length,p.length]};
// What was lifted: { kg, reps, sets }. Early entries had the weight alone.
const logOf=(n,k)=>(W(n).log||{})[k]||((W(n).kg||{})[k]!=null?{kg:W(n).kg[k]}:null);
const lastLog=(n,k)=>{for(let i=n-1;i>0;i--){const v=logOf(i,k);if(v)return v}};
// The person's own exercises, in every week from when they were added: { id, n, kg, reps, sets, off }
const ownAll=()=>SET().own||[],ownFor=n=>ownAll().filter(e=>!e.off||logOf(n,e.id));
const sayLog=v=>[v.kg!=null?v.kg+'kg':'',v.sets&&v.reps?v.sets+' x '+v.reps:''].filter(Boolean).join(', ');
const volume=n=>{const e=(W(n).ex||{}).strength||{},one=v=>v?(v.kg||0)*(v.reps||0)*(v.sets||0):0;return Object.keys(e).reduce((a,k)=>a+one(logOf(n,k)),0)};

const opts=(lo,hi,a,b)=>'<option value="">Choose</option>'+Array.from({length:hi-lo+1},(_,i)=>`<option value="${i+lo}">${i+lo}${i==0?' – '+a:i+lo==hi?' – '+b:''}</option>`).join('');
$('p1').innerHTML=$('p2').innerHTML=opts(0,10,'none','worst');$('energy').innerHTML=opts(1,10,'flat','flying');
$('strip').innerHTML=PLANS.map((_,i)=>`<button data-w="${i+1}"><i></i>${(i+1)%2?`<span>${i+1}</span>`:''}</button>`).join('');


function build(){
  const e=EASY.includes(wk);
  $('wt').textContent='Week '+wk;
  $('wnote').textContent=fmt(at(wk*7-7))+' to '+fmt(at(wk*7-1))+' · '+(e?'Easier week':PH[phase(wk)]);
  $('tiles').innerHTML=PLANS[wk-1].map(x=>`<button data-id="${x.id}"><em aria-hidden="true">${ICON[x.id]}</em><b>${esc(x.n)}</b><small></small><u></u></button>`).join('');
  $('prev').disabled=wk==1;$('next').disabled=wk==19;
  $('dryT').textContent=wk==1?'No alcohol since 1 January':'No alcohol this week';$('ciWeek').textContent='Week '+wk;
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
  for(const k of['p1','p2','energy','rest','notes'])put($(k),w[k]);
  $('dry').checked=!!w.dry;
  const hurt=['p1','p2'].filter(k=>w[k]>3);$('pain').textContent=hurt.length?'Your '+hurt.map(k=>NAME(k).toLowerCase()).join(' and ')+' went above 3/10. Cut back this week, and see a physio if it doesn’t settle.':'';
  progress();hubCard();
  chart();paintSession()}
const LEVELS=[[0,'🦥','Sloth'],[3,'🐓','Chicken chaser'],[8,'🦘','Bouncer'],[15,'🐺','Road dog'],[25,'🦍','Absolute unit'],[40,'🐅','Tiger'],[60,'🦈','Shark'],[80,'🐉','Dragon'],[100,'👑','Champ']];
const THINGS=[[80,'washing machine','🧺'],[480,'grand piano','🎹'],[1200,'small car','🚗'],[6000,'elephant','🐘'],[12000,'double-decker bus','🚌']];
function progress(){
  const all=PLANS.map((_,i)=>i+1),n=all.reduce((a,w)=>a+done(w),0),runs=all.flatMap(w=>W(w).runs||[]),km=+runs.reduce((a,r)=>a+(r.km||0),0).toFixed(1),dry=all.filter(w=>W(w).dry).length,kg=Math.round(all.reduce((a,w)=>a+volume(w),0));
  $('n1').textContent=n;$('n2').textContent=km;$('n3').textContent=dry;
  const at=LEVELS.findLastIndex(l=>n>=l[0]),L=LEVELS[at],N=LEVELS[at+1];
  $('level').innerHTML=`<span aria-hidden="true">${L[1]}</span><div><small>Level ${at+1}</small><h3>${L[2]}</h3><div class="xp"><i style="width:${N?Math.max(4,(n-L[0])/(N[0]-L[0])*100):100}%"></i></div><p>${N?(N[0]-n)+' more session'+(N[0]-n==1?'':'s')+' to '+N[2]+' '+N[1]:'Top of the bill!'}</p></div>`;
  const T=[...THINGS].reverse().find(t=>kg>=t[0]),many=T&&Math.floor(kg/T[0]);
  $('heavy').innerHTML=`<span aria-hidden="true">${T?T[2]:'🪶'}</span><div><small>Total lifted</small><b class="big">${kg.toLocaleString('en-GB')}kg</b><p>${T?'About '+(many==1?(T[1]=='elephant'?'an ':'a ')+T[1]:many+' '+T[1]+(T[1].endsWith('bus')?'es':'s')):'Tick off a strength move to start the count'}</p></div>`;
  $('strip').innerHTML=all.map(w=>{const d=done(w),t=PLANS[w-1].length;return`<button data-w="${w}" class="p${phase(w)}${w==nowWeek()?' now':''}" style="--f:${d/t*100}%" aria-label="Week ${w}, ${d} of ${t} sessions done">${d==t?'🏆':w==19?'🔔':w}</button>`}).join('');
  const count=id=>all.filter(w=>isDone(w,id)).length,checkins=all.filter(w=>['p1','p2','energy','rest'].some(k=>W(w)[k]!=null)).length;
  const B=[['🔔','First bell','1 session',n>0],['🏆','Full house','Every session in a week',all.some(w=>done(w)==PLANS[w-1].length)],['🏃','On the road','3 runs logged',runs.length>2],['🛣️','5k club','Go 5km in one go',runs.some(r=>r.km>=5)],['🐘','Heavy stuff','Lift 6,000kg in total',kg>=6000],['👻','Shadow boss','10 shadow sessions',count('shadow')>9],['🚱','Dry January','Weeks 1 to 5 alcohol-free',[1,2,3,4,5].every(w=>W(w).dry)],['📝','Honest Joe','4 weekly check-ins',checkins>3],['🥊','Gym rat','20 boxing sessions',count('box1')+count('box2')>19]];
  $('bN').textContent=B.filter(b=>b[3]).length+' of '+B.length;
  $('badges').innerHTML=B.map(b=>`<div class="${b[3]?'got':''}"><span aria-hidden="true">${b[3]?b[0]:'🔒'}</span><b>${b[1]}</b><small>${b[2]}</small></div>`).join('');
  // Each lift: the first and the latest weight
  const own=ownAll().map(e=>[e.n,...all.filter(w=>logOf(w,e.id)?.kg>0).map(w=>[w,logOf(w,e.id).kg])]);
  const lifts=[...Object.entries(LIFTS).map(([k,name])=>[name,...all.filter(w=>logOf(w,k)?.kg>0).map(w=>[w,logOf(w,k).kg])]),...own].filter(l=>l.length>1),top=Math.max(1,...lifts.map(l=>l.at(-1)[1]));
  $('lifts').innerHTML=lifts.length?lifts.map(([name,...v])=>{const a=v[0],z=v.at(-1),diff=+(z[1]-a[1]).toFixed(1);return`<div class="lift"><span>${esc(name)}</span><b>${z[1]}kg</b><i style="width:${Math.max(4,z[1]/top*100)}%"></i><small>${v.length<2?'First logged in week '+z[0]:diff>0?'📈 Up '+diff+'kg since week '+a[0]:diff<0?'Down '+-diff+'kg since week '+a[0]:'Holding steady since week '+a[0]}</small></div>`}).join(''):'<p>Tick off a strength move and it shows here.</p>'}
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
const three=(k,v,secs,what)=>`<div class="kg" data-row="${k}"><label>KG${what?' '+what.toUpperCase():''}<input type="number" inputmode="decimal" min="0" max="999" step="0.5" data-f="kg" value="${v.kg??''}" placeholder="–"></label><label>${secs?'SECS':'REPS'}<input type="number" inputmode="numeric" min="0" max="999" data-f="reps" value="${v.reps??''}"></label><label>SETS<input type="number" inputmode="numeric" min="0" max="99" data-f="sets" value="${v.sets??''}"></label></div>`;
function openSession(id,keep){
  const x=PLANS[wk-1].find(p=>p.id==id);if(!x)return;openId=id;const{moves,tips}=parts(x),was=$('sess').scrollTop;
  $('sT').textContent=x.t;
  $('sBody').innerHTML=`<p>${esc(x.s)}</p>${x.timer?`<button class="btn solid fin" id="toTimer">⏱️ Start ${x.timer[0]} rounds</button>`:''}`
    +(id=='strength'?'<p class="soft">The boxes show my suggestion. Change any of them to what you did.</p>':'')
    +moves.map(m=>{const last=m.log&&lastLog(wk,m.k);return`<div class="mv"><input type="checkbox" data-m="${m.k}" aria-label="${esc(m.text)}, done">${m.own?`<div class="mine"><b>${esc(m.text)}</b><button data-del="${esc(m.k)}">Remove</button></div>`:`<details><summary>${esc(m.text)}</summary><div class="fig"><button class="demo" aria-label="Demo. Tap to pause or play"><canvas data-demo="${m.k}"></canvas></button><p>${m.how}</p></div></details>`}${m.log?three(m.k,logOf(wk,m.k)?{sets:m.sets,reps:m.reps,...logOf(wk,m.k)}:m,m.secs,m.what)+(last?`<p class="last">Last time: ${sayLog(last)}</p>`:''):''}</div>`}).join('')
    +(id=='strength'?`<h3>Add an exercise</h3><p class="soft">It joins the list above, every week, until you remove it.</p>
<form id="add"><label>Exercise<input id="aN" maxlength="40" autocomplete="off" placeholder="For example, Bench press" required></label>${three('new',{reps:8,sets:3})}<button class="btn">＋ Add exercise</button></form>`:'')
    +(id=='cardio'?`<h3>Log your cardio</h3>${(W(wk).runs||[]).map(v=>`<div class="mv own"><button class="btn" data-delrun="${esc(v.id)}" aria-label="Remove this one">✕</button><b>${[v.km?v.km+'km':'',v.min?v.min+' min':'',v.km&&v.min?pace(v)+' per km':''].filter(Boolean).join(' · ')}</b></div>`).join('')}
<form id="addRun"><div class="kg"><label>KM<input id="rK" type="number" inputmode="decimal" min="0" max="100" step="0.01"></label><label>MINUTES<input id="rM" type="number" inputmode="decimal" min="0" max="600" step="0.5"></label></div><button class="btn">＋ Add it</button></form>`:'')
    +(tips.length?`<ul class="tips">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'')
    +'<p style="margin-top:18px"><button class="btn solid fin" id="fin"></button></p><label class="when" id="when">Done on <input type="date" id="whenD"></label>';
  paintSession();if(!$('sess').open)$('sess').showModal();$('sess').scrollTop=keep?was:0}
// A demo plays while its details are open
$('sBody').addEventListener('toggle',e=>{const c=e.target.querySelector?.('canvas');if(c)mfnDemo[e.target.open?'play':'stop'](c)},true);
const pace=v=>{const s=Math.round(v.min*60/v.km);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function paintSession(){
  if(!openId||!$('fin'))return;const w=W(wk),v=isDone(wk,openId),e=(w.ex||{})[openId]||{};
  document.querySelectorAll('#sBody input').forEach(i=>i.disabled=!live);
  document.querySelectorAll('[data-m]').forEach(i=>i.checked=!!e[i.dataset.m]);
  $('fin').disabled=!live;$('fin').textContent=v?'Done. Tap to undo':'Mark session done';$('when').hidden=!v;put($('whenD'),v||'')}
const dayFor=x=>{const n=since()-(wk*7-7);return iso(at(wk*7-7+(n>=0&&n<=6&&(x.day==null||n>=x.day)&&x.day==null?n:x.day??Math.max(0,Math.min(6,n)))))};
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)openSession(b.dataset.id)};
$('sX').onclick=()=>$('sess').close();$('sess').onclose=()=>{openId=null};
$('sBody').onclick=e=>{
  const x=PLANS[wk-1].find(p=>p.id==openId);if(!x)return;
  if(e.target.id=='toTimer'){$('sess').close();show('timer');window.mfnTimer.load(...x.timer,x);window.mfnTimer.start()}
  const{del,delrun}=e.target.dataset;
  if(del){if(e.target.dataset.sure){window.mfn.setSettings({own:ownAll().map(v=>v.id==del?{...v,off:true}:v)});edit('w'+wk,o=>{delete o.log?.[del];delete o.ex?.strength?.[del]});openSession(x.id,true)}else{e.target.dataset.sure=1;e.target.textContent='Sure? Tap again'}}
  if(delrun){edit('w'+wk,o=>{o.runs=(o.runs||[]).filter(v=>v.id!=delrun)});openSession(x.id,true)}
  if(e.target.id=='fin')edit('w'+wk,o=>{o.done=o.done||{};if(o.done[x.id])delete o.done[x.id];else o.done[x.id]=dayFor(x)})};
// The three boxes of a row, as numbers
const boxes=row=>{const o={};row.querySelectorAll('[data-f]').forEach(i=>{const v=parseFloat(i.value);if(v>=0)o[i.dataset.f]=Math.min(+i.max,v)});return o};
$('sBody').addEventListener('submit',e=>{e.preventDefault();if(!live)return;const id='x'+Date.now();
  if(e.target.id=='add'){const n=$('aN').value.trim();if(!n)return;const v=boxes(e.target);keepOwn(n,v,id,wk)}
  if(e.target.id=='addRun'){const km=parseFloat($('rK').value),min=parseFloat($('rM').value);if(!(km>0)&&!(min>0))return;edit('w'+wk,o=>{(o.runs=o.runs||[]).push({id,...(km>0?{km}:{}),...(min>0?{min}:{})});(o.done=o.done||{}).cardio=o.done.cardio||dayFor(PLANS[wk-1].find(p=>p.id=='cardio'))})}
  openSession(openId,true)});
$('sBody').addEventListener('change',e=>{
  const x=PLANS[wk-1].find(p=>p.id==openId),{m,f}=e.target.dataset,t=e.target,row=t.closest('[data-row]')?.dataset.row;if(!x)return;
  if(m)edit('w'+wk,o=>{const s=((o.ex=o.ex||{})[x.id]=o.ex[x.id]||{});if(t.checked)s[m]=true;else delete s[m];
    // A tick keeps the numbers in the boxes; an untick drops them unless they were changed by hand
    const b=document.querySelector(`[data-row="${m}"]`);if(b){o.log=o.log||{};if(t.checked){if(!o.log[m])o.log[m]={...boxes(b),auto:1}}else if(o.log[m]?.auto)delete o.log[m]}
    // The last move finishes the session
    if(t.checked&&!(o.done||{})[x.id]&&parts(x).moves.every(p=>p.opt||s[p.k]))(o.done=o.done||{})[x.id]=dayFor(x)});
  if(f&&row&&row!='new'){const v=boxes(t.closest('.kg'));edit('w'+wk,o=>{(o.log=o.log||{})[row]=v})}
  if(t.id=='whenD'&&t.value)edit('w'+wk,o=>{(o.done=o.done||{})[x.id]=t.value})});

// FIGHT NIGHT HUB. It opens at the end of February, once the work is done.
const GOAL=36,OPENS=new Date(2027,1,28);
const total=()=>PLANS.reduce((a,_,i)=>a+done(i+1),0),earned=()=>!!hub.open||(today()>=OPENS&&total()>=GOAL);
function hubCard(){
  const c=$('hubCard'),n=total(),days=Math.round((OPENS-today())/DAY),pace=Math.min(GOAL,4*Math.max(0,Math.floor(since()/7)));
  if(live&&!hub.open&&earned()){edit('hub',o=>{o.open=iso(today())});return}
  c.className=earned()?'open':'';
  c.innerHTML=earned()?`<span aria-hidden="true">🏟️</span><div><h3>Fight Night Hub</h3><p>You earned it. Step inside.</p></div>`
    :`<span aria-hidden="true">🔒</span><div><h3>Fight Night Hub</h3><p><b>Earn the right to fight.</b> ${GOAL} sessions by 28 February.</p><div class="xp"><i style="width:${Math.min(100,n/GOAL*100)}%"></i></div><p>${n} of ${GOAL} · ${n>=GOAL?'Work done! Opens in '+days+(days==1?' day':' days'):days<=0?GOAL-n+' more and it opens':n>=pace?'On pace. Keep going':pace-n+' behind pace. Go and get it'}</p></div>`}
const RING=['Power Chord','The Mosh Pit','Kid Distortion','Three-Chord Thunder','Stage Dive','The Encore','Feedback','Circle Pit','The Headliner','Loud Hands','Drop D','The Soundcheck','Double Kick','Last Orders'];
const KIT=['Gloves','Wraps','Boots','Gum shield','Groin guard','Shorts and vest','Water and towel','Paperwork for the organisers','Food for after','Walkout song sent over'];
const field=(k,label,ph,big)=>`<label>${label}${big?`<textarea data-h="${k}" rows="3" maxlength="1500" placeholder="${ph}">${esc(hub[k]||'')}</textarea>`:`<input data-h="${k}" maxlength="60" autocomplete="off" placeholder="${ph}" value="${esc(hub[k]||'')}">`}</label>`;
const bill=()=>{const b=$('billBig');if(b)b.innerHTML=`<small>Media Fight Night · 6 May</small><b>${esc(hub.ring||'Your ring name')}</b><i>vs</i><b>${esc(hub.opp||'To be announced')}</b><small>${hub.song?'🎵 '+esc(hub.song):'3 x 2 minutes'}</small>`};
function openHub(){
  $('hBody').innerHTML=earned()?`<div id="billBig"></div>
<h3>Your corner</h3>${field('ring','Ring name','For example, Power Chord')}<button class="btn" id="ringMe">🎲 Give me a ring name</button>${field('song','Walkout song','Artist and title')}
<h3>Your opponent</h3>${field('opp','Name','You find out in early March')}<label>Stance<select data-h="stance">${['','Orthodox','Southpaw','Switches'].map(s=>`<option value="${s}"${s==(hub.stance||'')?' selected':''}>${s||'Not sure yet'}</option>`).join('')}</select></label>${field('good','What they do well','From sparring',1)}${field('gaps','Where they leave gaps','For example, drops the right hand after the jab',1)}
<h3>Kit bag <small id="kN"></small></h3>${KIT.map((k,i)=>`<label class="tick"><input type="checkbox" data-kit="${i}"${(hub.kit||{})[i]?' checked':''}><span>${k}</span></label>`).join('')}`
    :`<div id="gate"><span aria-hidden="true">🔒</span><h3>Not yet, champ</h3><p>${GOAL} sessions by 28 February is 4 a week. You’ve done ${total()}.</p><p>Miss the date and it still opens, as soon as you hit ${GOAL}.</p><p><b>What’s inside</b><br>Your fight poster, ring name, walkout song, opponent notes and kit bag.</p></div>`;
  bill();kitN();if(!$('hub').open)$('hub').showModal();$('hub').scrollTop=0}
const kitN=()=>{const k=$('kN');if(k)k.textContent=Object.values(hub.kit||{}).filter(Boolean).length+' of '+KIT.length+' packed'};
$('hubCard').onclick=openHub;$('hX').onclick=()=>$('hub').close();
$('hBody').onclick=e=>{if(e.target.id=='ringMe'){const left=RING.filter(n=>n!=hub.ring),n=left[Math.floor(Math.random()*left.length)];edit('hub',o=>{o.ring=n});document.querySelector('[data-h=ring]').value=n;bill()}};
$('hBody').addEventListener('input',e=>{const{h}=e.target.dataset,v=e.target.value;if(h){edit('hub',o=>{o[h]=v});bill()}});
$('hBody').addEventListener('change',e=>{const{kit}=e.target.dataset,v=e.target.checked;if(kit){edit('hub',o=>{(o.kit=o.kit||{})[kit]=v});kitN()}});
$('comboCard').onclick=()=>{show('timer');const x=window.mfnWeek().find(x=>x.id=='shadow');window.mfnTimer.load(...x.timer,x)};

// The adductor and abductor used to be one exercise: give each its own copy of what was logged
const split=d=>{const t=d.ex?.strength?.thigh,l=d.log?.thigh??(d.kg?.thigh!=null?{kg:d.kg.thigh}:null);if(!t&&!l)return d;
  const o=JSON.parse(JSON.stringify(d));if(t){Object.assign(o.ex.strength,{add:true,abd:true});delete o.ex.strength.thigh}if(l){o.log={...o.log,add:l,abd:l};delete o.log.thigh;if(o.kg)delete o.kg.thigh}return o};
// Puts an exercise in the list for good (or back in it), and logs it for the week
const keepOwn=(n,v,id,w)=>{const old=ownAll().find(e=>e.n.toLowerCase()==n.toLowerCase()),k=old?old.id:id;
  if(!old||old.off)window.mfn.setSettings({own:old?ownAll().map(e=>e.id==k?{...e,off:false}:e):[...ownAll(),{id:k,n,...v}]});
  edit('w'+w,o=>{(o.log=o.log||{})[k]=v;((o.ex=o.ex||{}).strength=o.ex.strength||{})[k]=true})};
// Exercises added before this version belonged to one week
const adopt=()=>{for(let w=1;w<=19;w++){const old=W(w).extra;if(!old)continue;edit('w'+w,o=>{delete o.extra});for(const{id,n,...v}of old)keepOwn(n,v,id,w)}};
// SAVING
const msg=(t,retry)=>{$('msg').textContent=t;$('msg').hidden=!t;if(retry){const b=document.createElement('button');b.textContent='Try again';b.onclick=()=>{fail=false;flush()};$('msg').append(b)}};
function edit(id,fn){if(!live)return;const o=JSON.parse(JSON.stringify(id=='hub'?hub:weeks[id]||{}));fn(o);if(id=='hub')hub=o;else weeks[id]=o;dirty.add(id);paint();clearTimeout(timer);timer=setTimeout(flush,300)}
async function flush(){
  if(busy||!db)return;busy=true;
  while(dirty.size){const id=[...dirty][0];dirty.delete(id);
    try{await db.doc(id=='hub'?'camp/hub':'weeks/'+id).set(id=='hub'?hub:weeks[id]);fail=false;msg('')}
    catch(e){dirty.add(id);fail=true;msg('That didn’t save. Keep the app open.',true);break}}
  busy=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!fail){clearTimeout(timer);flush()}});

// GETTING ABOUT
const go=n=>{wk=Math.max(1,Math.min(19,n));build()};
const show=t=>{document.querySelectorAll('.tab').forEach(s=>s.hidden=s.id!='tab-'+t);document.querySelectorAll('#tabs button').forEach(b=>b.dataset.t==t?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));document.body.classList.toggle('fun',t=='progress');scrollTo(0,0);if(t=='progress')chart()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.t)};
$('prev').onclick=()=>go(wk-1);$('next').onclick=()=>go(wk+1);
$('strip').onclick=e=>{const b=e.target.closest('button');if(b){go(+b.dataset.w);show('train')}};
$('nudge').onclick=()=>{show('progress');$('ci').open=true;$('ci').scrollIntoView()};
for(const k of['p1','p2','energy','rest'])$(k).addEventListener('change',e=>{const t=e.target,v=t.value===''?null:Math.max(+t.min||0,Math.min(+t.max||10,+t.value));edit('w'+wk,o=>{if(v==null||isNaN(v))delete o[k];else o[k]=v})});
$('notes').addEventListener('input',e=>{const v=e.target.value;edit('w'+wk,o=>{o.notes=v})});
$('dry').addEventListener('change',e=>{const v=e.target.checked;edit('w'+wk,o=>{o.dry=v})});

const names=()=>{$('n-p1').textContent=NAME('p1')+' pain';$('n-p2').textContent=NAME('p2')+' pain';PLANS=Array.from({length:19},(_,i)=>plan(i+1));build()};
window.mfn.onSettings(names);names();show('train');
window.mfnWeek=()=>PLANS[nowWeek()-1];
window.mfnDone=id=>{const x=PLANS[wk-1].find(p=>p.id==id);if(x)edit('w'+wk,o=>{(o.done=o.done||{})[id]=o.done[id]||dayFor(x)});show('train')};
// A new day while the app was away
let seen=since();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&since()!=seen){seen=since();go(nowWeek())}});
addEventListener('resize',chart);
(async()=>{
  try{db=await window.claude?.use('db')}catch(e){}
  if(!db)return msg('Your phone isn’t letting this app save. Check Chrome isn’t in Incognito.');
  db.collection('camp').onSnapshot(s=>{s.docs.forEach(d=>{if(d.id=='hub'&&!dirty.has('hub')&&!busy)hub=d.data()});paint()});
  db.collection('weeks').onSnapshot(s=>{
    s.docs.forEach(d=>{if(!dirty.has(d.id)&&!busy)weeks[d.id]=split(d.data())});
    if(!live){live=true;msg('');adopt()}
    paint()});
})();
}
