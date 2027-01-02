// The round timer. Times come from the clock, so a slow phone doesn't drift.
{
const el=i=>document.getElementById(i),mm=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
let from=null,run=false,next=0,lastCall='',toPush=3,set={rounds:3,work:120,rest:60},steps=[],i=0,end=0,left=0,running=false,tick=0,clacked=false,ctx=null,wake=null;
const STEP={rounds:['Rounds',1,1,20],work:['Round length',15,15,600],rest:['Rest',15,0,300]};
const sound=(f,at,len,type='sine',vol=.5)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+len)};
const bell=n=>{if(!ctx)return;for(let k=0;k<n;k++)for(const[f,v]of[[830,.5],[1245,.3],[2075,.2]])sound(f,k*.32,1.3,'sine',v);navigator.vibrate?.(n>1?[250,100,250,100,250]:400)};
const clack=()=>{if(ctx){sound(1500,0,.06,'square',.3);sound(1500,.16,.06,'square',.3)}navigator.vibrate?.(120)};
// THE COACH. Recorded clips, or the person's own recordings from record.js.
let call={on:true,crowd:true,size:1,speed:1,voice:'lewis'};try{const s=JSON.parse(localStorage.getItem('mfn-coach'));if(s)call={...call,...s}}catch{}
const keep=()=>{try{localStorage.setItem('mfn-coach',JSON.stringify(call))}catch{}};
let coach=null,crowd=null,cheers=null,base=null,out=null,room=null,roar=null,playing=[],used={},asked='';
const GAP=[4,2.4,1.3],ROOM={work:.4,off:.25,'':.32};
const decode=b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no)),fetchClip=async f=>decode(await(await fetch('audio/'+f)).arrayBuffer());
// The person's recordings, with the quiet ends cut off and the volume evened out
const tidy=buf=>{const d=buf.getChannelData(0),n=Math.round(buf.sampleRate*.01),e=[];for(let i=0;i+n<d.length;i+=n){let s=0;for(let j=i;j<i+n;j++)s+=d[j]*d[j];e.push(Math.sqrt(s/n))}
  const top=Math.max(...e,1e-4),a=e.findIndex(v=>v>top*.12),z=e.findLastIndex(v=>v>top*.08),at=Math.max(0,a*.01-.03);return{buf,at,len:Math.min(buf.duration-at,(z-a)*.01+.1),vol:Math.min(8,.32/top)}};
const load=()=>{if(!ctx)return;
  if(!base){out=ctx.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=4;out.connect(ctx.destination);room=ctx.createGain();room.gain.value=0;room.connect(ctx.destination);
    base=Promise.all([fetchClip('crowd.mp3').then(b=>crowd=b),fetchClip('cheer.mp3').then(b=>cheers=b)]).then(noise).catch(()=>{base=null})}
  const v=call.voice;if(asked==v&&v!='mine')return;asked=v;
  (v=='mine'?window.mfnVoice.all().then(async all=>{const m={};for(const[k,b]of Object.entries(all))m[k]=[tidy(await decode(b.slice(0)))];return m})
    :fetchClip(v+'.mp3').then(buf=>Object.fromEntries(Object.entries(VOICES[v]).map(([k,l])=>[k,l.map(([at,len])=>({buf,at,len,vol:1}))])))).then(m=>{if(call.voice==v)coach=m}).catch(()=>{asked=''})};
const play=(c,after,vol,to)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=c.buf;g.gain.value=vol*c.vol;s.connect(g).connect(to);s.start(ctx.currentTime+after,c.at,c.len);playing.push(s);s.onended=()=>{playing=playing.filter(p=>p!=s)};return after+c.len};
// One clip, 'after' seconds from now. Gives back when it ends.
const clip=(k,after=0)=>{const l=coach?.[k];if(!l)return after;let i;do i=Math.floor(Math.random()*l.length);while(l.length>1&&i==used[k]);used[k]=i;return play(l[i],after,1,out)};
const hush=()=>{playing.forEach(s=>{try{s.stop()}catch{}});playing=[]};
// The crowd: louder in a round, quieter in a rest, gone when the timer stops
const noise=()=>{
  if(!crowd||!room)return;const want=running&&call.crowd&&!run;
  if(want&&!roar){roar=ctx.createBufferSource();roar.buffer=crowd;roar.loop=true;roar.loopStart=.4;roar.loopEnd=16.4;roar.connect(room);roar.start(0,.4)}
  room.gain.setTargetAtTime(want?ROOM[steps[i]?.[3]||'']:0,ctx.currentTime,.5);
  if(!want&&roar){const s=roar;roar=null;s.stop(ctx.currentTime+2.5)}};
const cheer=v=>{if(call.crowd&&!run&&cheers)play({buf:cheers,at:0,len:cheers.duration,vol:1},0,v,ctx.destination)};
const pick=()=>{const all=call.size==0?COMBOS[0]:call.size==1?[...COMBOS[0],...COMBOS[1],...COMBOS[1]]:[...COMBOS[1],...COMBOS[2],...COMBOS[2]];let c;do c=all[Math.floor(Math.random()*all.length)];while(c.join()==lastCall);lastCall=c.join();return c};
// Shouts a combo, or now and then a word of encouragement. Gives back the seconds until the next.
const shout=()=>{
  if(--toPush<0&&coach?.push){toPush=3+Math.floor(Math.random()*3);return clip('push')+.5}
  const c=pick();el('call').textContent=c.map(m=>MOVE[m]).join(', ');let t=0;if(coach?.jab&&call.voice=='mine')for(const m of c)t=clip(m,t)+.06;else t=clip(c.join('_'));return Math.max(t,c.length*.6)+GAP[call.speed]};
const calling=()=>call.on&&!run;
const caller=()=>{
  const on=(k,v,t)=>`<button data-c="${k}" data-v="${v}" aria-pressed="${call[k]==v}">${t}</button>`,tick=(k,t)=>`<label class="tick"><input type="checkbox" data-on="${k}" id="c-${k}"${call[k]?' checked':''}><span>${t}</span></label>`;
  el('caller').innerHTML=run?'':`<div class="ticks">${tick('on','📣 Coach')+tick('crowd','🏟️ Crowd')}</div>`+(call.on?`<div class="chips">${on('size',0,'Short combos')+on('size',1,'Mixed')+on('size',2,'Long')}</div><div class="chips">${on('speed',0,'Calm')+on('speed',1,'Steady')+on('speed',2,'Relentless')}</div><div class="chips">${on('voice','lewis','Voice 1')+on('voice','fable','Voice 2')+on('voice','mine','🎙️ Real coach')}</div>`:'')};
el('caller').onclick=e=>{const{c,v}=e.target.dataset;if(!c)return;if(v=='mine'){window.mfnVoice.open();if(!window.mfnVoice.ready())return}
  call[c]=c=='voice'?v:+v;keep();caller()};
el('caller').onchange=e=>{const k=e.target.dataset.on;if(k){call[k]=e.target.checked;keep();caller();el('c-'+k).focus()}};
const plan=()=>{steps=[['Get ready',10,1,'']];for(let r=1;r<=set.rounds;r++){steps.push(['Work',set.work,r,'work']);if(r<set.rounds&&set.rest)steps.push(['Rest',set.rest,r,'off'])}};
const stay=async on=>{try{if(on)wake=await navigator.wakeLock?.request('screen');else{await wake?.release();wake=null}}catch{}};
const draw=()=>{
  const s=steps[i],idle=!running&&i==0&&left==steps[0][1],over=i>=steps.length;
  el('phase').textContent=over?'All done!':idle?'Ready':running?s[0]:'Paused';el('clock').textContent=over?'0:00':mm(idle?set.work:left);
  el('round').textContent=over?set.rounds+' rounds in the bank':idle?set.rounds+' x '+mm(set.work)+', '+mm(set.rest)+' rest':'Round '+s[2]+' of '+set.rounds;
  el('face').className=over||idle?'':s[3];el('go').textContent=running?'Pause':over?'Go again':idle?'Start':'Carry on';el('steppers').hidden=el('presets').hidden=el('caller').hidden=!(idle||over);el('call').hidden=!(calling()&&running&&s[3]=='work');el('tDone').hidden=!(over&&from);if(from)el('tDone').textContent='✅ Mark '+from.name+' done'};
const reset=()=>{running=false;clearInterval(tick);plan();i=0;left=steps[0][1];stay(false);presets();controls();caller();hush();noise();draw()};
const loop=()=>{
  const now=Date.now();
  while(running&&now>=end){i++;clacked=false;
    if(i>=steps.length){running=false;clearInterval(tick);left=0;stay(false);bell(3);noise();cheer(1);if(calling())clip('end',1.4);break}
    end+=steps[i][1]*1000;el('call').textContent='Hands up!';toPush=3;noise();if(now<end){const w=steps[i][3]=='work';bell(w?1:2);hush();if(!w)cheer(.6);if(calling()){next=now+(clip(w?'work':'rest',w?.9:1.3)+.6)*1000}}}
  if(running){left=Math.max(0,Math.ceil((end-now)/1000));if(left<=10&&!clacked&&steps[i][3]=='work'&&steps[i][1]>20){clacked=true;clack();if(calling()){next=Infinity;el('call').textContent='Empty the tank!';clip('ten',.5)}}
    if(calling()&&steps[i][3]=='work'&&now>=next&&left>12)next=now+shout()*1000}
  draw()};
el('go').onclick=()=>{
  try{ctx=ctx||new AudioContext();ctx.resume()}catch{}
  if(running){left=Math.max(1,Math.ceil((end-Date.now())/1000));running=false;clearInterval(tick);stay(false);hush();noise();return draw()}
  if(i>=steps.length)reset();
  running=true;next=Date.now()+2000;end=Date.now()+left*1000;stay(true);clearInterval(tick);tick=setInterval(loop,100);if(!run&&(call.on||call.crowd))load();noise();loop()};
el('reset').onclick=reset;
const controls=()=>{el('steppers').innerHTML=Object.entries(STEP).map(([k,[name]])=>`<div><span>${name}</span><button data-k="${k}" data-d="-1" aria-label="Less: ${name}">−</button><output>${k=='rounds'?set[k]:mm(set[k])}</output><button data-k="${k}" data-d="1" aria-label="More: ${name}">+</button></div>`).join('')};
el('steppers').onclick=e=>{const{k,d}=e.target.dataset;if(!k)return;const[,by,lo,hi]=STEP[k];set={...set,[k]:Math.max(lo,Math.min(hi,set[k]+by*d))};reset();document.querySelector(`#steppers [data-k=${k}][data-d="${d}"]`).focus()};
const ready=()=>[['Fight night',null,3,120,60],...window.mfnWeek().filter(x=>x.timer).map(x=>[x.id=='shadow'?'Shadowboxing':'Run efforts',x.id,...x.timer])];
const presets=()=>{el('presets').innerHTML=ready().map(([n,id,r,w,b])=>`<button data-p="${r},${w},${b}" data-id="${id||''}" aria-pressed="${(from?.id||'')==(id||'')&&r==set.rounds&&w==set.work&&b==set.rest}">${n}: ${r} x ${mm(w)}</button>`).join('')};
el('presets').onclick=e=>{const{p,id}=e.target.dataset;if(p)window.mfnTimer.load(...p.split(',').map(Number),window.mfnWeek().find(x=>x.id==id))};
el('tDone').onclick=()=>{window.mfnDone(from.id);from=null;reset()};
window.mfnUseVoice=v=>{call.voice=v;asked='';coach=null;keep();caller()};
window.mfnTimer={busy:()=>running||i>0,load:(rounds,work,rest,x)=>{from=x?{id:x.id,name:x.n}:null;run=x?.id=='cardio';set={rounds,work,rest};reset()},start:()=>{if(!running)el('go').click()}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&running){stay(true);loop()}});
reset();
}
