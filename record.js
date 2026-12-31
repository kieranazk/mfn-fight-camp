// A real coach: short recordings, kept in this phone's storage and never uploaded.
{
const el=i=>document.getElementById(i),MOVES6=['jab','backhand','hook','left','slip','body'];
const LIST=[...MOVES6.map(k=>[k,MOVE[k],'']),['work','“Come on, let’s go!”','Start of a round. Optional'],['push','“Hands up!”','Now and then. Optional'],['ten','“Last ten seconds!”','Optional'],['rest','“Time! Deep breaths.”','Start of a rest. Optional'],['end','“That’s it, well done!”','The final bell. Optional']];
const store=(mode,run)=>new Promise((ok,no)=>{const o=indexedDB.open('mfn-voice',1);o.onupgradeneeded=()=>o.result.createObjectStore('v');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('v',mode),q=run(t.objectStore('v'));t.oncomplete=()=>{ok(q);o.result.close()};t.onerror=t.onabort=()=>no(t.error)}});
let have={},mic=null,rec=null,now='',stop=0,note='';
const all=async()=>{const q=await store('readonly',s=>[s.getAllKeys(),s.getAll()]);return Object.fromEntries(q[0].result.map((k,i)=>[k,q[1].result[i]]))};
const ready=()=>MOVES6.every(k=>have[k]);
const draw=()=>{const n=MOVES6.filter(k=>have[k]).length;
  el('rBody').innerHTML=`<p>Get your trainer, or a loud mate, to shout each one into your phone. Ask them first. It stays on this phone.</p><p><b>${ready()?'All six moves are in!':n+' of 6 moves recorded'}</b></p>${note?`<p role="alert"><b>${note}</b></p>`:''}`
    +LIST.map(([k,t,s])=>`<div class="rr"><span>${t}${s?`<small>${s}</small>`:''}</span><button class="btn${now==k?' live':''}" data-r="${k}">${now==k?'■ Stop':have[k]?'Redo':'● Record'}</button><button class="btn" data-p="${k}" aria-label="Play ${esc(t)}"${have[k]?'':' hidden'}>▶</button></div>`).join('')
    +`<p style="margin-top:18px"><button class="btn solid" id="useMine"${ready()?'':' disabled'}>Use this coach</button></p>${Object.keys(have).length?'<p><button class="btn" id="wipe">Delete all recordings</button></p>':''}`};
const end=()=>{clearTimeout(stop);if(rec?.state=='recording')rec.stop()};
const quiet=()=>{mic?.getTracks().forEach(t=>t.stop());mic=null};
const record=async k=>{
  if(now){const was=now;end();if(was==k)return;await new Promise(r=>setTimeout(r,250))}
  try{mic=mic||await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}
  catch{note='MFN needs your microphone for this. Allow it in your phone’s settings for the app, then try again.';return draw()}
  const bits=[];note='';rec=new MediaRecorder(mic);rec.ondataavailable=e=>bits.push(e.data);
  rec.onstop=async()=>{now='';try{const b=await new Blob(bits).arrayBuffer();if(b.byteLength<200)throw 0;await store('readwrite',s=>s.put(b,k));have[k]=b}catch{note='That one didn’t save. Try again.'}draw();if(!el('rec').open)quiet()};
  rec.start();now=k;draw();stop=setTimeout(end,4000)};
let ctx=null;
const hear=async k=>{ctx=ctx||new AudioContext();await ctx.resume();const s=ctx.createBufferSource();s.buffer=await ctx.decodeAudioData(have[k].slice(0));s.connect(ctx.destination);s.start()};
let sure=false;
el('rBody').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const{r,p}=b.dataset;
  if(r)record(r);if(p)hear(p);
  if(b.id=='useMine'){window.mfnUseVoice('mine');el('rec').close()}
  if(b.id=='wipe'){if(!sure){sure=true;b.textContent='Tap again to delete them';return}sure=false;await store('readwrite',s=>s.clear());have={};window.mfnUseVoice('lewis');draw()}};
el('rX').onclick=()=>el('rec').close();el('rec').onclose=()=>{end();quiet();sure=false};
window.mfnVoice={all,ready,open:()=>{note='';draw();el('rec').showModal()}};
all().then(a=>{have=a}).catch(()=>{});
}
