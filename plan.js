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
const hd=(x,y)=>`<circle class="h" cx="${x}" cy="${y}" r="9"/>`,ln=(d,c='')=>`<path class="${c}" d="${d}"/>`,tx=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const STRETCHES=[
['Cat-cow','On hands and knees, breathe out and round your back, then breathe in and let it dip. 8 slow reps. Put a cushion under your knees.',
 ln('M8 104H112M128 104H232','g')+ln('M12 98H28L30 62M82 62L84 98')+ln('M30 62Q56 30 82 62','m')+hd(95,74)+ln('M132 98H148L150 62M202 62L204 98')+ln('M150 62Q176 84 202 62','m')+hd(215,50)+tx(60,20,'Cat: round up')+tx(180,20,'Cow: dip down')],
['Open books','Lie on your side with knees bent and arms straight out in front, palms together. Keep your knees still, then lift your top arm up and over to the other side, following it with your eyes. 5 slow reps a side.',
 ln('M120 28V116','g')+hd(72,36)+ln('M72 50V84L40 88L44 112M72 54H24')+hd(182,36)+ln('M182 50V84L150 88L154 112M182 54H136')+ln('M182 54H228','m')+ln('M146 44Q182 2 220 40M220 40l-2-10M220 40l-10-3','a')+tx(60,16,'1. Closed')+tx(150,16,'2. Open')+tx(200,112,'From above')],
['Figure four','On your back, rest one ankle on the opposite knee. Hold behind that thigh and draw it towards you. 30 seconds a side.',
 ln('M20 104H220','g')+hd(46,92)+ln('M60 96H112L136 54L172 58')+ln('M112 96L152 86L134 52','m')+ln('M72 92L122 74')+ln('M176 34L152 26M152 26l9-3M152 26l6 8','a')+tx(196,46,'Pull in')],
['Hamstring','On your back, loop a towel round one foot and raise that leg with a slight bend in the knee. Stop at a mild stretch. 30 seconds a side.',
 ln('M20 104H220','g')+hd(46,92)+ln('M60 96H112L144 70L164 98')+ln('M112 96L124 56L136 22L146 24','m')+ln('M138 20L88 66','a')+ln('M72 92L88 66')+tx(94,34,'Towel')],
['Calf','Hands on a wall, one foot back. Keep the back knee straight and heel down, then lean in. 30 seconds a side.',
 ln('M40 110H200M178 14V110','g')+hd(134,26)+ln('M126 42L104 70M126 42L174 44M104 70L138 80L134 106H146')+ln('M104 70L62 106H76','m')+ln('M48 78V98M48 98l-5-7M48 98l5-7','a')+tx(48,70,'Heel down')],
['Doorway chest','Rest your forearm on a door frame with your elbow just below shoulder height. Step through and turn gently away. 30 seconds a side. Ease off if your shoulder hurts.',
 ln('M150 10V112M160 10V112M60 112H190','g')+hd(110,24)+ln('M110 38V74L98 108M110 74L122 108M110 44L90 60L88 78')+ln('M110 44L138 54L144 28','m')+ln('M84 40Q70 34 64 46M64 46l-1-10M64 46l9-4','a')+tx(52,30,'Turn away')],
['Legs up, slow breaths','Lie down with your calves on a chair. Breathe in for 4 and out for 6, for 1 to 2 minutes.',
 ln('M20 106H220','g')+hd(46,94)+ln('M60 98H116L118 58H160')+ln('M126 66H172M130 66V104M170 104V20','g')+ln('M88 82V62M88 62l-5 7M88 62l5 7','a')+tx(84,52,'Belly rises')]
];
const stand=(x,l='')=>hd(x,22)+ln(`M${x} 36V72L${x-14} 107M${x} 72L${x+14} 107`)+l, G=ln('M8 111H112M128 111H232','g'), kb=(x,y,q=8)=>`<circle class="k" cx="${x}" cy="${y}" r="${q}"/>`, two=(a,b)=>tx(60,128,a)+tx(180,128,b);
const box=(x,arms,back='')=>hd(x,24)+ln(`M${x} 38L${x-2} 70L${x+16} 88V107H${x+24}M${x-2} 70L${x-14} 90L${x-22} 107${back||'H'+(x-14)}`)+arms;
const guard=x=>ln(`M${x} 44L${x+12} 60L${x+17} 40`);
const MOVES=[
['chop',/^Medicine ball woodchop/,'Start with the ball high on one side. Pull it down across your body to the opposite hip. Keep hold of the ball, go slowly, and let your back heel lift so your knee doesn’t twist.',
 G+stand(60,ln('M60 44L86 26','m')+kb(93,20))+stand(180,ln('M180 44L154 74','m')+kb(149,81)+ln('M212 24Q224 92 164 86M164 86l9-5M164 86l8 6','a'))+two('1. High','2. Opposite hip')],
['rot',/^Medicine ball rotation/,'Hold the ball by one hip. Drive off the floor and turn quickly to the other hip, then brake and reset. Keep hold of the ball. Your back foot pivots so your knee doesn’t twist.',
 G+stand(60,ln('M60 44L84 64','m')+kb(91,70))+stand(180,ln('M180 44L156 64','m')+kb(149,70)+ln('M210 78Q180 100 158 86M158 86l10 0M158 86l3 9','a'))+two('1. Load one hip','2. Turn to the other')],
['pal',/^Pallof press/,'Stand side-on to the cable, hands at your chest. Press straight out, pause for 2 seconds and bring it back. It will try to turn you: don’t let it.',
 ln('M12 42V82M132 42V82')+ln('M12 62H60M132 62L180 32','a')+ln('M36 88H84M156 88H204')+hd(60,90)+hd(180,90)+ln('M36 88L42 66L60 62L78 66L84 88')+ln('M156 88L180 32L204 88','m')+tx(120,14,'From above')+two('1. Hands at chest','2. Press and hold')],
['row',/^One-arm (dumbbell )?row/,'Rest one hand on a bench with your back flat. Pull the dumbbell to your hip, then lower it slowly. Keep your hips square to the floor.',
 G+[0,120].map(o=>hd(20+o,48)+ln(`M${34+o} 54L${82+o} 62L${88+o} 86L${80+o} 107M${34+o} 54L${24+o} 84`)+ln(`M${8+o} 88H${40+o}M${13+o} 88V111M${35+o} 88V111`,'g')).join('')+ln('M38 56L54 90','m')+kb(54,95,6)+ln('M158 56L186 44L184 68','m')+kb(184,73,6)+ln('M208 72V48M208 48l-5 7M208 48l5 7','a')+two('1. Hang','2. Pull to your hip')],
['squat',/^Barbell squat/,'Rest the bar across your upper back with your feet about shoulder width. Sit down between your hips for 3 seconds with your whole foot on the floor, then drive up. Set the safety bars and stop above any depth that hurts.',
 G+hd(62,20)+ln('M60 36V70')+ln('M60 70L64 90L60 107H72','m')+ln('M60 42L70 52L56 40')+kb(53,40,9)+hd(186,38)+ln('M178 54L162 84')+ln('M162 84L198 82L188 107H200','m')+ln('M178 58L190 66L174 56')+kb(171,55,9)+ln('M142 48V74M142 74l-5-7M142 74l5-7','a')+two('1. Stand tall','2. Sit down slowly')],
['rdl',/^Dumbbell Romanian/,'Hold dumbbells by your thighs with soft knees. Push your hips back and slide the weights down your legs with a flat back. Stand up when you feel a mild hamstring stretch.',
 G+hd(60,22)+ln('M60 36V70L56 90L60 107H50M60 44L52 74')+kb(52,79,6)+hd(148,42)+ln('M202 64L192 88L196 107H186M164 52L170 84')+ln('M162 50L202 64','m')+kb(170,89,6)+ln('M210 48H230M230 48l-7-5M230 48l-7 5','a')+two('1. Stand tall','2. Hips back')],
['split',/^Kettlebell split squat/,'Rest your back foot on a box or bench and hold the kettlebell close. Drop straight down for 2 to 3 seconds, then drive up through your whole front foot. Do all the reps on one leg, then swap.',
 G+[0,120].map(o=>ln(`M${6+o} 91H${32+o}M${11+o} 91V111M${27+o} 91V111`,'g')).join('')+hd(62,22)+ln('M62 36L60 68L44 88L20 84')+ln('M60 68L74 86V107H84','m')+ln('M62 44L64 70')+kb(64,77,6)+hd(182,38)+ln('M180 52L176 82L162 102L142 84')+ln('M176 82L202 84L198 107H208','m')+ln('M180 60L184 86')+kb(184,93,6)+ln('M222 50V76M222 76l-5-7M222 76l5-7','a')+two('1. Stand tall','2. Drop straight down')],
['ext',/^Leg extension/,'Start with your weaker leg, then match its weight and reps on the other. Straighten your knee smoothly, pause for a second, then lower for 3. No swinging or kicking. Shorten the range if your knee or the front of your thigh hurts.',
 [0,120].map(o=>hd(38+o,24)+ln(`M${38+o} 38L${44+o} 76H${78+o}`)+ln(`M${27+o} 38L${32+o} 87H${72+o}M${52+o} 87V111`,'g')).join('')+ln('M78 76L82 104','m')+kb(91,100,5)+ln('M198 76L226 68','m')+kb(222,58,5)+ln('M212 104Q230 98 230 82M230 82l-6 7M230 82l5 8','a')+two('1. Knee bent','2. Straighten slowly')],
['cabrot',/^Cable rotation/,'Stand side-on to the cable with your arms fairly straight. Turn your hips, then your shoulders, to pull it across your body. Let the foot nearest the machine pivot, then return slowly.',
 G+ln('M12 14V111M132 14V111','g')+ln('M12 56L32 60M132 56L206 60','a')+stand(60,ln('M60 44L32 60','m'))+stand(180,ln('M180 44L206 60','m')+ln('M160 90Q182 104 204 88M204 88l-10 0M204 88l-3 9','a'))+two('1. Near the machine','2. Turn away')],
['curl',/^Hamstring curl/,'Pull the pad down and back with your heels, then take 3 seconds to let it return. On a lying machine, curl your heels towards your bum instead.',
 [0,120].map(o=>hd(38+o,24)+ln(`M${38+o} 38L${44+o} 76H${78+o}`)+ln(`M${27+o} 38L${32+o} 87H${72+o}M${52+o} 87V111`,'g')).join('')+ln('M78 76L108 70','m')+kb(106,80,5)+ln('M198 76L186 102','m')+kb(196,104,5)+ln('M228 74Q228 98 210 104M210 104l9-6M210 104l9 3','a')+two('1. Legs out','2. Pull heels back')],
['add',/^Optional: adductor machine/,'Inner thighs. Start with your knees apart and squeeze them together, then let them open slowly. Don’t force the stretch.',
 G+[60,180].map(x=>hd(x,24)+ln(`M${x} 38V76M${x} 44L${x-20} 70M${x} 44L${x+20} 70`)).join('')+ln('M60 76L36 86L32 107M60 76L84 86L88 107','m')+ln('M180 76L173 88V107M180 76L187 88V107','m')+ln('M142 90H158M158 90l-7-4M158 90l-7 4M218 90H202M202 90l7-4M202 90l7 4','a')+two('1. Knees apart','2. Squeeze in')],
['abd',/^Optional: abductor machine/,'Outer thighs. Start with your knees together and push them apart, then come back slowly.',
 G+[60,180].map(x=>hd(x,24)+ln(`M${x} 38V76M${x} 44L${x-20} 70M${x} 44L${x+20} 70`)).join('')+ln('M60 76L53 88V107M60 76L67 88V107','m')+ln('M180 76L156 86L152 107M180 76L204 86L208 107','m')+ln('M146 76H134M134 76l6-4M134 76l6 4M214 76H226M226 76l-6-4M226 76l-6 4','a')+two('1. Knees together','2. Push out')],
['bridge',/^Optional: hamstring bridges/,'Lie on your back with your feet a bit further away than usual, heels down. Lift your hips, then take 3 seconds to lower them.',
 G+hd(18,98)+ln('M32 104H70')+ln('M70 104L94 84L108 106','m')+hd(138,98)+ln('M152 104L190 82','m')+ln('M190 82L216 78L228 106','m')+ln('M178 64V44M178 44l-5 7M178 44l5 7','a')+two('1. Hips down','2. Hips up')],
['wall',/^Optional: wall sits/,'Slide your back down a wall and hold, with your feet well forward. Start high and only go lower if your knee is happy.',
 G+ln('M24 12V111M144 12V111','g')+hd(37,28)+ln('M34 42V74M34 50L54 76')+ln('M34 74L64 84V107H74','m')+hd(157,42)+ln('M154 56V86M154 62L176 82')+ln('M154 86H190V107H200','m')+two('Easier: higher','Harder: lower')],
['calf',/^Calf raises/,'Put the balls of your feet on the lower edge of the plate, knees almost straight. Push through your toes, pause, then let your heels come back slowly. Keep the safety stops on.',
 [0,120].map(o=>hd(22+o,34)+ln(`M${27+o} 48L${42+o} 88`)+ln(`M${14+o} 50L${32+o} 100H${62+o}`,'g')).join('')+ln('M42 88L68 74L94 68')+ln('M94 68L95 52','m')+ln('M101 42V92M221 42V92','g')+ln('M162 88L184 74L204 68')+ln('M204 68L214 52','m')+ln('M176 48H200M200 48l-7-5M200 48l-7 5','a')+two('1. Heels back','2. Push through toes')],
['bugs',/^Dead bugs/,'Lie on your back, arms up, knees over hips. Lower the opposite arm and leg slowly, then swap. Keep your lower back pressed into the floor.',
 G+hd(20,98)+ln('M34 104H76L78 70H104M42 102V66')+hd(144,98)+ln('M158 104H200L202 70H226M168 102V66')+ln('M162 102L136 74M200 104L232 94','m')+two('1. Start','2. Lower, then swap')],
['jab',/^Round 1: jab/,'From your guard, snap your front hand straight out and back to your chin. Small step in with the front foot, then the back foot follows.',
 G+box(50,guard(50)+guard(46))+box(168,guard(164)+ln('M168 44L218 36','m'))+ln('M196 98H216M216 98l-7-4M216 98l-7 4','a')+two('1. Guard','2. Jab and step')],
['cross',/^Round 2: jab-cross/,'Jab, then throw your back hand straight as you turn your back hip and heel. Your front hand returns to your chin.',
 G+box(50,guard(46)+ln('M50 44L100 36','m'))+box(168,guard(166)+ln('M164 46L220 36','m'),'L156 102')+ln('M134 88Q128 100 138 106M138 106l-8-1M138 106l0-8','a')+two('1. Jab','2. Cross, heel turns')],
['slip',/^Round 3: throw, then slip/,'Bend your knees a little and tilt your head just off the centre line, so the punch goes past. Hands stay up. It’s a small move, not a deep duck.',
 G+[60,180].map(x=>ln(`M${x} 72L${x-16} 88V107M${x} 72L${x+16} 88V107`)).join('')+hd(60,24)+ln('M60 38V72M60 44L46 58L52 38M60 44L74 58L68 38')+hd(202,30)+ln('M196 43L180 72','m')+ln('M194 48L178 58L188 40M194 48L208 62L212 44')+ln('M180 10V56','g')+ln('M206 12H224M224 12l-7-4M224 12l-7 4','a')+two('1. Guard','2. Slip off the line')]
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
