// The round timer. Times come from the clock, so a slow phone doesn't drift.
{
const el=i=>document.getElementById(i),mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
let from=null,run=false,next=0,lastCall='',set={rounds:3,work:120,rest:60},steps=[],i=0,end=0,left=0,running=false,tick=0,clacked=false,ctx=null,wake=null;
const STEP={rounds:['Rounds',1,1,20],work:['Round length',15,15,600],rest:['Rest',15,0,300]};
const sound=(f,at,len,type='sine',vol=.5)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+len)};
const bell=n=>{if(!ctx)return;for(let k=0;k<n;k++)for(const[f,v]of[[830,.5],[1245,.3],[2075,.2]])sound(f,k*.32,1.3,'sine',v);navigator.vibrate?.(n>1?[250,100,250,100,250]:400)};
const clack=()=>{if(ctx){sound(1500,0,.06,'square',.3);sound(1500,.16,.06,'square',.3)}navigator.vibrate?.(120)};
// THE CALLER. Its settings stay on this phone.
let call={on:true,level:-1,speed:1,words:true};try{call={...call,...JSON.parse(localStorage.getItem('mfn-caller'))}}catch{}
const keep=()=>{try{localStorage.setItem('mfn-caller',JSON.stringify(call))}catch{}};
const GAP=[4.5,3,1.8],level=()=>call.level<0?[0,1,2,2][phase(nowWeek())]:call.level;
const say=(t,fast)=>{const s=window.speechSynthesis;if(!s)return;s.cancel();const u=new SpeechSynthesisUtterance(t),v=s.getVoices().filter(v=>v.lang.replace('_','-').startsWith('en'));u.lang='en-GB';u.voice=v.find(v=>/en.GB/.test(v.lang)&&v.localService)||v.find(v=>/en.GB/.test(v.lang))||v[0]||null;u.rate=fast?1.25:1.1;u.volume=1;s.speak(u)};
const shout=t=>{el('call').textContent=t;say(t,call.speed>1)};
const combo=()=>{const all=COMBOS.slice(0,level()+1).flat();let c,t;do{c=all[Math.floor(Math.random()*all.length)];t=c.map(m=>m[call.words?0:1]).join(', ')}while(t==lastCall);lastCall=t;shout(t[0].toUpperCase()+t.slice(1));return GAP[call.speed]+c.length*.75};
const calling=()=>call.on&&!run;
const caller=()=>{
  const on=(k,v,t)=>`<button data-c="${k}" data-v="${v}" aria-pressed="${(k=='level'?level():+call[k])==v}">${t}</button>`;
  el('caller').innerHTML=run?'':`<label class="tick"><input type="checkbox" id="cOn"${call.on?' checked':''}><span>📣 Call combos</span></label>`+(call.on?`<div class="chips">${on('level',0,'Jab and cross')+on('level',1,'+ Hooks')+on('level',2,'Everything')}</div><div class="chips">${on('speed',0,'Calm')+on('speed',1,'Steady')+on('speed',2,'Fast')}</div><div class="chips">${on('words',1,'Say “jab, cross”')+on('words',0,'Say “1, 2”')}</div>`:'')};
el('caller').onclick=e=>{const{c,v}=e.target.dataset;if(!c)return;call[c]=c=='words'?!!+v:+v;keep();caller()};
el('caller').onchange=e=>{if(e.target.id=='cOn'){call.on=e.target.checked;keep();caller()}};
const plan=()=>{steps=[['Get ready',10,1,'']];for(let r=1;r<=set.rounds;r++){steps.push(['Work',set.work,r,'work']);if(r<set.rounds&&set.rest)steps.push(['Rest',set.rest,r,'off'])}};
const stay=async on=>{try{if(on)wake=await navigator.wakeLock?.request('screen');else{await wake?.release();wake=null}}catch{}};
const draw=()=>{
  const s=steps[i],idle=!running&&i==0&&left==steps[0][1],over=i>=steps.length;
  el('phase').textContent=over?'All done!':idle?'Ready':running?s[0]:'Paused';el('clock').textContent=over?'0:00':mm(idle?set.work:left);
  el('round').textContent=over?set.rounds+' rounds in the bank':idle?set.rounds+' x '+mm(set.work)+', '+mm(set.rest)+' rest':'Round '+s[2]+' of '+set.rounds;
  el('face').className=over||idle?'':s[3];el('go').textContent=running?'Pause':over?'Go again':idle?'Start':'Carry on';el('steppers').hidden=el('presets').hidden=el('caller').hidden=!(idle||over);el('call').hidden=!(calling()&&running&&s[3]=='work');el('tDone').hidden=!(over&&from);if(from)el('tDone').textContent='✅ Mark '+from.name+' done'};
const reset=()=>{running=false;clearInterval(tick);plan();i=0;left=steps[0][1];stay(false);presets();controls();caller();window.speechSynthesis?.cancel();draw()};
const loop=()=>{
  const now=Date.now();
  while(running&&now>=end){i++;clacked=false;next=now+2500;el('call').textContent='Hands up';
    if(i>=steps.length){running=false;clearInterval(tick);left=0;stay(false);bell(3);break}
    end+=steps[i][1]*1000;if(now<end)bell(steps[i][3]=='work'?1:2)}
  if(running){left=Math.max(0,Math.ceil((end-now)/1000));if(left<=10&&!clacked&&steps[i][3]=='work'&&steps[i][1]>20){clacked=true;clack();if(calling()){next=Infinity;setTimeout(()=>running&&shout('Last ten! Jab, cross, go!'),500)}}
    if(calling()&&steps[i][3]=='work'&&now>=next&&left>11)next=now+combo()*1000}
  draw()};
el('go').onclick=()=>{
  try{ctx=ctx||new AudioContext();ctx.resume()}catch{}
  if(calling()&&!running)say(' ')
  if(running){left=Math.max(1,Math.ceil((end-Date.now())/1000));running=false;clearInterval(tick);stay(false);window.speechSynthesis?.cancel();return draw()}
  if(i>=steps.length)reset();
  running=true;next=Date.now()+2000;end=Date.now()+left*1000;stay(true);clearInterval(tick);tick=setInterval(loop,200);loop()};
el('reset').onclick=reset;
const controls=()=>{el('steppers').innerHTML=Object.entries(STEP).map(([k,[name]])=>`<div><span>${name}</span><button data-k="${k}" data-d="-1" aria-label="Less: ${name}">−</button><output>${k=='rounds'?set[k]:mm(set[k])}</output><button data-k="${k}" data-d="1" aria-label="More: ${name}">+</button></div>`).join('')};
el('steppers').onclick=e=>{const{k,d}=e.target.dataset;if(!k)return;const[,by,lo,hi]=STEP[k];set={...set,[k]:Math.max(lo,Math.min(hi,set[k]+by*d))};reset();document.querySelector(`#steppers [data-k=${k}][data-d="${d}"]`).focus()};
const ready=()=>[['Fight night',null,3,120,60],...window.mfnWeek().filter(x=>x.timer).map(x=>[x.id=='shadow'?'Shadowboxing':'Run efforts',x.id,...x.timer])];
const presets=()=>{el('presets').innerHTML=ready().map(([n,id,r,w,b])=>`<button data-p="${r},${w},${b}" data-id="${id||''}" aria-pressed="${(from?.id||'')==(id||'')&&r==set.rounds&&w==set.work&&b==set.rest}">${n}: ${r} x ${mm(w)}</button>`).join('')};
el('presets').onclick=e=>{const{p,id}=e.target.dataset;if(p)window.mfnTimer.load(...p.split(',').map(Number),window.mfnWeek().find(x=>x.id==id))};
el('tDone').onclick=()=>{window.mfnDone(from.id);from=null;reset()};
window.mfnTimer={load:(rounds,work,rest,x)=>{from=x?{id:x.id,name:x.n}:null;run=x?.id=='cardio';set={rounds,work,rest};reset()},start:()=>{if(!running)el('go').click()}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running){stay(true);loop()}});
reset();
}
