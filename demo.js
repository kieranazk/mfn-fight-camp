// A cartoon boxer who acts out each move. A pose says where the hips, hands and feet are; the joints between are worked out.
{
const C={skin:'#eab896',far:'#cf9a78',tee:'#85878b',teeF:'#64666a',ink:'#17110f',shorts:'#222126',shortsF:'#151418',hair:'#7d736c',top:'#4a332a',lock:'#7a5a4a',stub:'rgba(96,66,50,.36)',fleck:'rgba(70,46,36,.6)',brow:'#3d2a22',sock:'#fff',iron:'#3a3d42',steel:'#9aa0a6',red:'#c8191e',pad:'#2f4f9e',mat:'#e3d6cd',cable:'#5b5f66'};
const ARM=13.5,LEG=19,TORSO=30,GY=126,R=Math.PI/180;
let g=null;
const line=(p,w,c)=>{g.beginPath();g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
const dot=(p,r,c,o=1.4)=>{g.beginPath();g.arc(p[0],p[1],r,0,7);g.fillStyle=c;g.fill();if(o){g.lineWidth=o;g.strokeStyle=C.ink;g.stroke()}};
const rect=(x,y,w,h,c,r=1.5)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill();g.lineWidth=1.4;g.strokeStyle=C.ink;g.stroke()};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],add=(a,x,y)=>[a[0]+x,a[1]+y],dir=(d,l)=>[Math.sin(d*R)*l,-Math.cos(d*R)*l];
// The joint between two bones of length l, bent to one side
const joint=(a,b,l,side)=>{const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.max(.01,Math.hypot(dx,dy)),h=Math.sqrt(Math.max(0,l*l-d*d/4));return[a[0]+dx/2+dy/d*h*side,a[1]+dy/2-dx/d*h*side]};
const reach=(a,b,l)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return d>l*2-.3?mix(a,b,(l*2-.3)/d):b};

/* A pose: h hips, t torso angle from upright, hd head angle, c bend of the back, tw turn (front view), face 1 or -1.
   n / f: near and far hand (in front view, right and left of the picture). a / b: near and far ankle. ka / kb, en / ef: a fixed knee or elbow.
   pa / pb: foot angle. sn / sf: a hand held at a place from the shoulder. */
const solve=(p,front)=>{
  const s0=add(p.h,...dir(p.t||0,TORSO)),tw=p.tw||0,sw=front?7.9*(1-.35*Math.abs(tw)):0,hw=front?3.9:0,u=dir((p.t||0)+90,1),j={h:p.h,s:s0,front,p};
  j.sn=add(s0,u[0]*sw,u[1]*sw+(front?2:0));j.sf=add(s0,-u[0]*sw,-u[1]*sw+(front?2:0));j.hn=add(p.h,hw,0);j.hf=add(p.h,-hw,0);
  const hand=(at,rel,s,e,side)=>{let q=rel?add(s,...rel):at;if(!e)q=reach(s,q,ARM);return[q,e||joint(s,q,ARM,side)]};
  [j.n,j.en]=hand(p.n,p.na!=null?dir(p.na,26):p.rn,j.sn,p.en,p.in??(front?-1:-1));[j.f,j.ef]=hand(p.f,p.rf,j.sf,p.ef,p.if??(front?1:-1));
  const foot=(at,h,k,side)=>{const q=k?at:reach(h,at,LEG);return[q,k||joint(h,q,LEG,side)]};
  [j.a,j.ka]=foot(p.a,j.hn,p.ka,p.ia??1);[j.b,j.kb]=foot(p.b,j.hf,p.kb,p.ib??(front?-1:1));
  j.head=add(s0,...dir(p.hd??p.t??0,13.6));return j};

// Small drawings along a bone: x runs down it from the joint, y across it
const INK1=[['M3.4-1.6Q5-3 6.4-1.2Q7.6.6 9.4-.4Q10.8-1.4 11.6.2M5-2.2L4.4-3.6M6-1.6L7.2-2.8M8-.1L7.6 1.6M9.4-.4L10.4 1','#2d5a50',1.15],['M4.4 2.6L6 1.8M5.2 1.4V3','#2b2b33',.8],['M1.2 1.2a.9.9 0 1 0 .1 0','#2b2b33',.7],['M10.4 3L11.6 2L12.4 3.2','#8c2f2f',.8]],
  INK2=[['M2.6-2.4L4.6-1.2L2.8 0ZM4.6-1.2H6.4','#2b2b33',.9],['M5.6 1H7.8V3.2H5.6Z','#2b2b33',.8],['M9-2.6Q10.6-2.8 10.4-1.2Q10.2 0 11.8.2M9.4-.8L10.4-1.2','#2d5a50',1],['M1.6 2.2L3 3M3 2.2L1.6 3','#8c2f2f',.8]];
const tattoo=(p,q,ink)=>{g.save();g.translate(...p);g.rotate(Math.atan2(q[1]-p[1],q[0]-p[0]));g.scale(1,.8);for(const[d,c,w]of ink){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))}g.restore()};
const leg=(j,near)=>{
  const h=near?j.hn:j.hf,k=near?j.ka:j.kb,a=near?j.a:j.b,ang=(near?j.p.pa:j.p.pb)||0,skin=near||j.front?C.skin:C.far,sh=near||j.front?C.shorts:C.shortsF,toe=j.front?add(a,near?2.5:-2.5,3.2):add(a,Math.cos(ang*R)*9,Math.sin(ang*R)*9+2.2*Math.cos(ang*R)),heel=j.front?a:add(a,-Math.sin(ang*R)*2.2,Math.cos(ang*R)*2.2);
  line([h,k,a],9.2,C.ink);line([h,k,a],6.7,skin);
  tattoo(k,a,near?INK1:INK2);
  // white sock, then a white trainer with a grey sole and a dark heel
  line([mix(k,a,.84),a],6.7,C.sock);
  line([heel,toe],8.6,C.ink);line([heel,toe],6.1,'#fbfbf8');
  if(j.front){line([add(toe,-2.6,2.4),add(toe,2.6,2.4)],1.6,'#b9bcc0');line([add(toe,-1.5,-1.2),add(toe,1.5,-1.2)],.8,'#9aa0a6')}
  else{const u=[Math.cos(ang*R),Math.sin(ang*R)],at=(x,y)=>[heel[0]+u[0]*x-u[1]*y,heel[1]+u[1]*x+u[0]*y];line([at(-.8,2.6),at(9,2.6)],1.5,'#b9bcc0');line([at(-2.4,-1.4),at(-2.4,.8)],1.5,'#2b2b33');line([at(4,-2.2),at(5,-.8)],.8,'#9aa0a6');line([at(5.8,-2),at(6.8,-.6)],.8,'#9aa0a6')}
  const hem=mix(h,k,.7);line([h,hem],11.8,C.ink);line([h,hem],9.4,sh)};
const arm=(j,near)=>{
  const s=near?j.sn:j.sf,e=near?j.en:j.ef,w=near?j.n:j.f,skin=near||j.front?C.skin:C.far,z=j.p.hs||1;
  line([s,e,w],7.4,C.ink);line([s,e,w],5,skin);const c=mix(s,e,.62);line([s,c],9.2,C.ink);line([s,c],6.8,near||j.front?C.tee:C.teeF);
  line([mix(e,w,.72),w],6.8,C.ink);dot(w,4*z,C.ink,0);g.beginPath();g.arc(w[0]+1.2*z,w[1]-1*z,1.5*z,0,7);g.fillStyle=skin;g.fill()};
const torso=j=>{
  const{h,s}=j,b=j.p.c||0,u=dir((j.p.t||0)+90,1),m=add(mix(h,s,.5),-u[0]*b,-u[1]*b),w=j.front?0:1;
  const body=(wd,c)=>{g.lineWidth=wd;g.strokeStyle=c;g.beginPath();
    if(j.front){const q=add(s,0,3);g.moveTo(...j.hf);g.lineTo(...add(j.sf,2,2));g.lineTo(...add(j.sn,-2,2));g.lineTo(...j.hn);g.closePath();g.fillStyle=c;g.fill();g.stroke()}
    else{g.moveTo(...h);g.quadraticCurveTo(...m,...mix(h,s,.93));g.stroke()}};
  line([s,add(s,...dir(j.p.hd??j.p.t??0,7))],j.front?7.2:7.4,C.ink);line([s,add(s,...dir(j.p.hd??j.p.t??0,7))],j.front?5:5.2,C.skin);
  body(j.front?8.6:14.8,C.ink);body(j.front?6:12.3,C.tee);
  // shorts at the waist
  if(j.front){line([j.hf,j.hn],10.8,C.ink);line([j.hf,j.hn],8.4,C.shorts)}else{const t=mix(h,m,.1);line([h,t],12.1,C.shorts)}};
const shape=(d,c,o=0)=>{const p=new Path2D(d);if(c){g.fillStyle=c;g.fill(p)}if(o){g.lineWidth=o;g.strokeStyle=C.ink;g.stroke(p)}return p};
const FACE='M-7-5C-6.8-9.5 6.8-9.5 7-5L6.9 2.5Q6.7 6.6 4.2 9.2Q2.6 10.9 0 10.9Q-2.6 10.9-4.2 9.2Q-6.7 6.6-6.9 2.5Z',
  SIDE='M5.4-7L6.1-2.2L8.1 1.3Q8.1 2.3 6.6 2.5L6.9 4.4L6.7 8.2Q6.2 10.6 3.6 10.6Q-.6 9.6-3 5.8L-5 5Q-7.4 1.4-7.2-4Q-6-9.4 0-9.4Q5-9.4 5.4-7Z';
const flecks=a=>{for(const q of a)dot(q,.34,C.fleck,0)};
const head=j=>{
  const p=j.p;g.save();g.translate(...j.head);g.rotate((p.hd??p.t??0)*R);g.scale(.93,.93);
  if(j.front){const x=(p.tw||0)*2.6;
    for(const q of[-7.2,7.2]){g.beginPath();g.ellipse(q-x*.3,.4,1.5,2.4,0,0,7);g.fillStyle=C.skin;g.fill();g.lineWidth=1.2;g.strokeStyle=C.ink;g.stroke()}
    g.save();g.clip(shape(FACE,C.skin));
    shape('M-9-6H-5.7L-5.9.6H-9ZM9-6H5.7L5.9.6H9Z',C.hair);
    g.translate(x,0);shape('M-12 .4L-5.8 .4Q-5.4 4.4-3.3 4.5Q-2.4 3.1 0 3.3Q2.4 3.1 3.3 4.5Q5.4 4.4 5.8 .4L12 .4V13H-12Z',C.stub);flecks([[-5.2,3.6],[-4.4,6],[-3.2,8],[-1.6,9.3],[0,8.2],[1.6,9.3],[3.2,8],[4.4,6],[5.2,3.6],[-2.2,4.3],[2.2,4.3],[0,9.9],[-2.6,6.6],[2.6,6.6]]);
    line([[-1.9,5.9],[0,6.3],[1.9,5.9]],1.3,'#e39a8c');line([[.2,-.6],[.8,1.9],[-.4,2]],.8,C.far);
    for(const q of[-2.9,2.9]){g.beginPath();g.ellipse(q,-1.1,1.45,1,0,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(q,-1.1,.85,0,7);g.fillStyle='#3c5566';g.fill();line([[q-1.7,-3.1+(q<0?-.2:.2)],[q+1.7,-3.1+(q<0?.2:-.2)]],1.25,C.brow)}
    g.restore();shape(FACE,0,1.5);
    shape('M-7.1-4.2Q-8-8.4-6-9.9Q-3.4-11.4 0-11.3Q3.6-11.5 6.1-9.9Q8-8.4 7.1-4.2Q6.5-6.4 5-7Q1-7.6-2.6-7.1Q-6-6.8-7.1-4.2Z',C.top,1.4);
    for(const[q,y]of[[-3.4,-8.4],[-.4,-8.8],[2.6,-8.6]])line([[q,y],[q+.8,y-1.1]],.7,C.lock);
  }else{{const f=p.face??1;g.scale((f<0?-1:1)*Math.max(.8,Math.abs(f)),1)}
    g.save();g.clip(shape(SIDE,C.skin));
    shape('M-9-8H1.4L-.2-1.6L-.9 1.4H-3.4L-4.6 6H-10Z',C.hair);
    shape('M-.9 .8Q-.2 4.3 2.6 4.3Q3.6 3.1 7.4 3.1V5.1L5 5.5L7.4 6V12H-4L-3.4 4.6Q-2.4 3-2.4 .8Z',C.stub);flecks([[-1.5,3],[-1,5],[.6,6],[1,8],[2.6,9.4],[2.8,6.8],[4.4,8.6],[5.6,7.4],[5.2,9.6],[4.4,3.9],[6,3.7]]);
    g.beginPath();g.ellipse(3.9,-1,1.1,1,0,0,7);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(4.4,-1,.85,0,7);g.fillStyle='#3c5566';g.fill();
    line([[2.3,-3],[5.6,-3.1]],1.25,C.brow);line([[4.6,5.4],[7,5.2]],1.2,'#e39a8c');g.restore();shape(SIDE,0,1.5);
    g.beginPath();g.ellipse(-2.2,.4,1.5,2.3,0,0,7);g.fillStyle=C.skin;g.fill();g.lineWidth=1.1;g.strokeStyle=C.ink;g.stroke();
    shape('M5.6-6Q6.6-8 5.8-9.5Q4-11.2 .6-11.1Q-4-11.2-6.4-8.6Q-7.8-6.6-7.5-4Q-6.4-6.4-3.6-6.8Q.6-7.3 2.4-7.1Q4.4-7 5.6-6Z',C.top,1.4);
    for(const[q,y]of[[-4.4,-8],[-1.2,-8.6],[2,-8.6]])line([[q,y],[q+.8,y-1.1]],.7,C.lock)}
  g.restore()};

// KIT
const db=p=>{rect(p[0]-7,p[1]-3.6,4,7.2,C.iron);rect(p[0]+3,p[1]-3.6,4,7.2,C.iron);line([add(p,-3,0),add(p,3,0)],2,C.steel)};
const ball=p=>{dot(p,8,C.red);g.beginPath();g.arc(p[0],p[1],8,.5,2.6);g.lineWidth=1;g.stroke();g.beginPath();g.arc(p[0],p[1],8,3.6,5.8);g.stroke()};
const kettle=p=>{g.beginPath();g.arc(p[0],p[1]+2.5,4.2,Math.PI,0);g.lineWidth=2.6;g.strokeStyle=C.ink;g.stroke();dot(add(p,0,9),6.6,'#3f7be0')};
const stack=(x,y)=>{rect(x-9,22,18,GY-22,'#d8d3cf');for(let k=0;k<7;k++)rect(x-6,74+k*7,12,6,C.iron,1);dot([x,y],3,C.steel)};
const seat=(x,y,back)=>{rect(x,y,34,6,C.pad,3);rect(x+12,y+6,6,GY-y-6,C.steel);if(back)line([[x+2,y+2],[x+2+back,y-34]],7,C.ink),line([[x+2,y+2],[x+2+back,y-34]],5,C.pad)};
const mat=()=>rect(28,GY-3.4,144,4.9,C.red);
const glove=(p,s)=>{g.save();g.translate(...p);g.scale(s,s);dot([0,0],8,C.red,1.6);dot([-5,3],3.6,C.red,1.4);g.restore()};

/* THE MOVES. v: 'side' or 'front'. k: the poses in turn, [pose, seconds to get there, seconds held, what to show under it].
   back and top draw the kit behind and in front of him. */
const stand={h:[100,85],t:2,n:[104,86],f:[101,86],a:[101,122],b:[99,122]},set=(...o)=>Object.assign({},...o);
const open={h:[100,86],t:0,a:[113,121],b:[87,121]},lie={h:[100,116],t:-90,hd:-90};
const box={h:[97,88],t:8,f:[118,56],n:[110,53],a:[84,121],b:[112,121],if:-1,in:-1};
const sit={h:[84,86],t:-8,hd:0,rn:[6,27],rf:[6,27]};
const press={h:[70,106],t:-40,hd:-18,n:[78,112],f:[78,112]};
const M={
 chop:{z:[1.1,100],v:'front',k:[[set(open,{n:[124,36],f:[119,40],tw:.6}),1.2,.5,'Start high'],[set(open,{h:[99,91],t:-7,n:[80,92],f:[75,90],tw:-.7}),1.8,.5,'Slowly across to the other hip']],top:j=>ball(add(mix(j.n,j.f,.5),0,-2))},
 rot:{z:[1.16,100],v:'front',k:[[set(open,{h:[102,89],n:[126,80],f:[121,80],tw:.9}),.9,.5,'Load one hip'],[set(open,{h:[98,89],n:[79,80],f:[74,80],tw:-.9}),.35,.5,'Fast to the other, then brake']],top:j=>ball(mix(j.n,j.f,.5))},
 cabrot:{v:'front',k:[[set(open,{h:[97,88],n:[74,66],f:[68,66],tw:-.9}),1.5,.4,'Start near the machine'],[set(open,{h:[103,88],n:[132,66],f:[126,66],tw:.9}),.7,.6,'Turn hips, then shoulders']],back:()=>stack(22,64),top:j=>{line([[22,64],j.f],1.4,C.cable)}},
 pal:{v:'front',k:[[set(open,{n:[103,68],f:[97,68],hs:1,en:[115,73],ef:[85,73]}),1,.5,'Hands at your chest'],[set(open,{n:[104,72],f:[96,72],hs:2.2,en:[112,71],ef:[88,71]}),1,2,'Press out and hold. Don’t turn']],back:()=>stack(22,70),top:j=>line([[22,70],j.f],1.4,C.cable)},
 row:{z:[1.25,108],v:'side',k:[[{h:[80,86],t:70,hd:78,n:[110,101],f:[122,97],a:[76,122],b:[88,122],in:1},1.6,.3,'Lower it slowly'],[{h:[80,86],t:68,hd:78,n:[97,84],f:[122,97],a:[76,122],b:[88,122],in:1},.8,.5,'Pull to your hip']],back:()=>{rect(110,99,44,6,C.pad,3);rect(116,105,5,GY-105,C.steel);rect(143,105,5,GY-105,C.steel)},top:j=>db(j.n)},
 squat:{z:[1.1,97],v:'side',k:[[{h:[100,85],t:4,rn:[6,7],rf:[6,7],a:[102,122],b:[100,122],in:1,if:1},1,.5,'Drive up'],[{h:[83,104],t:34,hd:16,rn:[7,6],rf:[7,6],a:[102,122],b:[100,122],in:1,if:1},3,.3,'Down for 3']],top:j=>{const p=add(j.s,-5,1);dot(p,12,C.iron);dot(p,8,'#4b4f55',1);dot(p,2.4,C.steel)},order:'bar'},
 split:{z:[1.14,92],v:'side',k:[[{h:[99,86],t:5,rn:[1,26],rf:[1,26],a:[112,122],b:[70,103],pb:50},1,.4,'Drive up through your front foot'],[{h:[93,103],t:11,rn:[1,26],rf:[1,26],a:[112,122],b:[70,103],pb:50},2.5,.3,'Drop straight down']],back:()=>rect(50,108,30,GY-108,'#c99b62'),top:j=>kettle(add(j.n,0,1))},
 rdl:{z:[1.14,102],v:'side',k:[[set(stand,{rn:[4,26],rf:[3,26],n:null}),1,.5,'Stand tall'],[{h:[87,87],t:70,hd:62,rn:[-3,26],rf:[-4,26],a:[101,122],b:[99,122]},2.5,.3,'Push your hips back']],top:j=>db(j.n)},
 ext:{z:[1.16,94],v:'side',k:[[set(sit,{a:[106,106],b:[106,106]}),3,.3,'Lower for 3'],[set(sit,{a:[121,84],b:[106,106],pa:-70}),1,1,'Straighten and squeeze']],back:()=>seat(68,91.5,-6),top:j=>dot(add(j.a,2,-5),4,C.pad)},
 curl:{z:[1.16,94],v:'side',k:[[set(sit,{a:[121,88],b:[120,89],pa:-60,pb:-60}),3,.3,'Back out for 3'],[set(sit,{a:[97,108],b:[96,108],pa:20,pb:20}),1,.6,'Pull your heels back']],back:()=>seat(68,91.5,-6),top:j=>dot(add(j.a,0,5),4,C.pad)},
 add:{z:[1.2,100],v:'front',k:[[{h:[100,94],t:0,n:[116,95],f:[84,95],ka:[127,100],kb:[73,100],a:[128,120],b:[72,120]},2,.4,'Let them open slowly'],[{h:[100,94],t:0,n:[116,95],f:[84,95],ka:[108,102],kb:[92,102],a:[108,121],b:[92,121]},1,.8,'Squeeze together']],back:()=>{rect(80,46,40,50,C.pad,5);rect(74,95,52,7,C.pad,3)},top:j=>{rect(j.ka[0]-9,j.ka[1]-6,5,12,C.red);rect(j.kb[0]+4,j.kb[1]-6,5,12,C.red)}},
 abd:{z:[1.2,100],v:'front',k:[[{h:[100,94],t:0,n:[116,95],f:[84,95],ka:[106,102],kb:[94,102],a:[106,121],b:[94,121]},2,.4,'Come back slowly'],[{h:[100,94],t:0,n:[116,95],f:[84,95],ka:[127,100],kb:[73,100],a:[128,120],b:[72,120]},1,.8,'Push apart']],back:()=>{rect(80,46,40,50,C.pad,5);rect(74,95,52,7,C.pad,3)},top:j=>{rect(j.ka[0]+5,j.ka[1]-6,5,12,C.red);rect(j.kb[0]-10,j.kb[1]-6,5,12,C.red)}},
 bridge:{z:[1.4,98],v:'side',k:[[set(lie,{n:[92,122],f:[92,122],in:1,if:1,a:[132,122],b:[131,122]}),3,.4,'Lower for 3'],[{h:[96,102],t:-118,hd:-92,n:[90,122],f:[90,122],in:1,if:1,a:[130,122],b:[129,122]},1,.8,'Lift your hips']],back:mat},
 wall:{z:[1.1,90],v:'side',k:[[{h:[76,87],t:0,n:[86,96],f:[86,96],a:[97,122],b:[95,122]},1,.3,'Slide down'],[{h:[76,101],t:0,n:[92,96],f:[92,96],a:[97,122],b:[95,122]},1.6,4,'Hold']],back:()=>rect(58,16,11,GY-16,'#cdbfb5')},
 calf:{z:[1.25,108],v:'side',k:[[set(press,{a:[103,88],b:[103,88],pa:-112,pb:-112}),2,.3,'Heels come back slowly'],[set(press,{a:[103,88],b:[103,88],pa:-62,pb:-62}),.8,.8,'Push through your toes']],back:()=>{line([[62,116],[36,76]],9,C.ink);line([[62,116],[36,76]],7,C.pad);rect(58,114,26,6,C.pad,3);rect(66,120,6,6,C.steel)},top:j=>{const q=[j.a[0]+Math.cos(j.p.pa*R)*9+6.5,j.a[1]+Math.sin(j.p.pa*R)*9];line([add(q,-5,-14),add(q,9,20)],6,C.ink);line([add(q,-5,-14),add(q,9,20)],3.4,C.steel);line([add(q,4,2),[172,70]],4,C.iron)}},
 bugs:{z:[1.4,98],v:'side',k:(()=>{const o=set(lie,{h:[102,116],n:[74,92],f:[72,92],a:[122,98],b:[121,98],pa:-20,pb:-20});return[[o,1.5,.3,'Lower back flat'],[set(o,{n:[49,108],b:[139,113]}),2,.6,'Opposite arm and leg'],[o,1.5,.3,'Lower back flat'],[set(o,{f:[49,108],a:[139,113]}),2,.6,'Then swap']]})(),back:mat},
 jab:{z:[1.16,106],v:'side',k:[[box,.35,.9,'Hands up'],[set(box,{h:[102,89],t:12,hd:6,f:[142,54],a:[88,121],b:[118,121]}),.16,.14,'Jab!']]},
 cross:{z:[1.16,108],v:'side',k:[[box,.35,.8,'Hands up'],[set(box,{h:[101,89],t:11,f:[141,54]}),.16,.06,'Jab'],[set(box,{h:[103,89],t:17,hd:8,n:[145,55],f:[120,56],a:[85,117],pa:42}),.2,.2,'Backhand, heel turns'],[set(box,{h:[98,88]}),.3,.1,'Back to guard']]},
 slip:{z:[1.14,100],v:'front',k:[[set(open,{rn:[-3.5,-2],rf:[3.5,-2],in:1,if:-1,z:0}),.5,.9,'Hands up'],[set(open,{h:[103,92],t:19,hd:20,rn:[-3.5,-2],rf:[3.5,-2],in:1,if:-1,z:1}),.22,.5,'Slip off the line']],top:j=>{if(j.p.z>.15)glove([88-j.p.z*3,40+j.p.z*4],.5+j.p.z*.75)}},
 st0:{z:[1.4,92],v:'side',k:[[{h:[82,98],t:88,hd:128,c:9,n:[111,122],f:[110,122],ka:[82,118],kb:[81,118],a:[64,121],b:[63,121],pa:150,pb:150,in:1,if:1},2.5,.6,'Breathe out, round up'],[{h:[82,98],t:88,hd:48,c:-7,n:[111,122],f:[110,122],ka:[82,118],kb:[81,118],a:[64,121],b:[63,121],pa:150,pb:150,in:1,if:1},2.5,.6,'Breathe in, dip down']]},
 st1:{v:'side',above:true,k:(()=>{const o={h:[98,84],t:0,na:88,f:[124,58],ka:[117,84],kb:[116,86],a:[115,103],b:[114,105],pa:20,pb:20,face:1};return[[o,2.2,.7,'Arms together, knees bent'],[set(o,{na:-88,face:-1}),2.4,1.2,'Lift it over. Knees stay still']]})()},
 st2:{z:[1.55,92],v:'side',k:[[set(lie,{h:[98,116],n:[101,101],f:[102,100],kb:[108,99],b:[126,106],ka:[119,112],a:[109,97],pa:-60}),1.2,.5,'Ankle on the other knee'],[set(lie,{h:[98,115],hd:-82,n:[94,99],f:[95,98],kb:[99,97],b:[116,94],ka:[112,108],a:[101,95],pa:-60}),1.8,3,'Pull in and hold']],back:mat},
 st3:{z:[1.4,92],v:'side',k:[[set(lie,{h:[98,116],n:[84,99],f:[83,99],a:[121,88],b:[124,122],pa:-120}),1.2,.4,'Towel round your foot'],[set(lie,{h:[98,116],n:[82,98],f:[81,98],a:[108,80],b:[124,122],pa:-145}),1.8,3,'Mild stretch, hold']],back:mat,top:j=>line([j.n,add(j.a,1,-6),j.f],2.4,C.pad)},
 st4:{z:[1.1,108],v:'side',k:[[{h:[101,90],t:14,n:[134,66],f:[133,62],a:[78,121],b:[114,122]},1.2,.4,'Back heel down'],[{h:[108,92],t:20,n:[135,68],f:[134,64],a:[79,121],b:[116,122]},1.6,3,'Lean in and hold']],back:()=>rect(138,16,11,GY-16,'#cdbfb5')},
 st5:{v:'front',k:[[set(open,{en:[121,64],n:[123,47],f:[84,84]}),1.2,.4,'Forearm on the frame'],[set(open,{h:[95,86],t:-3,tw:-.9,en:[118,65],n:[122,48],f:[78,83]}),1.8,3,'Turn away and hold']],back:()=>{rect(126,14,9,GY-14,'#c99b62');rect(28,14,107,8,'#c99b62')}},
 st6:{z:[1.4,100],v:'side',k:[[set(lie,{h:[94,116],c:0,n:[81,103],f:[80,103],ka:[99,98],kb:[98,98],a:[118,97],b:[117,97],pa:-70,pb:-70}),6,.3,'Out for 6'],[set(lie,{h:[94,116],c:-3,n:[81,101],f:[80,101],ka:[99,98],kb:[98,98],a:[118,97],b:[117,97],pa:-70,pb:-70}),4,.3,'In for 4']],back:()=>{mat();rect(104,103,36,6,'#c99b62');rect(106,109,4,GY-109,'#c99b62');rect(134,70,5,GY-70,'#c99b62')}}
};
const ease=t=>t<.5?2*t*t:1-2*(1-t)*(1-t);
const blend=(a,b,t)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k],y=b[k];o[k]=Array.isArray(x)&&Array.isArray(y)?mix(x,y,t):typeof x=='number'||typeof y=='number'?(x??(k=='hd'?a.t:k=='hs'?1:0))+((y??(k=='hd'?b.t:k=='hs'?1:0))-(x??(k=='hd'?a.t:k=='hs'?1:0)))*t:(t<.5?x:y)??undefined}return o};
// What he is doing at a time, in seconds
const at=(m,s)=>{const all=m.k.reduce((a,k)=>a+k[1]+k[2],0);s%=all;for(let i=0;i<m.k.length;i++){const[,go,hold]=m.k[i],was=m.k[(i+m.k.length-1)%m.k.length][0];if(s<go+hold)return[s<go?blend(was,m.k[i][0],ease(s/go)):m.k[i][0],m.k[i][3]];s-=go+hold}return[m.k[0][0],m.k[0][3]]};
const draw=(cv,m,s)=>{
  const w=cv.clientWidth||320,d=Math.min(3,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(W*.74);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
  g=cv.getContext('2d');g.setTransform(W/200,0,0,W/200,0,0);g.lineCap=g.lineJoin='round';g.fillStyle='#ffe27a';g.fillRect(0,0,200,148);
  if(m.above){rect(52,10,96,112,C.red,6)}else{g.fillStyle='#f3c93a';g.fillRect(0,GY,200,22);line([[0,GY],[200,GY]],1.6,C.ink)}
  const[p,say]=at(m,s),j=solve(p,m.v=='front');g.save();if(m.z){g.translate(100,GY);g.scale(m.z[0],m.z[0]);g.translate(-m.z[1],-GY)}m.back?.(j);
  if(m.v=='front'){leg(j,false);leg(j,true);torso(j);head(j);arm(j,false);arm(j,true)}
  else{arm(j,false);leg(j,false);leg(j,true);torso(j);if(m.order=='bar')m.top(j);head(j);arm(j,true)}
  if(m.order!='bar')m.top?.(j);g.restore();
  g.font='700 9.5px Barlow,sans-serif';g.textAlign='center';g.fillStyle=C.ink;g.fillText(say,100,141)};
// Plays while its details are open and on the screen. A tap pauses it.
const on=new Map();let frame=0;const calm=matchMedia('(prefers-reduced-motion: reduce)');
const tick=now=>{frame=0;for(const[cv,o]of on){if(!cv.clientWidth){on.delete(cv);continue}const dt=Math.min(.1,(now-o.last)/1000);o.last=now;if(!o.stop)o.s+=dt;
    let s=o.s;if(calm.matches){let t=0;const n=Math.floor(s/2.5)%o.m.k.length;for(let i=0;i<=n;i++)t+=o.m.k[i][1]+(i<n?o.m.k[i][2]:.001);s=t}draw(cv,o.m,s)}
  if(on.size&&!document.hidden)frame=requestAnimationFrame(tick)};
const wakeUp=()=>{if(!frame&&on.size)frame=requestAnimationFrame(tick)};document.addEventListener('visibilitychange',wakeUp);
window.mfnDemo={keys:Object.keys(M),draw,M,
  play(cv){const m=M[cv.dataset.demo];if(!m||on.has(cv))return;on.set(cv,{m,s:m.k[0][1],last:performance.now(),stop:false});cv.parentNode.onclick=()=>{const o=on.get(cv);if(o)o.stop=!o.stop};wakeUp()},
  stop(cv){on.delete(cv)}};
}
