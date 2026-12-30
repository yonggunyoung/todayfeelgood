'use strict';
const {createServer}=require('node:http'),{randomBytes,randomInt,createHash}=require('node:crypto'),
 {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),path=require('node:path');
function kitchen(){
const canvasW=1600,canvasH=900,TAU=2*Math.PI,PI=Math.PI, {abs,min,max,hypot,cos,sin,floor,ceil,sqrt,atan2,random}=Math;

const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>hypot(a.x-b.x,a.y-b.y);
const p3=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(v,k)=>[v[0]*k,v[1]*k,v[2]*k],sub=(a,b)=>add(a,mul(b,-1)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>mul(a,1/(hypot(...a)||1)),vec=(a,z=0)=>[a.x,a.y,z],smooth=n=>clamp(n)*clamp(n)*(3-2*clamp(n));
const heading=(yaw,pitch)=>[cos(yaw)*cos(pitch),sin(yaw)*cos(pitch),sin(pitch)];

const tin=[-12.72,1.72,1.08];let peers=new Map(),dt=0,id=-1,boss=true,cooldown={},lastDab={};
const rest=()=>({x:-10.65,y:0,yaw:0,pitch:.02,h:0,move:0,duck:false,act:0,type:'',a:0,tool:0,swing:0});

const game=()=>({score:0,combo:0,comboUntil:0,peak:0,bonus:0,mult:1,beats:[],scoops:0,patches:0,seq:0,n:0,scene:'lobby',time:0,night:0,saved:0,goal:2,berries:[],lives:3,alert:0,stage:'sleep',left:17,round:0,danger:[],seen:{},log:[],end:'',ops:[],crumbs:0,money:0,level:0,icing:0,checks:0,shut:0,shots:0,fills:0,repaired:0,hole:0,stats:[0,0,0,0]});
let g=game(),trace=[],trRev=-1,replay=0,ending=0;
const players=()=>[...peers].map(([i,p])=>({i,p})).sort((a,b)=>a.i-b.i);
const spawn=i=>{let a=[0,-.34,.34,.65][i]||0;return {x:-cos(a)*13.07,y:-sin(a)*13.07,yaw:a,pitch:.04}};

const ev=(type,who=-1,a=0,b=0,c=0)=>{g.log.push([++g.seq,type,who,a,b,c]);if(g.log.length>30)g.log.shift()};

function sync(){
 if(g.ops.length<replay){cake.reset();replay=0}while(replay<g.ops.length)cake.stamp(g.ops[replay++]);
 if(trRev!==cake.revision){trace=cake.inspect();trRev=cake.revision}
}

function initMatch(n){
 let prev=g;g=game();g.n=prev.n+1;g.scene='play';g.night=clamp(n,0,2);
 g.goal=2+g.night+(peers.size>2?1:0);g.left=23-g.night*2;g.lives=3;g.level=0;
 const rnd=()=>random()-.5;
 const layout=[[-4.53,0],n===0?[-1.84,1.73]:[-1.72+rnd(),(random()<.5?-1:1)*(2.1+rnd())],[1.4+rnd(),-2.4+rnd()],[3.3+rnd(),1.2+rnd()],[.2+rnd(),4.58+rnd()]];
 g.berries=layout.slice(0,g.goal).map(([x,y],i)=>({i,pos:[x,y,1.14],owner:-1,home:[x,y,1.14],vel:null,lock:0,seen:false}));
 for(let {i,p} of players())g.seen[i]=p.act;
 g.level=0
}
function finish(ok){
 if(!started())return;
 g.scene='result';g.end=ok?'win':'lose';g.final=g.time;
 g.bonus=ok?g.lives*200+max(0,150-ceil(g.time))*8:0;g.score+=g.bonus;
 ev(ok?'win':'lose')
}

const started=()=>g.scene==='play',eye=p=>vec(p,(p.duck?.81:1.28)+p.h),forward=p=>heading(p.yaw,p.pitch);
const diff=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),carry=i=>g.berries.find(b=>b.owner===i);

// Signed distances on a 20 cm grid, triangulated with surface nets.
// Negative is cake. The same field answers the spoon, movement, camera, and inspection rays.
function pastry(){
 const N=86,L=N*N,Z=34,H=.2,X=-8.5,B=-.7,len=L*Z;
 let field=new Float32Array(len),kind=new Uint8Array(len),map=null,gradient=null;
 let dirty=true,revision=0;
 const rad=(x,y)=>sqrt(x*x+y*y);
 function reset(){
  for(let k=0;k<Z;k++)for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const z=k*H+B,x=i*H+X,y=j*H+X,r=rad(x,y),d=r-6.965;
   let q=i+j*N+k*L;field[q]=max(d+.014*sin(41*z)+.019*sin(2*x+3*y+z)*cos(6*z),-z-.08,z-5.566)
  }
  kind.fill(0);dirty=true;revision++
 }
 reset();
 function density(x,y,z){
  let i=(x-X)*5,j=(y-X)*5,k=(z-B)*5;
  if(i<0||i>=N-1||j<0||j>=N-1||k<0||k>=Z-1)return 1.75;
  let m=floor(i),n=floor(j),h=floor(k),q=m+n*N+h*L; i-=m;j-=n;k-=h;
  const s=lerp(lerp(field[q],field[q+1],i),lerp(field[q+N],field[q+N+1],i),j);q+=L;
  return lerp(s,lerp(lerp(field[q],field[q+1],i),lerp(field[q+N],field[q+N+1],i),j),k)
 }
 function ray(p,d,range=5){
  let t=.05;
  while(t<=range){let x=p[0]+d[0]*t,y=p[1]+d[1]*t,z=p[2]+d[2]*t;if(z<.025)break;
   let f=density(x,y,z);if(f<=.018)return [x,y,z];t+=max(.049,min(.23,f*.79))}
  return null
 }
 function stamp(cmd){
  let [mode,a,b,h,w]=cmd,x=a*.01,y=b*.01,z=h*.01,r=w*.01;
  const patch=mode===1&&w>80&&rad(x,y)>5.48;
  let cx=(x-X)*5,cy=(y-X)*5,cz=(z-B)*5,n=r*5+3,V=0;
  for(let k=max(1,floor(cz-n*1.25));k<=min(Z-2,ceil(cz+n*1.25));k++){
   let p=k*H+B;if(p>5.57||p<-.12)continue;
   for(let j=max(1,floor(cy-n));j<=min(N-2,ceil(cy+n));j++)for(let i=max(1,floor(cx-n));i<=min(N-2,ceil(cx+n));i++){
    let q=i+j*N+k*L,old=field[q],u=i*H+X,v=j*H+X;
    let dz=(p-z)*(mode?.97:.82),D=sqrt((u-x)**2+(v-y)**2+dz*dz)-r;
    if(D>.42)continue;
    if(mode){
     let t=max(.0,.14-abs(D-old));let d=max(min(D,old)-t*t/.56,-p-.08,p-5.565,rad(u,v)-(patch?7.006+.017*cos(p*15):8.02));
     if(d<old-.0001){if(old>=0&&d<0)V++;field[q]=d;if(d<.28)kind[q]=patch?0:mode}
    }else{
     let d=min(-D,4.76-p);
     if(d>old){if(d>=0&&old<0)V++;field[q]=d}
    }
   }
  }
  dirty=true;revision++;return V
 }
 const corner=[0,1,N,1+N,L,1+L,N+L,N+L+1],edges=[];
 for(let a=0;a<8;a++)for(let b=1;b<8;b*=2)if(!(a&b))edges.push([a,a+b,b]);
 const cut=Array.from({length:256},(_,m)=>edges.filter(([i,j])=>((m>>i)^(m>>j))&1));
 const vs=null,is=null;
 let count=0,ic=0;
 function mesh(){
  if(!dirty)return null;dirty=false;count=ic=0;
  const OFF=[1,N,L];
  for(let k=0;k<Z-1;k++)for(let j=0;j<N-1;j++)for(let i=0,q=j*N+k*L;i<N-1;i++,q++){
   let bits=(field[q]<0?1:0)+(field[q+1]<0?2:0)+(field[q+N]<0?4:0)+(field[q+N+1]<0?8:0)+(field[q+L]<0?16:0)+(field[q+L+1]<0?32:0)+(field[q+L+N]<0?64:0)+(field[q+L+N+1]<0?128:0);
   if(!bits||bits===255)continue;
   let x=0,y=0,z=0,dye=0,high=0;
   let e=cut[bits];
   for(let j=0;j<e.length;j++){
    let a=e[j][0],b=e[j][1],axis=e[j][2],r=q+corner[a],s=q+corner[b],t=field[r]/(field[r]-field[s]);
    x+=axis===1?t:a&1;y+=axis===2?t:(a>>1)&1;z+=axis===4?t:a>>2;
    let c=kind[field[r]<0?r:s];if(c){high++;dye=c}
   }
   let A=field[q+N+1]-field[q],D=field[q+L+N+1]-field[q+L],C=field[q+1]-field[q+N],F=field[q+L+1]-field[q+L+N];
   let dx=A+D+C+F,dy=A+D-C-F,dz=field[q+L]+field[q+L+1]+field[q+L+N]+field[q+L+N+1]-field[q]-field[q+1]-field[q+N]-field[q+N+1];
   let w=1/(sqrt(dx*dx+dy*dy+dz*dz)||1);
   const a=count++,b=a*17;map[q]=a;
   vs[b]=(i+x/e.length)*H+X;vs[b+1]=(j+y/e.length)*H+X;vs[b+2]=(k+z/e.length)*H+B;
   vs[b+3]=w*dx;vs[b+4]=w*dy;vs[b+5]=w*dz;vs[b+6]=high*2>=e.length?dye:0;
   vs[b+8]=vs[b+9]=vs[b+10]=1;vs[b+11]=.76;
   for(let d=0;d<3;d++)if((bits&1)!==((bits>>(1<<d))&1)){
    let u=OFF[(d+1)%3],v=OFF[(d+2)%3];
    let b=map[q-u],c=map[q-u-v],f=map[q-v];
    is[ic++]=a;is[ic++]=b;is[ic++]=c;is[ic++]=a;is[ic++]=c;is[ic++]=f
   }
  }
  if(count>95000||ic>610000)throw Error('반죽 격자 용량 부족');
  return {vertices:vs.subarray(0,count*17),indices:is.subarray(0,ic)}
 }
 const trace=[];
 // Inspector samples an outer band, so cream actually has to cross a hole.
 function inspect(){
  trace.length=0;
  for(let j=0;j<84;j++){
   let a=TAU*j/84,x=cos(a),y=sin(a);
   for(let k=0;k<11;k++){
    let z=.21+k*.41;if(density(x*6.675,y*6.675,z)<.015)continue;
    if(min(density(x*6.93,y*6.93,z),density(x*7.25,y*7.25,z),density(x*7.55,y*7.55,z),density(x*7.85,y*7.85,z))>.055)
     trace.push([x*6.95,y*6.95,z])
   }
  }
  return trace
 }
 return {reset,density,stamp,ray,inspect,mesh,get revision(){return revision}}
}
const cake=pastry();

function free(x,y,z,c){
 if(hypot(x,y)>14.42||hypot(x-tin[0],y-tin[1])<1.33)return false;
 if(hypot(x,y)>8.38)return true;
 return cake.density(x,y,z+.47)>.131&&cake.density(x,y,z+.79)>.228&&cake.density(x,y,z+(c?.94:1.39))>.173
}


const G=(x,y,z)=>[x,y,z];
const favor=n=>n===1?18:14, limit=()=>[7,5,4][g.night], scuffed=()=>g.hole>limit();
const lamp=()=>{const u=clamp(1-g.left/4.25),a=PI-1.21+u*2.42+(g.round%2?.38:-.29);return [10*cos(a),10*sin(a),0]};
const isLit=p=>g.stage==='eyes'&&!p.duck&&hypot(p.x-lamp()[0],p.y-lamp()[1])<2.18;
function cleanSight(a,b){
 const u=sub(b,a),d=hypot(...u);
 if(d<.28)return true;
 return !cake.ray(a,mul(u,1/d),d-.22)
}
function nearest(p){
 let r=99,hit=null;
 for(let a of trace){
  const d=diff(a,eye(p));if(d<r){r=d;hit=a}
 }
 return hit
}
function icingAim(p,precision=false){
 const o=eye(p),v=forward(p);
 // Pull the icing to the missing rim, including an entrance with no far wall.
 if(!precision){
  let d=1e3,hit=null;
  for(let a of trace){
   const dir=sub(a,o),k=dot(dir,v);if(k<.58||k>8.18)continue;
   let h=hypot(...sub(dir,mul(v,k)));
   if(h>.49+.169*k)continue;
   let s=h+.032*k;if(s<d){d=s;hit=a}
  }
  if(hit)return [...hit];if(hypot(o[0],o[1])>6.9&&!scuffed())return null
 }
 const q=cake.ray(o,v,8.21);if(!q||diff(q,o)<.48||q[2]>4.69)return null;
 return add(q,mul(v,precision?-.029:.06))
}
function scoopAim(p){
 const o=eye(p),v=forward(p),hit=cake.ray(o,v,max(3.25,hypot(p.x,p.y)-4.65)+.36*g.level);
 if(hypot(p.x,p.y)<8.65&&abs(p.pitch)<.29){
  // A narrow sightline should not leave a shelf at the player's feet.
  for(let k=.29;k<1.56;k+=.19){
   if(hit&&diff(o,hit)<k+.14)break;
   const x=o[0]+v[0]*k,y=o[1]+v[1]*k;
   if(!free(x,y,p.h,p.duck))return [x+v[0]*.295,y+v[1]*.295,p.h+1.12]
  }
 }
 if(!hit||hit[2]>4.68)return null;
 let a=add(hit,mul(v,.38));if(a[2]>=.76&&a[2]<=1.65)a[2]=1.115;return a
}
function blockedByPlayer(a,r){
 return players().some(({p})=>hypot(p.x-a[0],p.y-a[1])<r+.39&&a[2]>p.h-r&&a[2]<p.h+(p.duck?.96:1.49)+r)
}
function beat(who,base,label){
 g.combo=g.time<=g.comboUntil?g.combo+1:1;g.comboUntil=g.time+4;
 g.peak=max(g.combo,g.peak);g.mult=1+min(8,floor((g.combo-1)/2))*.25;
 const pts=Math.round(base*g.mult);
 g.score+=pts;g.beats.push({at:g.time,pts,label,combo:g.combo,who});if(g.beats.length>6)g.beats.shift();
 ev('beat',who,pts,g.combo)
}
function saveBerry(i,b){
 b.owner=-2;b.vel=null;b.pos=[...tin];g.saved++;g.money+=8;g.stats[i]++;ev('bank',i,b.i);beat(i,b.velBonus?850:700,b.velBonus?'장거리 슛':'배달 성공');
 if(g.saved>=g.goal){
  if(!scuffed())finish(true);else ev('close')
 }
}
function toss(i,p,b){
 const o=eye(p),v=forward(p);
 let target=tin,best=cleanSight(o,tin)?max(.82,dot(norm(sub(tin,o)),v)):.82,to=-2;
 for(let {i:k,p:r} of players()){
  if(k===i||carry(k))continue;let h=dot(norm(sub(eye(r),o)),v);
  if(h>best&&cleanSight(o,eye(r))){best=h;target=eye(r);to=k}
 }
 if(to===-2&&(dot(norm(sub(tin,o)),v)<.72||!cleanSight(o,tin)))target=null;
 b.owner=-1;b.pos=[...o];b.lock=g.time+.48;b.last=i;b.long=diff(o,tin)>=6;
 const a=target?sub(target,o):null,flight=a?max(.25,hypot(...a)/14):0;
 b.vel=a?add(mul(a,1/flight),[0,0,6*flight]):add(mul(v,8),[0,0,2.1]);
 ev('toss',i,to)
}
function perform(i,p){
 if(!started()||p.act<=(g.seen[i]||0))return;
 g.seen[i]=p.act;
 const type=p.type;
 if(type==='toss'){const b=carry(i);if(b)toss(i,p,b);return}
 if(type==='buy'){
  let k=+p.a;if(![1,2].includes(k))return;
  const key=k===1?'level':'icing',price=favor(k)*(1+g[key]);
  if(g[key]>=2||g.money<price)return;
  g.money-=price;g[key]++;ev('up',i,k);return
 }
 if(type==='ping'){ev('ping',i,add(eye(p),mul(forward(p),3.5)));return}
 if(type==='lift'){if(carry(i))toss(i,p,carry(i));ev('rescue',i);return}
 if(!['dig','fill','pen'].includes(type)||cooldown[i]>g.time)return;
 const fill=type!=='dig',fine=type==='pen',shot=fill?icingAim(p,fine):scoopAim(p);
 if(!shot){if(!fill||fine||scuffed())ev('far',i,fill?1:0);return}
 const r=fine?.226:fill?1.235+g.icing*.145:1.144+g.level*.117;
 if(fill&&blockedByPlayer(shot,r)){ev('stuck',i);return}
 if(fill&&lastDab[i]&&diff(lastDab[i],shot)<(fine?.105:.195))return;
 const m=fill?clamp(floor(Number(p.a)||1),1,3):0;
 if(g.ops.length>4095){ev('limit',i);return}
 const stamp=[m,...shot.map(v=>Math.round(100*v)),Math.round(100*r)];
 let vol=cake.stamp(stamp);g.ops.push(stamp);replay++;
 const old=g.hole;sync();g.hole=trace.length;
 cooldown[i]=g.time+(fine?.058:fill?.117:.209);
 if(fill){
   lastDab[i]=shot;g.fills++;ev('fill',i,shot,m);if(old>g.hole&&g.patches<g.goal*3){g.patches++;beat(i,65,'크림 마감')}
   if(old>limit()&&!scuffed()){g.repaired++;g.money+=1;ev('closed',i)}
   if(g.saved>=g.goal&&!scuffed())finish(true)
 }else{
   lastDab[i]=null;g.shots++;if(vol>26&&g.scoops<g.goal*8){g.scoops++;beat(i,20+5*max(0,min(4,floor(vol/216))),'한입!')}
   if(g.stage==='sleep')g.left=max(.01,g.left-[.09,.72,.32][g.night]);
   let dollars=clamp(floor(vol/216),0,4);
   g.money+=dollars;g.crumbs+=dollars;
   ev('scoop',i,shot,dollars);
   for(let b of g.berries)if(!b.seen&&b.owner===-1&&cake.density(...b.pos)>.03){b.seen=true;ev('reveal',i,b.i);beat(i,120,'딸기 발견')}
 }
}
function berryMove(b){
 if(b.owner===-2)return;
 let p=peers.get(b.owner);
 if(b.owner>=0&&p){
  b.pos=add(eye(p),[0,0,.63]);if(diff(eye(p),tin)<2.28)saveBerry(b.owner,b);
  return
 }
 if(b.owner>=0){b.owner=-1;b.pos=[...b.home];b.vel=null;b.seen=cake.density(...b.home)>.02}
 if(b.vel){
  const n=ceil(dt/.022)||1,h=dt/n;
  for(let k=0;k<n;k++){
   b.vel[2]-=12*h;let dst=add(b.pos,mul(b.vel,h));
   if(diff(dst,tin)<1.49){b.velBonus=b.long;saveBerry(b.last,b);return}
   if(cake.density(...dst)<.22||hypot(dst[0],dst[1])>14.35||dst[2]<.56){
    if(dst[2]<.56)b.pos[2]=.57;
    b.vel=null;break
   }
   b.pos=dst;
   if(g.time>b.lock-.415)for(const {i,p} of players()){
    if(i!==b.last&&!carry(i)&&diff(eye(p),dst)<1.32&&cleanSight(eye(p),dst)){b.owner=i;b.vel=null;ev('pass',i,b.i);if(!b.relays){b.relays=1;beat(i,300,'찰떡 패스')}return}
   }
  }
 }
 if(g.time<b.lock||b.vel||cake.density(...b.pos)<.015)return;
 for(let {i,p} of players()){
  if(!carry(i)&&diff(eye(p),b.pos)<1.45&&cleanSight(eye(p),b.pos)){
   b.owner=i;b.seen=true;ev('berry',i,b.i);if(!b.picked){b.picked=1;beat(i,170,'딸기 확보')}return
  }
 }
}
function authority(){
 if(!boss||!started())return;
 g.time+=dt;if(g.time>g.comboUntil){g.combo=0;g.mult=1}g.left-=dt*(g.night===2&&g.stage==='sleep'&&g.berries.some(b=>b.owner>=0)?2.85:1);
 for(let {i,p} of players())if(i!==id&&p.act>(g.seen[i]||0)){
  if(Array.isArray(p.req)){for(const q of p.req.slice(0,8))if(q&&Number.isFinite(q.act)&&Number.isFinite(q.yaw)&&Number.isFinite(q.pitch))perform(i,{...p,act:q.act,type:q.type,a:q.a,pitch:q.pitch,yaw:q.yaw})}
  else perform(i,p)
 }
 if(!started())return;
 for(let b of g.berries)berryMove(b);
 if(!started())return;
 if(g.stage==='eyes'){
  for(let {i,p} of players())if(isLit(p)&&!g.danger.includes(i)){g.danger.push(i);ev('spotted',i)}
 }
 if(g.left>0)return;
 if(g.stage==='sleep'){g.stage='bell';g.left=5.5;ev('warn')}
 else if(g.stage==='bell'){g.stage='eyes';g.left=4.25;g.danger=[];ev('look')}
 else {
  if(scuffed()||g.danger.length){g.lives--;g.combo=0;g.comboUntil=0;g.mult=1;ev('caught',g.danger[0]??-1,scuffed()?1:0);if(!g.lives){finish(false);return}}
  else{g.checks++;g.money+=6;if(g.checks<=3)beat(-1,95,'들키지 않았다!');ev('relief')}
  g.stage='sleep';g.left=max(11,18-g.night*2-g.round*.65);g.round++;g.danger=[]
 }
}

 const active=new Map();
 function reset(i){const p={...rest(),...spawn(i)};peers.set(i,p);active.set(i,{budget:.3,last:0,when:g.time,serial:0});return p}
 function start(n){
  if(started())return;
  for(const i of peers.keys())reset(i);
  cake.reset();replay=0;cooldown={};lastDab={};sync();initMatch(n);
  for(const a of active.values())a.when=0;
 }
 function input(i,m){
  const p=peers.get(i),a=active.get(i);
  if(!p||!started()||!m||m.n!==g.n)return;
  if([m.x,m.y,m.h,m.pitch,m.yaw].every(Number.isFinite)&&Math.abs(m.pitch)<=1.26&&Math.abs(m.yaw)<100000){
   a.budget=Math.min(2.3,a.budget+Math.max(0,g.time-a.when)*4.98);a.when=g.time;
   const dx=m.x-p.x,dy=m.y-p.y,d=hypot(dx,dy);
   const h=clamp(m.h,0,1.07);
   const slices=ceil(d/.112);
   let ok=d<=a.budget+.001&&free(m.x,m.y,h,!!m.duck);
   if(ok)for(let j=1;j<slices;j++)if(!free(p.x+dx*j/slices,p.y+dy*j/slices,h,!!m.duck)){ok=false;break}
   if(ok){a.budget=max(0,a.budget-d);Object.assign(p,{x:m.x,y:m.y,h,duck:!!m.duck})}
   Object.assign(p,{pitch:m.pitch,yaw:m.yaw,move:m.move?1:0,tool:m.tool?1:0,swing:m.swing>0?.3:0});
  }
  for(const q of Array.isArray(m.req)?m.req.slice(0,10):[]){
   if(!started()||!q||!Number.isSafeInteger(q.act)||q.act<=p.act||!Number.isFinite(q.pitch)||!Number.isFinite(q.yaw)||Math.abs(q.pitch)>1.26||!['dig','fill','pen','buy','ping','lift','toss'].includes(q.type))continue;
   p.act=q.act;
   if((q.type==='ping'||q.type==='lift')&&a.last>g.time){g.seen[i]=p.act;continue}
   perform(i,{...p,type:q.type,a:Number(q.a)||0,pitch:q.pitch,yaw:q.yaw});
   if(q.type==='ping'||q.type==='lift')a.last=g.time+1;
   if(q.type==='lift')Object.assign(p,spawn(i),{h:0})
  }
 }
 function advance(elapsed){while(started()&&elapsed>1e-6){dt=min(.05,elapsed);authority();elapsed-=dt;if(g.time>600&&started())finish(false)}}
 return {reset,peers,remove(i){active.delete(i);peers.delete(i)},get g(){return g},start,input,advance,
  home(){let {n,night}=g;g=game();g.n=n;g.night=night;cake.reset();replay=0;sync()}};
}
if(require.main!==module){module.exports={kitchen};return}
const dir=process.env.DATA_DIR||path.join(__dirname,'.data');
fs.mkdirSync(dir,{recursive:true});
const db=new DatabaseSync(path.join(dir,'bites.sqlite'));
db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS best (player TEXT, night INTEGER, mode TEXT, tag TEXT, score INTEGER, combo INTEGER, ms INTEGER, created INTEGER, PRIMARY KEY(player,night,mode)); CREATE INDEX IF NOT EXISTS by_score ON best(night,mode,score DESC,ms,created)');
const save=db.prepare('INSERT INTO best VALUES (?,?,?,?,?,?,?,?) ON CONFLICT(player,night,mode) DO UPDATE SET tag=excluded.tag,score=excluded.score,combo=excluded.combo,ms=excluded.ms,created=excluded.created WHERE excluded.score>best.score OR (excluded.score=best.score AND excluded.ms<best.ms)');
const list=db.prepare('SELECT tag,score,combo,ms FROM best WHERE night=? AND mode=? ORDER BY score DESC,ms,created LIMIT 30');
const rank=db.prepare('SELECT pos FROM (SELECT player,RANK() OVER(ORDER BY score DESC,ms) AS pos FROM best WHERE night=? AND mode=?) WHERE player=?');
const users=new Map(),rooms=new Map(),rates=new Map();
const key=()=>randomBytes(20).toString('hex'),alphabet='BCDFGHJKLMNPQRSTVWXYZ23456789';
const code=()=>Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');
function digest(x){return createHash('sha256').update(x).digest('hex')}
// Store chart: same-day launches and outbound purchase clicks share one vote.
// Keep only a per-day, per-app digest. Never persist a visitor ID or an IP.
const appIds = new Set([
 'files','fleetai','vaultfile-mcp','startrawl','summonpet','onebite','gwangclick','font',
 'textmoji','sticker','sign','kit','geulkkumi','naengbiseo','mood','selectgear'
]);
const storeDay = now=>Math.floor((now+9*3600000)/86400000); // Asia/Seoul
db.exec('CREATE TABLE IF NOT EXISTS store_opens (day INTEGER NOT NULL, app TEXT NOT NULL, device BLOB NOT NULL, PRIMARY KEY(day,app,device)) WITHOUT ROWID');
const addOpen=db.prepare('INSERT OR IGNORE INTO store_opens(day,app,device) VALUES(?,?,?)');
const countOpens=db.prepare('SELECT app, count(*) AS n FROM store_opens WHERE day BETWEEN ? AND ? GROUP BY app');
const expireOpens=db.prepare('DELETE FROM store_opens WHERE day<?');
let activeDay,openCounts;
function chart(now){
 const day=storeDay(now);
 if(day!==activeDay){
  expireOpens.run(day-6);
  const counts=Object.fromEntries(Array.from(appIds,id=>[id,0]));
  for(const row of countOpens.all(day-6,day))if(appIds.has(row.app))counts[row.app]=row.n;
  openCounts=counts;activeDay=day
 }
 return {counts:openCounts,days:7}
}
chart(Date.now());
setInterval(()=>chart(Date.now()),3600000).unref();
function trackOpen(body){
 const {id,visitor}=body;
 if(!appIds.has(id)||typeof visitor!=='string'||!/^[0-9a-f]{32}$/i.test(visitor))return false;
 chart(Date.now());
 const device=createHash('sha256').update(activeDay+':'+id+':'+visitor.toLowerCase()).digest();
 if(addOpen.run(activeDay,id,device).changes)openCounts[id]++;
 return true
}
function label(id){return ['달빛','몰래','졸린','용감한','바삭한','반짝','살금','날쌘'][parseInt(id[0],16)%8]+['모카','토리','버터','찹쌀','치즈','앵두','마롱','자몽'][parseInt(id[1],16)%8]+id.slice(2,5).toUpperCase()}
function board(n,mode){return list.all(n,mode)}
function update(r,now){
 const sim=r.sim;if(!sim)return;
 const elapsed=max0(now-r.at)/1000;r.at=now;
 if(!r.paused)sim.advance(Math.min(elapsed,26));
 if(sim.g.scene==='result'&&!r.saved){
  r.saved=true;const g=sim.g;
  if(g.end==='win'&&g.time>=2){
   const {uid,tag,mode}=r.team;
   save.run(uid,g.night,mode,tag,g.score,g.peak,Math.round(g.time*1000),Date.now());
   r.place=rank.get(g.night,mode,uid)?.pos||0
  }
 }
}
const max0=n=>Math.max(0,n);
function drop(u){
 const r=u.r;users.delete(u.token);r.members.delete(u.i);r.sim?.remove(u.i);
 if(!r.members.size)rooms.delete(r.code);
 else if(r.lead===u.i)r.lead=r.members.keys().next().value
}
function reply(u,m={}){
 const r=u.r,g=r.sim?.g;
 const base=g&&g.n===m.n&&Number.isSafeInteger(m.from)&&m.from>=0&&m.from<=g.ops.length?m.from:0;
 return {id:u.i,code:r.code,tag:u.tag,boss:r.lead===u.i,place:r.place,from:base,solo:r.solo,
  peers:[...r.members.values()].map(p=>({id:p.i,tag:p.tag,p:r.sim?.peers.get(p.i)})),
  state:g?{...g,log:g.log.filter(a=>a[0]>(m.n===g.n?(m.event||0):0)),ops:g.ops.slice(base)}:null}
}
function start(r,n,now){
 if(r.sim?.g.scene==='play')return;
 r.at=now;r.place=0;r.saved=false;r.paused=false;
 if(!r.sim)r.sim=kitchen();
 const members=[...r.members.values()];for(const u of members)r.sim.reset(u.i);
 const size=members.length;
 r.team={uid:digest(members.map(x=>x.uid).sort().join(':')),mode:size===1?'solo':'team',tag:members.map(x=>x.tag).join(' · ')};
 r.sim.start(n)
}
const stage=n=>[0,1,2].includes(n)?n:0;
function handle(action,m,now,ip){
 if(action==='board')return {rows:board(stage(m.night),m.mode==='team'?'team':'solo'),online:users.size};
 if(action==='join'){
  const solo=m.kind==='solo';
  if(users.size>=300)return {error:'busy'};
  let r;
  if(m.kind==='quick')r=[...rooms.values()].find(a=>a.quick&&a.members.size<4&&(!a.sim||a.sim.g.scene==='lobby'));
  if(m.kind==='code'){r=rooms.get(m.code);if(!r||r.solo)return {error:'missing'}}
  if(!r){
   if(rooms.size>=80)return {error:'busy'};
   let c;do{c=code()}while(rooms.has(c));r={code:c,solo,quick:m.kind==='quick',members:new Map(),at:now,lead:0,place:0};rooms.set(c,r)
  }
  if(r.members.size>=4)return {error:'full'};
  if(r.sim?.g.scene==='play')return {error:'playing'};
  const uid=digest(/^[a-z0-9]{32}$/.test(m.profile)?m.profile:key());
  let i=0;while(r.members.has(i))i++;
  const u={r,i,at:now,uid,token:key(),tag:label(uid)};
  users.set(u.token,u);r.members.set(i,u);r.sim?.reset(i);
  if(solo)start(r,stage(m.night),now);
  return {...reply(u),token:u.token}
 }
 const u=users.get(m.token);if(!u)return {error:'missing'};
 const r=u.r;u.at=now;
 if(action==='leave'){drop(u);return {ok:true}}
 update(r,now);
 if(r.lead===u.i){
  if(m.cmd==='start')start(r,stage(m.night),now);
  if(m.cmd==='lobby'&&r.sim){r.sim.home();r.place=0}
  if(r.solo)r.paused=!!m.paused
 }
 if(r.sim?.g.scene==='play'&&!r.paused){r.sim.input(u.i,m);update(r,now)}
 return reply(u,m)
}
setInterval(()=>{const now=Date.now();for(const u of users.values())if(now-u.at>25000)drop(u);for(const [ip,q] of rates)if(now-q.at>65000)rates.delete(ip)},3000).unref();
const api='/api/onebite/';
const server=createServer(async(req,res)=>{
 const respond=(v,st=200)=>{res.writeHead(st,{'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(v))};
 try{
 const url=req.url.split('?')[0];
 if(process.env.WEB_ROOT&&req.method==='GET'&&!url.startsWith(api)){
  const name=url==='/onebite/'||url==='/'?'index.html':url.split('/').pop();
  if(!/^[a-zA-Z0-9_-]+\.(html|bin|png|jpg|js|woff2|webmanifest|txt)$/.test(name))return respond({},404);
  const file=path.join(process.env.WEB_ROOT,name);
  if(!fs.existsSync(file))return respond({},404);
  const mime={html:'text/html;charset=utf-8',js:'text/javascript',woff2:'font/woff2',jpg:'image/jpeg',png:'image/png',webmanifest:'application/manifest+json'};
  res.writeHead(200,{'Content-Length':fs.statSync(file).size,'Content-Type':mime[name.split('.').pop()]||'application/octet-stream'});fs.createReadStream(file).pipe(res);return
 }
 if(url===api+'health')return respond({ok:true});
 if(url===api+'chart'&&req.method==='GET')return respond(chart(Date.now()));
 const act=url.slice(api.length);
 if(!url.startsWith(api)||!['join','sync','board','leave','open'].includes(act)||req.method!=='POST')return respond({},404);
 if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return respond({},403);
 if(!/^application\/json/.test(req.headers['content-type']||''))return respond({},415);
 const now=Date.now(),ip=req.headers['x-real-ip']||req.socket.remoteAddress;
 let q=rates.get(ip);if(!q||now-q.at>10000){q={at:now,total:0,joins:0,opens:0};rates.set(ip,q)}
 if(act==='open'){
  if(req.headers['sec-fetch-site']==='cross-site')return respond({},403);
  if(!/^application\/json\s*(?:;|$)/i.test(req.headers['content-type']||''))return respond({},415);
  if(++q.opens>60)return respond({error:'busy'},429)
 }
 if(++q.total>1800||(act==='join'&&++q.joins>24))return respond({error:'busy'},429);
 let raw='';for await(const b of req){raw+=b;if(raw.length>8192)return respond({},413)}
 const body=JSON.parse(raw);
 if(!body||typeof body!=='object')return respond({},400);
 if(act==='open')return trackOpen(body)?respond({ok:true}):respond({error:'invalid'},400);
 respond(handle(act,body,now,ip))
 }catch(e){if(!(e instanceof SyntaxError))console.error(e.message);respond({error:'invalid'},400)}
});
server.listen(Number(process.env.PORT||3006),process.env.LISTEN||'127.0.0.1',()=>console.log('One Bite ready',server.address().port));
