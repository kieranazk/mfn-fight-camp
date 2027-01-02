// The plan: what to do each week, and a drawing for each move.
const SET=()=>window.mfn.settings(),NAME=k=>SET()[k]||(k=='p1'?'Sore spot 1':'Sore spot 2'),WHERE=()=>SET().where?', '+SET().where:'';
const EASY=[4,8,12,16];
const phase=w=>w<6?0:w<10?1:w<18?2:3, PH=['Base','Build','Fight prep','Taper'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KG={ // suggested weight for weeks 1 to 17; weeks 4, 8, 12, 16 are lighter
 sq:[30,40,45,40,50,55,55,45,60,60,60,50,60,60,60,50,50],
 split:[16,16,16,12,16,16,20,16,20,20,20,16,20,20,20,16,16], // one kettlebell
 rdl:[8,10,10,8,10,12,12,10,12,12,12,10,14,14,14,10,10],
 row:[10,12,12,10,12,14,14,12,14,14,14,12,14,14,14,12,12],
 curl:[20,25,25,20,30,30,30,25,30,30,30,25,30,30,30,25,25],
 ext:[10,10,10,10,15,15,15,10,15,15,15,10,15,15,15,10,10],
 calf:[50,60,60,50,70,70,75,60,75,75,75,60,80,80,80,60,60],
 thigh:[40,50,50,40,50,60,60,50,60,60,60,50,60,60,60,50,50],
 pal:[5,5,5,5,7.5,7.5,7.5,5,10,10,10,7.5,10,10,10,7.5,7.5],
 rot:[0,0,0,0,0,7.5,7.5,5,10]};
// One planned run a week. Weeks 1, 4, 8, 12 and 16 are easy: run, bike or swim.
const JOG=(mins,b)=>({n:'Cardio',b,t:'Cardio: '+b,s:mins,l:['Keep to a pace where you can talk. Walk breaks are fine','Pick flat, soft ground where you can','Running more? Add one short, easy run at a time, and only if the last one felt fine the next morning','Not the day before boxing','Sore or swollen joint? Do the same time on the bike']});
const SPRINTS=(n,rest)=>({n:'Cardio',b:n+' x 2 min hard',t:'Cardio: 2-minute efforts',timer:[n,120,rest],s:n+' x 2 minutes hard, '+(rest==60?'1 minute':rest==90?'90 seconds':'2 minutes')+' walking between.',l:['10 minutes easy jog first, 5 minutes easy after','Hard means only a few words at a time, not flat out','Build up over the first two','Not the day before boxing','Sore or swollen joint? Do the same efforts on the bike']});
const RUNS={2:JOG('20 minutes, easy.','20 min jog'),3:JOG('25 minutes, easy.','25 min jog'),5:JOG('About 30 to 40 minutes, easy.','5k jog'),6:SPRINTS(4,120),7:SPRINTS(5,120),9:JOG('About 30 to 40 minutes, easy.','5k jog'),10:SPRINTS(5,90),11:JOG('Easy pace all the way.','5k jog'),13:SPRINTS(6,90),14:JOG('Easy pace all the way.','5k jog'),15:SPRINTS(6,60),17:SPRINTS(4,120),18:JOG('20 minutes, easy. Finish feeling fresh.','20 min jog')};
const cardio=w=>{const c=RUNS[w]?{...RUNS[w],l:[...RUNS[w].l,...(phase(w)==2?['Skip this if you spar twice this week']:[])]}:{n:'Cardio',b:w==1?'30 min easy':'25 min easy',t:'Cardio: easy one',s:w==1?'30 minutes easy: run, bike or swim.':'25 minutes easy: run, bike or swim. Easier week, so keep it gentle.',l:['Keep to a pace where you can talk','Sore or swollen joint? Take the bike or pool']};return c};
// After '@' comes the suggested weight, for the boxes only, then what it counts
function plan(w){const K=(k,what='')=>' @'+KG[k][w-1]+(what&&'|'+what);
  const p=phase(w),e=EASY.includes(w),sets=e||p==2?2:3,a=[];
  if(w==19)return[
    {id:'box1',day:1,n:'Boxing',b:'Tue 7:30am, light',t:'Tuesday: light boxing',s:'7:30am. Sharp and short.',l:['No sparring, no hard bag rounds']},
    {id:'shadow',n:'Shadow',b:'2 light rounds',timer:[2,120,60],t:'Shadowboxing',s:'2 light rounds, any day before Thursday.',l:['2 minutes on, 1 minute off','Fast hands, relaxed shoulders, stop while fresh']},
    {id:'fight',day:3,n:'Fight night',b:'Thu, 3 x 2 min',t:'Thursday: Media Fight Night',s:'3 x 2 minutes.',l:['Pack gloves, wraps, shoes, water and any medical paperwork','Eat a familiar meal 3 to 4 hours before','Only box if you are cleared and feel well']}];
  const spar=p==2?['If cleared: spar once this week, twice at most','With two spars, skip the run',...(w==17?['Last hard sparring of the camp this week']:[])]:p==3?['No hard sparring now']:['Technique only, no sparring yet'];
  a.push({id:'box1',day:1,n:'Boxing',b:'Tue 7:30am',t:'Tuesday: boxing',s:'7:30am'+WHERE()+'.',l:['Ask your trainer for one thing to work on this week',...spar]});
  a.push({id:'box2',day:3,n:'Boxing',b:'Thu 7:30am',t:'Thursday: boxing',s:p<3?'7:30am'+WHERE()+', then straight to work.':'7:30am. Keep it light, then straight to work.',l:[p<3?'Practise Tuesday’s one thing again':'No hard sparring now','Pack breakfast and work clothes the night before']});
  a.push({id:'strength',n:'Strength',b:p==3?'25 min, light':'50 min, Fri or Sat',t:'Strength',s:p==3?'25 minutes, light. Best on Friday or Saturday.':'About 50 minutes at the leisure centre. Best on Friday or Saturday.',l:p==3?['Medicine ball rotation: 2 x 4 each side, fast @3','One-arm row: 2 x 8 each side @10','Pallof press: 2 x 8 each side @5','No heavy legs']:[
    'Warm up: 2 easy rounds of shadowboxing, then 1 light set of squats',
    p==0?'🌀 Medicine ball woodchop: '+sets+' x 8 each side @4':p==1?'🌀 Cable rotation: '+sets+' x 6 each side'+K('rot'):'🌀 Medicine ball rotation: '+sets+' x 4 each side, fast @3',
    ...(p==1?['Medicine ball rotation: 1 x 6 each side, quick @3']:[]),
    '🌀 Pallof press: '+sets+' x 8 each side'+K('pal'),
    '🌀 One-arm dumbbell row: '+sets+' x 8 each side'+K('row'),
    'Barbell squat: '+sets+' x '+(p==0?8:p==1?6:5)+K('sq','with bar'),
    'Kettlebell split squat: '+sets+' x 8 each leg'+K('split'),
    'Dumbbell Romanian deadlift: '+sets+' x 8'+K('rdl','each hand'),
    'Hamstring curl: 2 x 10'+K('curl'),
    'Leg extension: 2 x 10 each leg'+K('ext'),
    'Calf raises on the leg press: 2 x 12'+K('calf'),
    'Dead bugs: 2 x 6 each side, lower back flat on the floor',
    'Optional: hamstring bridges, '+sets+' x 8, slow on the way down',
    'Optional: wall sits, '+sets+' x 30 seconds at a pain-free depth',
    'Optional: adductor machine, 1 x 12'+K('thigh'),
    'Optional: abductor machine, 1 x 12'+K('thigh'),
    'Right weight? You should finish each set with 2 to 3 good reps left. If it was a struggle or it hurt, go back to last week’s weight',
    'Short on time? Alternate an upper-body and a leg move, and skip the optional ones',
    ...(w==1?['First week: meant to feel easy while you learn the moves']:e?['Easier week: lighter weights and fewer sets, on purpose']:[])]});
  a.push({id:'cardio',...cardio(w)});
  const r=p==0?'3 rounds, slow and tidy.':p==1?(w<8?'4':'5')+' rounds, fast for the last 15 seconds.':p==2?'3 rounds at fight pace.':'2 to 3 rounds, light and sharp.';
  a.push({id:'shadow',n:'Shadow',b:'At home, any day',timer:[p==0||p==2?3:p==1?(w<8?4:5):2,120,60],t:'Shadowboxing',s:r+' At home, any day that suits.',l:['2 minutes on, 1 minute off','Round 1: jab and feet. Stay balanced, never cross them','Round 2: jab-cross, hands back to your chin','Round 3: throw, then slip, block or step off',...(p==1?['Extra rounds: picture an opponent and mix it up']:p==2?['Rehearse for your opponent’s height and stance']:[]),'Stand tall with soft knees. If your knee complains, sit and work your hands','Film one round']});
  a.push({id:'mobility',n:'Mobility',b:'10 min, once',t:'Mobility',s:'10 minutes, once a week. After strength, or on Sunday before your check-in.',l:[],fig:1});
  return a}
const STRETCHES=[
['Cat-cow','On hands and knees, breathe out and round your back, then breathe in and let it dip. 8 slow reps. Put a cushion under your knees.'],
['Open books','Lie on your side with knees bent and arms straight out in front, palms together. Keep your knees still, then lift your top arm up and over to the other side, following it with your eyes. 5 slow reps a side.'],
['Figure four','On your back, rest one ankle on the opposite knee. Hold behind that thigh and draw it towards you. 30 seconds a side.'],
['Hamstring','On your back, loop a towel round one foot and raise that leg with a slight bend in the knee. Stop at a mild stretch. 30 seconds a side.'],
['Calf','Hands on a wall, one foot back. Keep the back knee straight and heel down, then lean in. 30 seconds a side.'],
['Doorway chest','Rest your forearm on a door frame with your elbow just below shoulder height. Step through and turn gently away. 30 seconds a side. Ease off if your shoulder hurts.'],
['Legs up, slow breaths','Lie down with your calves on a chair. Breathe in for 4 and out for 6, for 1 to 2 minutes.']
];
const MOVES=[
['chop',/^Medicine ball woodchop/,'Start with the ball high on one side. Pull it down across your body to the opposite hip. Keep hold of the ball, go slowly, and let your back heel lift so your knee doesn’t twist.'],
['rot',/^Medicine ball rotation/,'Hold the ball by one hip. Drive off the floor and turn quickly to the other hip, then brake and reset. Keep hold of the ball. Your back foot pivots so your knee doesn’t twist.'],
['pal',/^Pallof press/,'Stand side-on to the cable, hands at your chest. Press straight out, pause for 2 seconds and bring it back. It will try to turn you: don’t let it.'],
['row',/^One-arm (dumbbell )?row/,'Rest one hand on a bench with your back flat. Pull the dumbbell to your hip, then lower it slowly. Keep your hips square to the floor.'],
['squat',/^Barbell squat/,'Rest the bar across your upper back with your feet about shoulder width. Sit down between your hips for 3 seconds with your whole foot on the floor, then drive up. Set the safety bars and stop above any depth that hurts.'],
['rdl',/^Dumbbell Romanian/,'Hold dumbbells by your thighs with soft knees. Push your hips back and slide the weights down your legs with a flat back. Stand up when you feel a mild hamstring stretch.'],
['split',/^Kettlebell split squat/,'Rest your back foot on a box or bench and hold the kettlebell close. Drop straight down for 2 to 3 seconds, then drive up through your whole front foot. Do all the reps on one leg, then swap.'],
['ext',/^Leg extension/,'Start with your weaker leg, then match its weight and reps on the other. Straighten your knee smoothly, pause for a second, then lower for 3. No swinging or kicking. Shorten the range if your knee or the front of your thigh hurts.'],
['cabrot',/^Cable rotation/,'Stand side-on to the cable with your arms fairly straight. Turn your hips, then your shoulders, to pull it across your body. Let the foot nearest the machine pivot, then return slowly.'],
['curl',/^Hamstring curl/,'Pull the pad down and back with your heels, then take 3 seconds to let it return. On a lying machine, curl your heels towards your bum instead.'],
['add',/^Optional: adductor machine/,'Inner thighs. Start with your knees apart and squeeze them together, then let them open slowly. Don’t force the stretch.'],
['abd',/^Optional: abductor machine/,'Outer thighs. Start with your knees together and push them apart, then come back slowly.'],
['bridge',/^Optional: hamstring bridges/,'Lie on your back with your feet a bit further away than usual, heels down. Lift your hips, then take 3 seconds to lower them.'],
['wall',/^Optional: wall sits/,'Slide your back down a wall and hold, with your feet well forward. Start high and only go lower if your knee is happy.'],
['calf',/^Calf raises/,'Put the balls of your feet on the lower edge of the plate, knees almost straight. Push through your toes, pause, then let your heels come back slowly. Keep the safety stops on.'],
['bugs',/^Dead bugs/,'Lie on your back, arms up, knees over hips. Lower the opposite arm and leg slowly, then swap. Keep your lower back pressed into the floor.'],
['jab',/^Round 1: jab/,'From your guard, snap your front hand straight out and back to your chin. Small step in with the front foot, then the back foot follows.'],
['cross',/^Round 2: jab-cross/,'Jab, then throw your back hand straight as you turn your back hip and heel. Your front hand returns to your chin.'],
['slip',/^Round 3: throw, then slip/,'Bend your knees a little and tilt your head just off the centre line, so the punch goes past. Hands stay up. It’s a small move, not a deep duck.']
];
let PLANS=Array.from({length:19},(_,i)=>plan(i+1));

const ICON={box1:'🥊',box2:'🥊',strength:'🏋️',cardio:'🏃',shadow:'👻',fight:'🔔',mobility:'🧘'};
const CHEER=['🦥 The sloth is winning.','🥚 One down. Cue the montage.','🐓 Two done. Chasing chickens.','🔥 Three done. Warming up.','🦍 Four done. Absolute unit.','🐆 Five done. One to go.','🏆 Full house! Feet up.'];
// The coach's combos, by length: short, medium and long. MOVE has the word to show for each.
const MOVE={jab:'Jab',backhand:'Backhand',hook:'Hook',left:'Left hook',slip:'Slip',body:'Backhand to body'};
const COMBOS=[
 ['jab','jab jab','jab backhand','backhand','left','jab slip','jab body','slip backhand','backhand left','backhand hook','jab hook'],
 ['jab jab backhand','jab backhand left','jab backhand hook','jab backhand slip','slip backhand left','jab body left','jab slip backhand','slip jab backhand','body left backhand','backhand hook slip'],
 ['jab backhand slip backhand','jab jab backhand left','jab backhand left slip','slip backhand left backhand','jab body left backhand','jab jab slip backhand','jab backhand hook backhand','slip jab backhand left']].map(l=>l.map(c=>c.split(' ')));
// Strength moves, and what to call them
const LIFTS={squat:'Squat',split:'Split squat',rdl:'Romanian deadlift',row:'One-arm row',curl:'Hamstring curl',ext:'Leg extension',calf:'Calf raise',pal:'Pallof press',cabrot:'Cable rotation',chop:'Woodchop',rot:'Ball rotation',add:'Adductor',abd:'Abductor',bugs:'Dead bugs',bridge:'Hamstring bridges',wall:'Wall sits'};
