/* Township. Every area is its own floating platform: Kitchen, Shop Street, Long-term Goals, Cash Pool.
   Scenes: street.js, places.js, interiors.js. Models: models.js. Engine: kit.js.
   Rules: rules.js. Saved data: store.js. Panels, forms and cards: ui.js. */
import * as THREE from './lib/three.module.js';
import {RoomEnvironment} from './lib/RoomEnvironment.js';
import {B,K,tex,unit,group,makeEnv,bake,merge,syncEnv,panels,halos,U,FREE,rnd} from './kit.js';
import {MODELS,build} from './models.js';
import {lit,glow,tickParticles,burst,island,tree} from './props.js';
import * as ST from './street.js';
import * as PL from './places.js';
import {makeUI,SHOPS as STOCK} from './ui.js';
import {clock} from './rules.js';
import {bed,partyHat} from './quarters.js';
import {makeSpeech} from './speech.js';
import {makeShow} from './newyear.js';
import {makeCurtain} from './clouds.js';
import {makeTour} from './tour.js';
import {interior,allInteriors,isBuilt,bankUpd,glows} from './interiors.js';
const {SW,SD}=ST,{KW,KD,GW,GD,BW,BD,SLOTS,drawTicket,drawBook,setCoinText,signUp,grapes,wheels,chef,bankDef}=PL;
const $=s=>document.querySelector(s),Q=new URLSearchParams(location.search);
/* tests on this computer may pretend it is another moment: ?now=2026-12-22T10:00 */
if(Q.has('now')&&location.hostname==='localhost')clock.off=new Date(Q.get('now'))-Date.now();
const step=async p=>{$('#load i').style.width=p+'%';await new Promise(r=>setTimeout(r,Q.has('manual')?0:16))};
try{await Promise.race([Promise.all([document.fonts.load('500 40px "Jersey 15"')]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
await step(12);

/* ---------- renderer, light, camera ---------- */
const canvas=$('#gl'),COARSE=matchMedia('(pointer:coarse)').matches;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.NeutralToneMapping;
const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
const hemi=new THREE.HemisphereLight('#fff','#888',1),fill=new THREE.DirectionalLight('#ffe9d0',.9),sun=new THREE.DirectionalLight('#fff',2.5);
scene.add(hemi,fill,sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(COARSE?2048:4096,COARSE?2048:4096);sun.shadow.bias=-.0006;sun.shadow.normalBias=.045;Object.assign(sun.shadow.camera,{near:1,far:140});
const SUN_OFF=new THREE.Vector3();
const cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,420),CAM_DIR=new THREE.Vector3(1,.82,1).normalize().multiplyScalar(120);
let aspect=1,viewH=28,SHEET=false,ZF=1,PR=Math.min(devicePixelRatio,COARSE?1.75:2);
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(PR);renderer.setSize(w,h,false);aspect=w/h;
 viewH=Math.max(30/aspect,27);SHEET=innerWidth<=820&&innerHeight>innerWidth;ZF=Math.min(1,viewH*aspect/47.5*1.5);cam.left=-viewH*aspect/2;cam.right=viewH*aspect/2;cam.top=viewH/2;cam.bottom=-viewH/2;cam.updateProjectionMatrix()}

/* ---------- icons: every model photographed once, used in pins and panels ---------- */
const ICON={};
{const ids=Object.keys(MODELS),N=144,nx=7,ny=Math.ceil(ids.length/nx),s=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1,-1,.1,50);s.environment=scene.environment;s.environmentIntensity=.5;s.add(new THREE.HemisphereLight('#fff6ea','#c9a98c',1.5));const l=new THREE.DirectionalLight('#fff0d8',2.6);l.position.set(-1,4,3.4);s.add(l);
 renderer.setPixelRatio(1);renderer.setSize(nx*N,ny*N,false);renderer.setScissorTest(true);renderer.setClearColor(0,0);const bx=new THREE.Box3(),ct=new THREE.Vector3(),sz=new THREE.Vector3();
 ids.forEach((id,i)=>{const g=new THREE.Group();MODELS[id](g);const env=makeEnv(),ms=bake(g,env,{cell:.08});s.add(g);bx.setFromObject(g);bx.getCenter(ct);bx.getSize(sz);const r=Math.max((sz.x+sz.z)*.36,sz.y*.42+(sz.x+sz.z)*.2)*1.04;c.left=c.bottom=-r;c.right=c.top=r;c.updateProjectionMatrix();const d=/^(ticket|cow|check|receipt|flame|bank)$/.test(id)?[.55,.5,1.1]:/^(pie|cheese)$/.test(id)?[-.7,.85,1]:[.8,.8,1];c.position.set(ct.x+d[0]*9,ct.y+d[1]*9,ct.z+d[2]*9);c.lookAt(ct);
  const x=(i%nx)*N,y=(i/nx|0)*N;renderer.setViewport(x,y,N,N);renderer.setScissor(x,y,N,N);syncEnv(env);renderer.render(s,c);s.remove(g);ICON[id]={x,y:(ny*N)-y-N,env,ms}});
 for(const id of ids){const I=ICON[id],k=document.createElement('canvas');k.width=k.height=N;k.getContext('2d').drawImage(canvas,I.x,I.y,N,N,0,0,N,N);ICON[id]={c:k,src:k.toDataURL()};I.env.u.uVol.value.dispose();I.ms.forEach(m=>{m.geometry.dispose();m.material.dispose()})}
 renderer.setScissorTest(false)}
const ic=(id,cl='')=>`<img class="ic ${cl}" src="${ICON[id].src}" alt="" draggable="false">`;
const now={};
addEventListener('resize',()=>{renderer.setViewport(0,0,innerWidth,innerHeight);resize();if(now.sunA!=null)applyTime()});renderer.setViewport(0,0,innerWidth,innerHeight);resize();
await step(25);

/* what the bank shows; ui.js keeps it up to date */
const SHOPS={...STOCK,bank:{name:'Cash Pool Bank',em:'bank',col:'#f2d27a'}};
const money={saved:0,owed:0,pool:1,total:0};
const updateBank=()=>bankUpd.forEach(f=>f());

/* ---------- build the platforms ---------- */
ST.buildStreet();await step(50);PL.buildKitchen();await step(66);PL.buildGarden();await step(82);PL.buildBank();await step(92);
const PLATS=[
 {id:'kitchen',name:'The Kitchen',sub:'',obj:PL.kitchen,env:PL.envK,W:KW,D:KD,zoom:1.62,y:.9},
 {id:'street',name:'Shop Street',sub:'',obj:ST.street,env:ST.env,W:SW,D:SD,zoom:1.2,y:.7},
 {id:'garden',name:'Long-term Goals',sub:'',obj:PL.garden,env:PL.envG,W:GW,D:GD,zoom:1.62,y:-.1},
 {id:'bank',name:'Cash Pool',sub:'',obj:PL.bank,env:PL.envB,W:BW,D:BD,zoom:1.62,y:1.6}];
const STEP=new THREE.Vector3(24,0,-24);
PLATS.forEach((p,i)=>{p.root=new THREE.Group();p.root.position.copy(STEP).multiplyScalar(i);p.obj.position.set(-p.W/2,0,-p.D/2);p.root.add(p.obj);scene.add(p.root);p.pos=p.root.position.clone();p.pos.y=p.y;/* the chef's quarters stick out to the right: look between them and the kitchen */if(!i){p.pos.x+=.6;p.pos.z-=.6}});
const IBASE=new THREE.Vector3(0,0,130),IPOS=id=>IBASE.clone().addScaledVector(STEP,['diner','burger','bakery','bank'].indexOf(id));
const getInt=id=>{const n=!isBuilt(id),it=interior(id,money,scene,IPOS(id));if(n)applyTime();return it};
scene.add(lit,glow);

/* ---------- pins and pick boxes ---------- */
const pinTex=id=>tex(128,136,c=>{c.fillStyle='#4a2f3c';c.fillRect(8,0,112,112);c.fillRect(50,112,28,10);c.fillRect(57,122,14,10);c.fillStyle='#fff3e2';c.fillRect(16,8,96,96);c.fillStyle='#ffe0c2';c.fillRect(16,92,96,12);c.drawImage(ICON[id].c,15,5,98,98)});
const pins=[],picks=[];
function pin(par,x,y,z,icon,s,key){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pinTex(icon),depthWrite:false,depthTest:false,toneMapped:false}));sp.renderOrder=9;sp.position.set(x,y,z);par.add(sp);pins.push({sp,y,s,key,k:1,o:pins.filter(p=>p.sp.parent===par).length%10})}
function pick(pi,b,data){const m=new THREE.Mesh(new THREE.BoxGeometry(b[3]-b[0],b[4]-b[1],b[5]-b[2]));m.position.set((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2);m.visible=false;Object.assign(m.userData,data);PLATS[pi].obj.add(m);picks.push({m,pi})}
for(const s of ST.shopDefs){pick(1,[s.x0,0,0,s.x1,s.h+(s.top||1.4),3.9],s.click?{shop:s.id}:{item:s.id});pin(s.group,(s.x1-s.x0)/2,s.h+(s.top||1)+1.15,1.6,SHOPS[s.id].em,1.6,s.id)}
pick(3,[1,0,.4,9,5.4,4.9],{shop:'bank'});pin(PL.bankB,5,7.1,3,'bank',1.5,'bank');
SLOTS.forEach((t,i)=>{pick(0,[t.x-.42,1.9,.3,t.x+.42,3.2,.75],{item:'task'+i});pin(PL.kitchen,t.x,3.62,.5,'ticket',.82,'task'+i)});pick(0,[1.7,1.1,.4,2.5,1.65,1.1],{item:'new'});
pick(0,[9.9,.7,2.9,12.5,1.3,4.9],{item:'book'});pin(PL.kitchen,11.2,2.35,3.9,'book',1.15,'book');pick(0,[8.4,1.9,.3,9.7,3.0,1.2],{item:'jar'});pin(PL.kitchen,9.0,3.72,.6,'jar',.95,'jar');
pick(0,[9.7,3.9,-2.6,14,5.9,0],{item:'quarters'});pick(2,[.3,0,.2,7.7,1.9,4.7],{item:'wine'});pick(2,[7.9,0,.2,11.9,3.5,4.6],{item:'cheese'});pick(2,[8,0,5.5,11.9,1.4,9.4],{item:'cow'});pick(2,[.3,0,5.7,6.8,1.7,9.6],{item:'kimchi'});
pin(PL.garden,3.9,2.75,2.4,'grapes',1.35,'wine');pin(PL.garden,9.85,4.5,1.8,'cheese',1.35,'cheese');pin(PL.garden,9.9,2.35,7.1,'cow',1.35,'cow');pin(PL.garden,2.7,2.65,7.2,'onggi',1.35,'kimchi');

/* =====================================================================  SKY, CLOUDS, TIME OF DAY  */
const sky={uT:{value:new THREE.Color()},uM:{value:new THREE.Color()},uB:{value:new THREE.Color()},uRes:{value:new THREE.Vector2()},uPx:{value:4},uSun:{value:new THREE.Vector3()},uMoon:{value:new THREE.Vector3()},uSunC:{value:new THREE.Color()},uC1:{value:new THREE.Color()},uC2:{value:new THREE.Color()},uLow:{value:0},uNight:U.uNight,uTime:U.uTime};
{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:sky,depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'void main(){gl_Position=vec4(position.xy,1.,1.);}',
 fragmentShader:`uniform vec3 uT,uM,uB,uSun,uMoon,uSunC,uC1,uC2;uniform float uLow;uniform vec2 uRes;uniform float uPx,uNight,uTime;
 float bay(vec2 p){p=mod(p,4.);float a=mod(p.x,2.),b=mod(p.y,2.),c=floor(p.x/2.),d=floor(p.y/2.);return (4.*(a*2.+b*3.-4.*a*b)+(c*2.+d*3.-4.*c*d))/16.;}
 float h(vec2 p){p=fract(p*vec2(.1231,.1417));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
 float oct(vec2 d){d=abs(d);return max(max(d.x,d.y),(d.x+d.y)*.72);}
 void main(){vec2 p=floor(gl_FragCoord.xy/uPx),r=floor(uRes/uPx);float y=p.y/r.y;float n=14.;y=floor(y*n+bay(p))/n;vec3 c=y>.5?mix(uM,uT,(y-.5)*2.):mix(uB,uM,y*2.);
 float dz=bay(p);
 // stars
 vec2 ms=p-floor(uMoon.xy*r);float mr=uMoon.z*r.y;float mq=oct(ms);
 if(uNight>.3){float k=h(p);if(k>.9972&&mq>mr*1.3){float tw=step(.25,fract(uTime*.25+k*900.));c=mix(c,vec3(1.,.97,.86),(.35+.65*tw)*smoothstep(.55,1.,uNight)*(.4+.6*y));}}
 // sun: a wide warm glow when it is low, a tight ring when it is high
 vec2 sd=p-floor(uSun.xy*r);float R=uSun.z*r.y,q=oct(sd);
 float gl=clamp(1.-length(sd/vec2(1.5,1.))/(R*4.5),0.,1.);c=mix(c,uSunC,floor(gl*gl*uLow*6.+dz)/6.*.6);
 if(q<R*1.8&&dz<.3*(1.8-q/R)&&q>R)c=mix(c,uSunC,.55);if(q<=R)c=uSunC;
 // moon: always a crescent, never the sun
 vec2 cut=ms-vec2(mr*.45,mr*.32);if(q>R){if(mq<=mr&&oct(cut)>=mr*.82)c=vec3(1.,.95,.81);else if(mq<mr*1.8&&dz<.3*(1.8-mq/mr)&&mq>mr)c=mix(c,vec3(1.,.95,.81),.45);}
 // two cloud banks make a horizon for the sun and moon to come and go behind
 float x=floor(p.x/5.)*5.;float t1=x+floor(uTime*1.2/5.)*5.,t2=x+floor(uTime*2.4/5.)*5.;
 float h1=36.+7.*sin(t1*.021)+9.*abs(sin(t1*.052+1.))+4.*abs(sin(t1*.131));float h2=17.+6.*sin(t2*.017+2.)+8.*abs(sin(t2*.043))+4.*abs(sin(t2*.11+.7));
 h1=floor(h1/3.)*3.;h2=floor(h2/3.)*3.;
 if(p.y<h1)c=mix(uC1,mix(uC1,uB,.5),floor(clamp((h1-p.y)/26.,0.,1.)*4.+dz)/4.);if(p.y<h1&&p.y>=h1-2.)c=mix(uC1,uSunC,.35);
 if(p.y<h2)c=uC2;if(p.y<h2&&p.y>=h2-2.)c=mix(uC2,uSunC,.35);
 gl_FragColor=vec4(c,1.);}`}));q.frustumCulled=false;q.renderOrder=-100;scene.add(q)}
const drift=[];
{const mk=(fn)=>{const g=new THREE.Group();fn(g);merge(g,FREE);g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false}});scene.add(g);return g};
 const cloud=(n,s)=>g=>{for(let i=0;i<n;i++){const a=i-(n-1)/2,f=1-Math.abs(a)/n*1.3;K(g,a*.95,-.35,0,1.15,.55+f*.35*s,1.5*f+.5,'#ffffff',{ch:.05,e:.16,k:'cloud'});K(g,a*.95+.15,.1+f*.2,-.05,.95*f+.2,.45+f*.55*s,1.1*f+.2,'#ffffff',{ch:.05,e:.16,k:'cloud'});if(f>.6)K(g,a*.95-.1,.7*s,.05,.75*f,.45*s+rnd()*.35,.8*f,'#ffffff',{ch:.05,e:.16,k:'cloud'});K(g,a*.95,-.5,0,.85,.2,1.2*f+.2,'#dfe9f4',{ch:.03,k:'cloud'});if(rnd()>.4)K(g,a*.95+.3,-.2,.75*f+.25,.5,.35,.45,'#ffffff',{ch:.05,e:.16,k:'cloud'})}};
 [[-.92,.62,4,1,.012],[-.35,.86,3,.7,.009],[.42,.72,5,1.15,.011],[.98,.32,4,.9,.013],[-1.05,-.2,5,1.2,.015],[-.72,-.72,4,1,.017],[.12,-.88,5,1.1,.015],[.78,-.62,4,1.15,.016],[1.2,.02,3,.7,.012],[.2,.42,3,.6,.008]].forEach(([u,v,n,s,sp],i)=>drift.push({g:mk(cloud(n,s)),u,v,sp,s:s*.95,d:70+i*3,bob:.004}));
 const balloon=mk(g=>{const c=['#e8604f','#fff3e2','#f2c14e','#fff3e2'];[[.9,.5],[1.5,.5],[1.9,.6],[2.0,.6],[1.8,.5],[1.3,.35]].forEach(([w,h],i)=>{let y=.0;for(let k=0;k<i;k++)y+=[.5,.5,.6,.6,.5][k];for(let q=0;q<4;q++)K(g,(q-1.5)*w/4,y,0,w/4+.01,h,w*(q===0||q===3?.72:1),c[q],{ch:.03})});for(const a of [-.32,.32])for(const b of [-.32,.32])K(g,a,-.9,b,.04,.95,.04,'#6d4327');K(g,0,-1.4,0,.8,.55,.8,'#b9783f',{k:'straw'});K(g,0,-.9,0,.88,.1,.88,'#8a5a3a');K(g,0,-.55,0,.2,.2,.2,'#ffb03b',{e:1.9})});drift.push({g:balloon,u:.62,v:.5,sp:.006,s:.8,d:60,bob:.02,key:'b'});
 const islet=t=>mk(g=>{island(g,3,3,{side:'#a98a6a',deep:2.6,lip:'#a5ca82',lipX:[0,3]});B(g,0,0,0,3,.1,3,'#a9cf86',{k:'grass'});tree(g,1,1,.8,t,.1);if(!t){tree(g,2.1,1.7,.6,true,.1)}else{B(g,1.6,.1,1.5,1,.7,.9,'#f7e3c4');for(let j=0;j<3;j++)B(g,1.5+j*.18,.8+j*.16,1.4,1.2-j*.36,.17,1.1,'#c9604c',{k:'slate'});B(g,1.95,.1,2.4,.3,.45,.03,'#8a5a3a')}});drift.push({g:islet(true),u:-.8,v:.18,sp:0,s:.62,d:58,bob:.012,far:1},{g:islet(false),u:.9,v:-.28,sp:0,s:.5,d:58,bob:.014,far:1});}
/* pictures of six of those clouds in the light of the moment, for the curtain (clouds.js) */
function photograph(){const W=640,H=520,c=new THREE.OrthographicCamera(-1,1,1,-1,.1,60),bx=new THREE.Box3(),ct=new THREE.Vector3(),sz=new THREE.Vector3(),was=scene.children.map(o=>o.visible),out=[];renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.setClearColor(0,0);
 for(const {g} of drift.slice(0,6)){scene.children.forEach(o=>{if(!o.isLight)o.visible=o===g});g.position.set(0,0,0);g.scale.setScalar(1);g.updateMatrixWorld(true);bx.setFromObject(g);bx.getCenter(ct);bx.getSize(sz);const r=(sz.x+sz.z)*.37;c.left=-r;c.right=r;c.top=r*H/W;c.bottom=-c.top;c.updateProjectionMatrix();c.position.copy(ct).addScaledVector(CAM_DIR,.25);c.lookAt(ct);renderer.render(scene,c);
  const k=document.createElement('canvas');k.width=W;k.height=H;k.getContext('2d').drawImage(canvas,0,0);out.push(k)}
 scene.children.forEach((o,i)=>o.visible=was[i]);resize();return out}
const TOD=[
 {id:'day',label:'Day',n:0,top:'#7cc7e8',mid:'#bfe6ee',bot:'#fdf0d3',sun:'#fff1da',si:2.55,dir:[-7,30,24],hs:'#fff8ec',hg:'#cbb59b',hi:1.12,fi:.75,ei:.42,ex:1,sunA:.672,moonA:0,rad:.05,low:0,c1:'#dff1f1',c2:'#fffdf6',dc:'#fff8dc'},
 {id:'sunset',label:'Sunset',n:.5,top:'#6d79bd',mid:'#f0a09a',bot:'#ffd896',sun:'#ffb070',si:2.6,dir:[-26,17,22],hs:'#ffd6c4',hg:'#a4809a',hi:.85,fi:.3,ei:.3,ex:1,sunA:.825,moonA:0,rad:.1,low:1,c1:'#ec958c',c2:'#f8b898',dc:'#fff0b4'},
 {id:'night',label:'Night',n:1,top:'#121838',mid:'#29336a',bot:'#574f86',sun:'#a9beff',si:.75,dir:[20,30,13],hs:'#8fa4ea',hg:'#4a4076',hi:.62,fi:.08,ei:.12,ex:1.02,sunA:0,moonA:.367,rad:.1,low:0,c1:'#413c78',c2:'#332f66',dc:'#ffe2a0'}];
const hr=new Date().getHours();let tod=Q.has('tod')?+Q.get('tod'):hr>=19||hr<6?2:hr>=17?1:0;
const cA=new THREE.Color();
const flat=t=>({n:t.n,si:t.si,hi:t.hi,fi:t.fi,ei:t.ei,ex:t.ex,dir:t.dir,sunA:t.sunA,moonA:t.moonA,rad:t.rad,low:t.low,...Object.fromEntries(['top','mid','bot','sun','hs','hg','dc','c1','c2'].map(k=>[k,cA.set(t[k]).getRGB({}, k==='top'||k==='mid'||k==='bot'||k==='dc'||k[0]==='c'?THREE.SRGBColorSpace:THREE.LinearSRGBColorSpace)&&(()=>{const o=cA.getRGB({}, /top|mid|bot|dc|c1|c2/.test(k)?THREE.SRGBColorSpace:THREE.LinearSRGBColorSpace);return [o.r,o.g,o.b]})()]))});
const lerpS=(a,b,k)=>{const o={};for(const q in a)o[q]=Array.isArray(a[q])?a[q].map((v,i)=>v+(b[q][i]-v)*k):a[q]+(b[q]-a[q])*k;return o};
Object.assign(now,flat(TOD[tod]));
/* sun and moon ride the same arc: in from the right, over the top, down behind the clouds on the left.
   a goes 0..1 along the arc and only ever grows, so nothing runs backwards or turns into the other */
const wheel=a=>{a-=Math.floor(a);const q=2*a-1;return [1.1-1.2*a,(aspect<1?.94:1)-1.8*q*q]};
function applyTime(){const t=now;U.uNight.value=t.n;sky.uT.value.setRGB(...t.top);sky.uM.value.setRGB(...t.mid);sky.uB.value.setRGB(...t.bot);sky.uSunC.value.setRGB(...t.dc);sky.uC1.value.setRGB(...t.c1);sky.uC2.value.setRGB(...t.c2);sky.uLow.value=t.low;
 sky.uSun.value.set(...wheel(t.sunA),t.rad);sky.uMoon.value.set(...wheel(t.moonA),.055);
 for(const [c,v] of [[sun.color,t.sun],[hemi.color,t.hs],[hemi.groundColor,t.hg]])c.r=v[0],c.g=v[1],c.b=v[2];sun.intensity=t.si;hemi.intensity=t.hi;fill.intensity=t.fi;scene.environmentIntensity=t.ei;renderer.toneMappingExposure=t.ex;SUN_OFF.set(...t.dir);
 for(const h of halos)h.h.material.opacity=Math.max(0,t.n-.15)*.95*h.k;for(const p of panels)if(!glows.includes(p))p.material.color.setScalar(1-.3*t.n);ST.streetNight(t.n)}
const TI=[`<rect x="5" y="5" width="6" height="6"/><path d="M7 1h2v2H7zM7 13h2v2H7zM1 7h2v2H1zM13 7h2v2h-2zM3 3h2v2H3zM11 3h2v2h-2zM3 11h2v2H3zM11 11h2v2h-2z"/>`,`<path d="M4 9V7h2V5h4v2h2v2zM1 10h14v2H1zM3 13h10v2H3zM7 1h2v2H7zM2 4h2v2H2zM12 4h2v2h-2z"/>`,`<path d="M6 2h4v2H8v2H7v3h1v2h2v1h3v1h-2v1H6v-1H4v-2H3V6h1V4h2z"/>`];
let todRun=0;
/* the sky turns to another time of day */
function turnSky(i,s=2.6){const a=JSON.parse(JSON.stringify(now)),b=flat(TOD[i]);for(const q of ['sunA','moonA'])while(b[q]<a[q]-1e-4)b[q]++;const id=++todRun;tween(s,k=>{if(id!==todRun)return;Object.assign(now,lerpS(a,b,eio(k)));applyTime()})}
function setTod(i,quick){tod=i;const el=$('#tod');el.innerHTML=`<svg viewBox="0 0 16 16" width="26" height="26" shape-rendering="crispEdges" fill="${['#f2a51f','#e8604f','#5a4f9a'][i]}">${TI[i]}</svg><small>${TOD[i].label}</small>`;el.setAttribute('aria-label',`Time of day: ${TOD[i].label}. Tap to change`);
 if(quick){todRun++;Object.assign(now,flat(TOD[i]));applyTime()}else turnSky(i)}
$('#tod').onclick=()=>{setTod((tod+1)%3);ui.refresh()};

/* =====================================================================  STATE, CAMERA, UI  */
const IZ=1.9;
let nav=1,mode='town',curShop=null;
/* on a visit to a friend's town only the recipe book opens */
let visiting=false;const theirs=k=>visiting&&k!=='book';
const camT=PLATS[nav].pos.clone();const camGoal=camT.clone();let zoomCur=PLATS[nav].zoom,zoomGoal=zoomCur,smooth=true;
const tweens=[];
function tween(dur,fn,done){tweens.push({t:0,dur,fn,done})}
const eio=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
function veil(on){$('#veil').style.opacity=on?1:0;return new Promise(r=>setTimeout(r,on?260:240))}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>el.classList.remove('on'),1800)}
function moveBlk(){const b=document.querySelector('#nav button[aria-current=true]');if(!b)return;const k=$('#blk');k.style.left=b.offsetLeft+'px';k.style.width=b.offsetWidth+'px'}
function setNav(i,jump){nav=Math.max(0,Math.min(PLATS.length-1,i));const p=PLATS[nav];camGoal.copy(p.pos);zoomGoal=p.zoom;if(jump){camT.copy(camGoal);zoomCur=zoomGoal}
 $('#tTitle').textContent=p.name;$('#tSub').textContent=p.sub;
 $('#add').textContent=nav===2?'+ Add a goal':'+ Add a task';document.body.dataset.at=p.id;document.querySelectorAll('#nav button[data-i]').forEach(b=>b.setAttribute('aria-current',+b.dataset.i===nav));moveBlk()}
$('#nav').insertAdjacentHTML('beforeend',PLATS.map((p,i)=>`<button data-i="${i}"><span class="l">${p.name}</span><span class="sh">${['Kitchen','Street','Goals','Bank'][i]}</span></button>`).join(''));
$('#nav').addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b||mode!=='town')return;setNav(+b.dataset.i)});
addEventListener('resize',moveBlk);addEventListener('orientationchange',()=>setTimeout(moveBlk,200));window.ResizeObserver&&new ResizeObserver(()=>{const k=$('#blk');k.style.transition='none';moveBlk();void k.offsetWidth;k.style.transition=''}).observe($('#nav'));document.fonts&&document.fonts.ready.then(moveBlk);setTimeout(moveBlk,400);
addEventListener('keydown',e=>{if(stage!=='town'||tour.on()||show)return;if(e.key==='Escape'&&ui.isForm())return ui.cancel();if(/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.target.type!=='checkbox')return;if($('#sheet').classList.contains('on'))return;if(mode==='town'){if(e.key==='ArrowRight')setNav(nav+1);if(e.key==='ArrowLeft')setNav(nav-1);if(e.key==='Escape'&&visiting)ui.home()}else if(mode==='shop'&&e.key==='Escape')leaveShop()});
$('#backTop').onclick=leaveShop;
const INK='#4a2f3c';
function isoSVG(U,fn){const polys=[];let X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9;const P=(x,y,z)=>{const px=(x-z)*.866*U,py=(x+z)*.5*U-y*U;X0=Math.min(X0,px);X1=Math.max(X1,px);Y0=Math.min(Y0,py);Y1=Math.max(Y1,py);return px.toFixed(1)+','+py.toFixed(1)};
 const q=(pts,fill,op=1,st=INK)=>polys.push(`<polygon points="${pts.map(p=>P(...p)).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${st}" stroke-width="1.2" stroke-linejoin="round"/>`);
 const box=(x,y,z,w,h,d,c,op=1)=>{q([[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d]],c[1],op);q([[x+w,y,z],[x+w,y,z+d],[x+w,y+h,z+d],[x+w,y+h,z]],c[2],op);q([[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]],c[0],op)};
 fn(q,box);return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(X0-2).toFixed(1)} ${(Y0-2).toFixed(1)} ${(X1-X0+4).toFixed(1)} ${(Y1-Y0+4).toFixed(1)}">${polys.join('')}</svg>`}
function coinSVG(n){const L=4,W=3;return isoSVG(8,(q,box)=>{const gw=W+.3,gh=L*1+.3;
 q([[0,0,0],[gw,0,0],[gw,0,gw],[0,0,gw]],'#bfe6f3',.9);q([[0,0,0],[0,gh,0],[0,gh,gw],[0,0,gw]],'#cdeaf5',.55);q([[0,0,0],[gw,0,0],[gw,gh,0],[0,gh,0]],'#cdeaf5',.55);
 const cubes=[];for(let y=0;y<L;y++)for(let z=0;z<W;z++)for(let x=0;x<W;x++)if(cubes.length<n)cubes.push([x,y,z]);
 cubes.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])).forEach(([x,y,z])=>box(.15+x,.02+y,.15+z,.9,.9,.9,['#ffe08a','#e8aa1c','#c98f12']));
 q([[0,0,gw],[gw,0,gw],[gw,gh,gw],[0,gh,gw]],'#e3f5fb',.22);q([[gw,0,0],[gw,0,gw],[gw,gh,gw],[gw,gh,0]],'#bfe6f3',.28);q([[0,gh,0],[gw,gh,0],[gw,gh,gw],[0,gh,gw]],'#ffffff',.35);
 q([[.25,.2,gw],[.55,.2,gw],[.55,gh-.3,gw],[.25,gh-.3,gw]],'#ffffff',.6,'none')})}
function cashSVG(frac){const layers=Math.max(0,Math.min(6,Math.ceil(frac*6-.01)));return isoSVG(8,(q,box)=>{box(0,0,0,3.4,.3,2.6,['#d6ad74','#b08a58','#8d6738']);
 const bricks=[];for(let y=0;y<layers;y++)for(let z=0;z<2;z++)for(let x=0;x<2;x++)bricks.push([x,y,z]);
 bricks.sort((a,b)=>(a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])).forEach(([x,y,z])=>{const bx=.1+x*1.6,by=.3+y*.5,bz=.1+z*1.2;
  box(bx,by,bz,.6,.5,1.1,['#86e093','#4fb55e','#3f9a4c']);box(bx+.6,by,bz,.3,.5,1.1,['#f3ecc0','#d8cf98','#c4bb82']);box(bx+.9,by,bz,.6,.5,1.1,['#86e093','#4fb55e','#3f9a4c'])})})}
function jars(coins,cash){$('#glass').innerHTML=coinSVG(Math.max(0,Math.min(36,Math.ceil(coins/25))));$('#locker').innerHTML=cashSVG(cash)}
function flyBlock(from,to,cls=''){if(!from||!to)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),d=document.createElement('div');d.className='sq '+cls;document.body.appendChild(d);
 const x0=a.left+a.width/2-8,y0=a.top+a.height/2-8,x1=b.left+b.width/2-8,y1=b.top+b.height/2-8;d.style.left=x0+'px';d.style.top=y0+'px';
 const an=d.animate([{transform:'translate(0,0)'},{transform:`translate(${(x1-x0)*.5}px,${(y1-y0)*.5-70}px)`},{transform:`translate(${x1-x0}px,${y1-y0}px)`}],{duration:650,easing:'steps(8,end)'});
 an.onfinish=()=>{d.remove();to.classList.remove('pulse');void to.offsetWidth;to.classList.add('pulse')}}
function hookSel(){const it=$('#items');if(!it)return;const sel=document.createElement('div');sel.id='sel';it.prepend(sel);it.addEventListener('mouseover',e=>{const r=e.target.closest('.item,.card');if(!r)return;sel.style.top=r.offsetTop+'px';sel.style.height=r.offsetHeight+'px'})}
const GSPOT={wine:[[4.6,1.7,3.9],['#7a3a8c','#b06fc2','#8bc977','#f2b632']],cheese:[[9.85,1.6,3.4],['#ffcb45','#ffe08a','#e8963a']],cow:[[9.8,1.2,7.2],['#fffaf0','#dff1f7','#f2b632']],kimchi:[[2.75,1.8,7.9],['#e2503f','#8ec76a','#f2b632']]};
function setRipe(k){for(const g of grapes){g.u.visible=g.thr<k;g.v.visible=!g.u.visible}}
function grow(p,k){if(p==='wine')setRipe(k);if(p==='cheese')wheels.forEach((w,i)=>w.visible=i<Math.round(k*wheels.length))}
/* ---- item views: fly to one item, look at it head-on, hide the other items ---- */
const frontTo=new THREE.Vector3(.12,.32,1).normalize().multiplyScalar(120),_d=new THREE.Vector3(),_r=new THREE.Vector3();let dirK=0;
const wp=(pi,x,y,z)=>new THREE.Vector3(x-PLATS[pi].W/2,y,z-PLATS[pi].D/2).add(STEP.clone().multiplyScalar(pi));
const ITEMS={rail:{pi:0,zoom:3.3,name:'Tickets',sub:'Everything on the rail',focus:()=>wp(0,4.55,2.2,.4)},
 book:{pi:0,zoom:4.6,name:'Recipe book',sub:'One page per day',focus:()=>wp(0,11.2,1.1,3.9)},
 quarters:{pi:0,zoom:5,dir:[.45,.62,1],name:"Chef's quarters",sub:'Upstairs, behind the dining room',focus:()=>wp(0,11.45,4.6,-1.2)},
 new:{pi:0,zoom:5.6,name:'Ticket printer',sub:'New recipes come out here',focus:()=>wp(0,2.3,1.7,.7)},
 jar:{pi:0,zoom:4.6,name:'Coin jar',sub:'Your spendable coins',focus:()=>wp(0,9.2,2.3,.6)},
 wine:{pi:2,zoom:2.9,name:'Vineyard',sub:'Wine: ripens over months',focus:()=>wp(2,3.9,1.0,3.0)},
 cheese:{pi:2,zoom:3.6,name:'Cheese cave',sub:'Cheese: ages over weeks',focus:()=>wp(2,9.8,1.5,2.6)},
 cow:{pi:2,zoom:3.9,name:'Cow pen',sub:'Fresh cow milk',focus:()=>wp(2,9.5,.8,7.4)},
 kimchi:{pi:2,zoom:3.5,name:'Kimchi jars',sub:'Fermenting in onggi jars',focus:()=>wp(2,3.3,.9,7.8)}};
/* what the cards of the tour look at, from the front unless it says otherwise: the printer and the rail, the jar, the soft-serve cart, the vines, the coin at the bank */
const LOOK={ticket:{zoom:4.1,focus:()=>wp(0,2.35,2.15,.5)},jar:ITEMS.jar,shop:{zoom:5.2,dir:[-.6,.5,1],focus:()=>wp(1,20.2,1.2,9.35)},wine:ITEMS.wine,coin:{zoom:4.3,focus:()=>wp(3,5,1.5,6.9)}};
/* an empty rail gets a sample ticket for as long as the tour is there */
let sample=false,aim=0;
function tourLook(i,look){setNav(i);aim=look?1:0;if(look){camGoal.copy(LOOK[look].focus());zoomGoal=LOOK[look].zoom;frontTo.set(...LOOK[look].dir||[.12,i===2?.5:.32,1]).normalize().multiplyScalar(120)}
 const want=look==='ticket'&&!SLOTS[0].task;if(want===sample)return;sample=want;if(want){drawTicket({...SLOTS[0],task:{t:'Water the plants',steps:[],served:false,coins:10}});const m=SLOTS[0].mesh;if(!calm)tween(.9,k=>{m.position.y=2.4-.5*(1-eio(k));m.scale.y=Math.max(.02,eio(k))})}else drawTicket(SLOTS[0])}
SLOTS.forEach((t,i)=>{ITEMS['task'+i]={pi:0,zoom:6,get name(){return t.task?t.task.t:'Empty clip'},sub:'Recipe ticket',focus:()=>wp(0,t.x,2.3,.4)}});
for(const s of ST.shopDefs)if(!s.click)ITEMS[s.id]={pi:1,zoom:3.1,name:SHOPS[s.id].name,sub:'Shop window',focus:()=>wp(1,(s.x0+s.x1)/2,1.9,3.6)};
function focusItem(id){chef.pin=id==='rail'?4.1:null;if(/^task/.test(id)){const t=SLOTS[+id.slice(4)];chef.pin=t.x+(t.x>6.2?-1.15:1.15)}}
async function enterItem(id){if(theirs(id))return;
 if(/^task/.test(id)){const t=SLOTS[+id.slice(4)].task;return t&&ui.openTicket(t.id)} // every ticket opens in the list of the day
 const hop=mode==='shop'&&ITEMS[curShop]&&ITEMS[id].pi===ITEMS[curShop].pi&&id!==curShop;if(mode!=='town'&&!hop)return;mode='busy';const I=ITEMS[id];try{const d0=dirK;hideTip();const f=I.focus(),from=camT.clone(),z0=zoomCur;smooth=false;focusItem(id);frontTo.set(...I.dir||[.12,I.pi===2?.5:.32,1]).normalize().multiplyScalar(120);
  $('#tTitle').textContent=I.name;$('#tSub').textContent=I.sub;document.body.classList.add('initem');$('#backTop').textContent='‹ Back';
  await new Promise(r=>tween(.8,k=>{const e=eio(k);camT.lerpVectors(from,f,e);zoomCur=z0+(I.zoom-z0)*e;dirK=d0+(1-d0)*e},r));
  curShop=id;document.body.classList.add('inshop');ui.render(id);$('#panel').classList.add('on');mode='shop'}catch(e){console.error(e);chef.pin=null;dirK=0;document.body.classList.remove('initem');mode='town';smooth=true;setNav(nav,true)}}
async function leaveItem(){const I=ITEMS[curShop];$('#panel').classList.remove('on');const from=camT.clone(),z0=zoomCur,end=PLATS[I.pi].pos.clone();
 await new Promise(r=>tween(.8,k=>{const e=eio(k);camT.lerpVectors(from,end,e);zoomCur=z0+(PLATS[I.pi].zoom-z0)*e;dirK=1-e},r));
 chef.pin=null;dirK=0;document.body.classList.remove('inshop','initem');smooth=true;setNav(I.pi,true);curShop=null;mode='town';ui.closed()}
const backLabel=t=>`‹ Back<span class="l">${t.replace(/^Back/,'')}</span>`;
const served=[];
function serve(id,model){const it=getInt(id);if(!it.spots.length)return;const k=served.filter(s=>s.id===id).length%it.spots.length,p=it.spots[k];const old=served.filter(s=>s.id===id&&s.k===k).pop();if(old&&old.u){it.g.remove(old.u);old.u.traverse(o=>o.isMesh&&o.geometry.dispose());old.u=null}
 const u=unit(it.g,p[0],p[1],p[2]);build(model,u,0,0,0,.62);merge(u,it.env);served.push({id,k,u});
 tween(.55,q=>{const y=q<.6?2.2*(1-Math.pow(q/.6,2)):.35*Math.sin((q-.6)/.4*Math.PI);u.position.y=p[1]+y;const s=q<.6?1:1+.18*Math.sin((q-.6)/.4*Math.PI);u.scale.set(s,2-s,s)},()=>{u.position.y=p[1];u.scale.setScalar(1)});
 setTimeout(()=>burst(it.g,p[0],p[1]+.2,p[2],26,['#f2b632','#ffe08a','#e98a78','#fff6ee','#7cc0d6'],{up:3,s:.09}),330);it.hop=1}
function renderPanel(id){$('#backTop').innerHTML=backLabel(id==='bank'?'Back to the plaza':'Back to the street');ui.render(id)}
const defOf=id=>id==='bank'?bankDef:ST.shopDefs.find(d=>d.id===id);
const entryPlat=id=>id==='bank'?3:1;
function entryPoint(id){if(id==='bank')return new THREE.Vector3(5-BW/2,1.4,4-BD/2).add(PLATS[3].root.position);const s=defOf(id);return new THREE.Vector3(s.x0+(s.x1-s.x0)/2-SW/2,1.4,SD*-.5+3.2).add(PLATS[1].root.position)}
async function enterShop(id){if(mode!=='town'||visiting)return;mode='busy';try{hideTip();await enterShop2(id)}catch(e){console.error(e);mode='town';smooth=true;$('#veil').style.opacity=0;setNav(nav,true)}}
async function enterShop2(id){
 const f=entryPoint(id);
 const from=camT.clone(),z0=zoomCur;smooth=false;
 await new Promise(r=>tween(.8,k=>{const e=eio(k);camT.lerpVectors(from,f,e);zoomCur=z0+(3.4-z0)*e},r));
 await veil(true);getInt(id);curShop=id;document.body.classList.add('inshop');
 PLATS.forEach(p=>p.root.visible=false);const it=getInt(id);allInteriors().forEach(v=>v.root.visible=v===it);
 camT.copy(it.pos);zoomCur=IZ;camGoal.copy(it.pos);zoomGoal=IZ;smooth=true;it.root.scale.setScalar(.88);renderPanel(id);
 await veil(false);tween(.5,k=>{it.root.scale.setScalar(.88+.12*(1-Math.pow(1-k,3)))});$('#panel').classList.add('on');mode='shop'}
async function leaveShop(){if(mode!=='shop')return;mode='busy';if(ITEMS[curShop])return leaveItem();$('#panel').classList.remove('on');await veil(true);
 const id=curShop;getInt(id).root.visible=false;PLATS.forEach(p=>p.root.visible=true);document.body.classList.remove('inshop');
 const pi=entryPlat(id),f=entryPoint(id);
 camT.copy(f);zoomCur=3.4;smooth=false;nav=pi;await veil(false);
 const from=camT.clone(),end=PLATS[pi].pos.clone();await new Promise(r=>tween(.8,k=>{const e=eio(k);camT.lerpVectors(from,end,e);zoomCur=3.4+(PLATS[pi].zoom-3.4)*e},r));
 smooth=true;setNav(pi,true);curShop=null;mode='town';ui.closed()}

/* ---------- hover, tap, swipe ---------- */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let hover=null;
const pinData=k=>ITEMS[k]?{item:k}:{shop:k},PINPLAT=k=>k==='bank'?3:SHOPS[k]?1:ITEMS[k].pi;
const vacant=k=>/^task/.test(k||'')&&!SLOTS[+k.slice(4)].task;
/* the chef can be tapped too, for another line; the box goes where the chef goes */
pick(0,[-.32,0,-.25,.32,1.25,.25],{chef:true});const tapBox=picks.at(-1).m;
const pool=()=>{const c=bed.who(chef.g);if(tapBox.parent!==c)c.add(tapBox);return picks.filter(p=>p.pi===nav&&!(p.m===tapBox&&(visiting||mode!=='town'))&&!vacant(p.m.userData.item)&&!theirs(p.m.userData.item)).map(p=>p.m)};
const canPick=()=>!arr&&!show&&mode==='town'||mode==='shop'&&!!ITEMS[curShop];
function hitAt(e){mouse.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mouse,cam);const pl=mode==='town'?pins.filter(p=>PINPLAT(p.key)===nav&&!vacant(p.key)&&!theirs(p.key)):[],s=ray.intersectObjects(pl.map(p=>p.sp),false)[0];if(s)return pinData(pl.find(p=>p.sp===s.object).key);const h=ray.intersectObjects(pool(),false)[0];return h&&h.object.userData}
function hideTip(){$('#tip').style.opacity=0;canvas.style.cursor='default';hover=null}
canvas.addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;if(!canPick())return hideTip();const h=hitAt(e),tip=$('#tip');if(!h||h.item&&h.item===curShop)return hideTip();
 hover=h.shop||h.item||null;if(h.chef){hover=null;canvas.style.cursor='pointer';tip.style.opacity=0;return}tip.textContent=h.shop?SHOPS[h.shop].name:h.item==='new'?'Print a new ticket':ITEMS[h.item].name;canvas.style.cursor=hover?'pointer':'default';tip.style.left=e.clientX+'px';tip.style.top=e.clientY+'px';tip.style.opacity=1});
function choose(e){if(!canPick())return;const h=hitAt(e);if(!h)return;if(ui.isForm()||$('#sheet').classList.contains('on'))return;if(h.chef)ui.chat();else if(h.item==='new')ui.openTask();else if(h.item)enterItem(h.item);else if(h.shop)enterShop(h.shop)}
let tStart=null;
canvas.addEventListener('pointerdown',e=>{if(arr||show)return;if(!e.pointerType||e.pointerType==='mouse')return choose(e);tStart={x:e.clientX,y:e.clientY}});
canvas.addEventListener('pointercancel',()=>{tStart=null});
canvas.addEventListener('pointerup',e=>{if(!tStart)return;const dx=e.clientX-tStart.x,dy=e.clientY-tStart.y;tStart=null;if(Math.abs(dx)<14&&Math.abs(dy)<14)return choose(e);if(mode==='town'&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)setNav(nav+(dx<0?1:-1))});
canvas.addEventListener('pointerleave',hideTip);

/* ---------- arrival: sky first, then the platforms float in, then the pins and panels ----------
   One clock (arr.t, in seconds) drives all of it. A tap or a key ends it, a second visit within hours runs it
   at double speed, and a device that asks for less motion skips it. */
const ARR_END=2.7,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;let arr=null;
const span=(a,b)=>Math.max(0,Math.min(1,(arr.t-a)/(b-a))),glide=k=>1-Math.pow(1-k,4),pop=k=>k<=0?0:1+2.2*Math.pow(k-1,3)+1.2*Math.pow(k-1,2);
/* the camera starts wide enough to see the next platform come down, then settles on the first */
const arrIn=()=>eio(span(.55,2.25));
/* kitchen up from the clouds, its neighbours down and up in turn; the one you land on goes first */
const arrY=i=>{const o=(i-nav+PLATS.length)%PLATS.length,a=o*.28;return (o%2?30:-34)*(aspect<1?1.7:1)*(1-glide(span(a,a+1.7)))};
function arrive(){let last=0;try{last=+localStorage.getItem('township-arrived')||0;localStorage.setItem('township-arrived',Date.now())}catch(e){}
 if(calm||mode!=='town'||Q.has('manual')&&!Q.has('intro'))return;arr={t:.3,sp:Date.now()-last<6*36e5?1.9:1};document.body.classList.add('arriving','hud1','hud2')}
/* ---------- the chef talks, and the New Year ---------- */
const headAt=new THREE.Vector3();
/* the spot above the chef's head on the screen; null while the kitchen is not what you are looking at */
function overHead(){if(mode!=='town'||stage!=='town'||nav!==0||arr||show||visiting||tour.on()||$('#sheet').classList.contains('on'))return null;
 const w=bed.who(chef.g),lying=bed.k>.5;w.updateWorldMatrix(true,false);headAt.set(0,lying?.75:1.42,0).applyMatrix4(w.matrixWorld);if(lying)headAt.y+=.55;headAt.project(cam);return {x:(headAt.x*.5+.5)*innerWidth,y:(-headAt.y*.5+.5)*innerHeight,top:SHEET?112:102}}
const speech=makeSpeech({where:overHead},calm);
/* fireworks over the kitchen, at night whatever the hour. ui.js decides when */
let show=null,dark=false,gala=0;
function party(year){if(show||mode!=='town')return;speech.hush();hideTip();setNav(0);document.body.classList.add('hud1','hud2');$('.ui').inert=true;show=makeShow(year,calm);dark=tod!==2&&!calm;if(dark)turnSky(2,1)}
function tickShow(dt){show.tick(dt);if(!bed.out()&&!bed.on)chef.cheer=.3;if(dark&&!show.night()){dark=false;turnSky(tod,1.6)}
 if(show.done()){show=null;$('.ui').inert=false;document.body.classList.remove('hud1','hud2');ui.refresh()}}
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>show?.skip(),true);
function tickArrive(dt){arr.t+=dt*arr.sp;/* the panels stay away when the fireworks are next */const wait=!greet&&ui.partyDue();if(arr.t>1.35&&!wait)document.body.classList.remove('hud1');if(arr.t>1.75&&!wait)document.body.classList.remove('hud2');if(arr.t>=ARR_END){arr=null;document.body.classList.remove('arriving','hud1','hud2');ui.refresh();if(greet){greet=false;tour.start(true)}}}
for(const e of ['pointerdown','keydown'])addEventListener(e,()=>{if(arr)arr.t=ARR_END},true);

/* ---------- loop ---------- */
const clockT=new THREE.Clock();let T=0,shadowR=0;const R3=new THREE.Vector3(),U3=new THREE.Vector3(),F3=new THREE.Vector3(),wv=new THREE.Vector3();
const near=par=>{par.getWorldPosition(wv);return wv.distanceTo(camT)<26};
function update(dt){T+=dt;U.uTime.value=T;if(arr)tickArrive(dt);if(show)tickShow(dt);
 for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(k);if(k>=1){tweens.splice(i,1);w.done&&w.done()}}
 if(smooth){const a=1-Math.exp(-dt*5.5);camT.lerp(camGoal,a);zoomCur+=(zoomGoal-zoomCur)*a}
 const inInt=mode!=='town'&&curShop&&!ITEMS[curShop];
 if(!inInt){PLATS.forEach((p,i)=>{p.root.position.y=(i===nav?0:-.35)+(p.bob=Math.sin(T*.6+i)*.05)+(arr?arrY(i):0)});ST.tickTraffic(dt);ST.tickPeds(dt,T);PL.life.forEach(f=>f(T,dt))}
 else{const it=isBuilt(curShop);if(it){it.life.forEach(f=>f(T));if(it.hop>0){it.hop-=dt*1.4;it.staff.position.y=.06+Math.abs(Math.sin(it.hop*9))*.25*Math.max(0,it.hop)}}}
 for(const s of ST.spinners)s.o.rotation.y=T*s.sp;
 for(const s of [...ST.shopDefs.filter(s=>s.click),bankDef]){const on=hover===s.id,g=s.group;s.gl=(s.gl||0)+((on?1:0)-(s.gl||0))*Math.min(1,dt*12);g.position.y=s.gl*.14;if(g.userData.mat)g.userData.mat.userData.glow.value=s.gl*.07}
 for(const p of pins){p.k+=((hover===p.key?1.22:1)-p.k)*Math.min(1,dt*14);p.sp.visible=stage==='town'&&mode==='town'&&!show&&!vacant(p.key)&&!theirs(p.key);p.sp.position.y=p.y+Math.sin(T*2.4+p.sp.position.x)*.09;const z=p.s*p.k*pinS*(arr?pop(span(1.5+p.o*.07,1.85+p.o*.07)):mode==='town'?Math.max(0,1-dirK*1.6):1);if(z<=0)p.sp.visible=false;p.sp.scale.set(z,z*1.0625,1)}
 for(const g of glows)g.material.opacity=.93+Math.sin(T*9)*.05*(Math.sin(T*.7)>.92?4:1);
 /* the tour turns to face what it shows, and back */
 if(mode==='town'&&(aim||dirK)){dirK+=(aim-dirK)*(calm?1:Math.min(1,dt*4.5));if(!aim&&dirK<.002)dirK=0}
 const off=new THREE.Vector3();if(mode==='shop'&&!ITEMS[curShop]&&!SHEET)off.set(2.2,0,-2.2);
 if(arr)off.addScaledVector(STEP,.36*Math.min(1,aspect/1.3)*(1-arrIn()));const tgt=camT.clone().add(off);const ks=dirK>0?dirK:(mode==='shop'?1:0);cam.zoom=zoomCur*(SHEET?ZF*(1+.6*ks):Math.min(1,ZF*(1+.3*ks)))*(arr?.5+.5*arrIn():1);cam.updateProjectionMatrix();_d.lerpVectors(CAM_DIR,frontTo,dirK);cam.position.copy(tgt).add(_d);cam.lookAt(tgt);
 if(ks>0){cam.updateMatrix();if(!SHEET){if(dirK>0){_r.setFromMatrixColumn(cam.matrix,0);tgt.addScaledVector(_r,viewH*aspect/cam.zoom*.17*dirK*(1-lean))}}else{_r.setFromMatrixColumn(cam.matrix,1);tgt.addScaledVector(_r,-viewH/cam.zoom*.2*ks*(1-lean))}cam.position.copy(tgt).add(_d);cam.lookAt(tgt)}
 /* while the tour talks, the town steps out from behind its card */
 if(tour.on()||lean>.001){{const a=calm?1:Math.min(1,dt*5);lean+=((tour.on()?1:0)-lean)*a;liftCur+=(lift-liftCur)*a}cam.updateMatrix();_r.setFromMatrixColumn(cam.matrix,SHEET?1:0);tgt.addScaledVector(_r,SHEET?-viewH/cam.zoom*liftCur*lean:-viewH*aspect/cam.zoom*(.1+.05*dirK)*lean);cam.position.copy(tgt).add(_d);cam.lookAt(tgt)}
 /* on a wide screen the town sinks and shrinks a little, so the fireworks have the sky to themselves */
 if(show||gala>.001){const on=show&&show.night()&&!SHEET;gala+=((on?1:0)-gala)*(calm?1:Math.min(1,dt*(on?3.2:4)));cam.zoom*=1-.36*gala;cam.updateProjectionMatrix();cam.updateMatrix();_r.setFromMatrixColumn(cam.matrix,1);tgt.addScaledVector(_r,viewH/cam.zoom*.25*gala);cam.position.copy(tgt).add(_d);cam.lookAt(tgt)}
 cam.updateMatrixWorld();speech.tick(dt);
 {const q=.25;sun.target.position.set(Math.round(tgt.x/q)*q,Math.round(tgt.y/q)*q,Math.round(tgt.z/q)*q);/* shadows ride along with the floating platform, or their edges crawl */if(!inInt)sun.target.position.y+=PLATS[nav].bob;sun.position.copy(sun.target.position).add(SUN_OFF);fill.position.copy(sun.target.position).add(wv.set(60,25,-20));fill.target=sun.target}
 const R=inInt?13:nav===1?19:nav===0?14:13;if(R!==shadowR){shadowR=R;const c=sun.shadow.camera;c.left=c.bottom=-R;c.right=c.top=R;c.updateProjectionMatrix()}
 // sky layer: placed in screen space so it stays calm while the camera zooms
 R3.setFromMatrixColumn(cam.matrixWorld,0);U3.setFromMatrixColumn(cam.matrixWorld,1);F3.setFromMatrixColumn(cam.matrixWorld,2);const hw=viewH*aspect/2/cam.zoom,hh=viewH/2/cam.zoom,par=R3.dot(camT)*.004,sc=hh/11;
 for(const d of drift){let u=d.u;if(d.sp){u=((d.u+T*d.sp*.6-par+1.45)%2.9+2.9)%2.9-1.45}else u=d.u-Math.sin(par*2)*.1;const v=(aspect<1&&d.far?(d.u<0?-.5:-.62):aspect<1&&d.key?.36:d.v)+Math.sin(T*.5+d.u*9)*d.bob-(arr&&(d.far||d.key)?2.4*(1-glide(span(.5,2))):0),s=d.s*sc*(aspect<1?.62:1);d.g.position.copy(tgt).addScaledVector(R3,u*hw).addScaledVector(U3,v*hh).addScaledVector(F3,-d.d);d.g.scale.setScalar(s)}
 renderer.getDrawingBufferSize(sky.uRes.value);sky.uPx.value=Math.max(2,Math.round(sky.uRes.value.y/220));
 scene.updateMatrixWorld();for(const p of PLATS)syncEnv(p.env);for(const it of allInteriors())if(it.root.visible)syncEnv(it.env);
 tickParticles(T,dt,now.n,near)}
let pinS=1;const pinSize=()=>{pinS=SHEET?1.5:1};addEventListener('resize',pinSize);pinSize();
/* if a device can't keep up, lower the pixel ratio a step at a time: before drawing, because a new size empties the picture */
let slow=0,seen=0;function frame(){requestAnimationFrame(frame);const dt=clockT.getDelta();if(stage==='closed')return;
 if(stage==='town'&&!arr&&++seen>40&&!document.hidden){slow=dt>.03&&dt<.3?slow+1:Math.max(0,slow-.5);if(slow>40&&PR>1){PR=Math.max(1,PR-.35);slow=0;seen=0;resize()}}
 update(Math.min(dt,.05));renderer.render(scene,cam)}
/* ---------- the opening ----------
   sky: only clouds and a card to fill in. closed: the curtain of clouds covers everything while the town gets ready.
   town: the clouds have parted and the platforms float in. It happens once for each visit. */
let stage=mode==='town'&&(!Q.has('manual')||Q.has('intro'))&&!/^#(?!street$|garden$|bank$)./.test(location.hash)?'closed':'town',curtain=null,opened=null,ready;const booted=new Promise(r=>ready=r),nextFrame=()=>new Promise(r=>{const t=setTimeout(r,200);requestAnimationFrame(()=>{clearTimeout(t);r()})});
const showPlats=on=>PLATS.forEach(p=>p.root.visible=on);
function sky0(){stage='sky';showPlats(false);document.body.classList.add('hud1','hud2')}
function openSky(){if(stage==='closed'&&!opened&&curtain){sky0();curtain.open()}}
function openTown(){if(stage==='town'&&!opened)return Promise.resolve();return opened||=(async()=>{await booted;await curtain.close();stage='closed';ui.uncard();
 // everything heavy happens here, out of sight: closing past days, painting tickets, sending it all to the graphics card
 await Promise.race([ui.tick(),new Promise(r=>setTimeout(r,2500))]);await warm();
 stage='town';$('.ui').inert=false;arrive();if(!arr)document.body.classList.remove('hud1','hud2');update(0);renderer.render(scene,cam);renderer.getContext().finish();await nextFrame();clockT.getDelta();curtain.open();if(!arr)ui.refresh()})()}
/* to a friend's town and home again: the clouds come over, the town changes behind them, and they move on */
async function travel(away,change){if(mode!=='town'||stage!=='town'||arr||show||tour.on())return false;mode='busy';hideTip();
 try{curtain||=makeCurtain(photograph(),calm,Q.get('way'));await curtain.close(!away);visiting=away;U.uAway.value=+away;PL.dressChef(away);change();setNav(0,true);update(0);renderer.render(scene,cam);await nextFrame()}finally{curtain?.open();mode='town'}return true}
/* draw what the arrival shows once, a platform at a time, so nothing stutters while it moves */
async function warm(f){for(const i of [nav,(nav+1)%4]){PLATS.forEach((p,j)=>p.root.visible=j===i);camT.copy(PLATS[i].pos);update(0);renderer.render(scene,cam);await(f?f(i):nextFrame())}showPlats(true);camT.copy(PLATS[nav].pos)}
/* ---------- the panels get the town handed over ---------- */
const at=k=>typeof k==='string'?$(k):k;
const ui=makeUI({ic,SLOTS,drawTicket,drawBook,signUp,money,grow,jars,toast,hookSel,keyboard:!COARSE,setTod:i=>{setTod(i);ui.refresh()},tod:()=>tod,times:TOD.map((t,i)=>[i,t.label]),bankPaint:updateBank,coinText:setCoinText,
 leave:leaveShop,travel,here:()=>curShop,busy:()=>mode==='busy'||!!arr||!!show||greet||stage!=='town'||tour.on(),veiled:()=>stage!=='town',sky:openSky,open:openTown,welcome:()=>{if(arr)greet=true;else if(!Q.has('manual')||Q.has('intro'))tour.start(true)},opening:()=>mode==='busy'&&!!curShop,atTicket:()=>curShop==='rail'||mode==='busy',
 go:id=>{if(ITEMS[id]){if(id===curShop)return ui.render(id);if(mode==='town')setNav(ITEMS[id].pi);enterItem(id)}else enterShop(id)},
 say:speech.say,hush:speech.hush,party,partyHat:on=>partyHat(chef.g,PL.envK,on),
 /* off to bed or back to work: walking when somebody is looking, at once when the town is only just opening */
 chef:(off,now)=>{if(off!==bed.on||now)bed.go(off,now||calm||stage!=='town')},
 fly:(a,b,c)=>flyBlock(at(a),at(b),c),
 cheer:s=>{chef.cheer=2.4;if(s)burst(PL.kitchen,s.x,2.9,.7,46,['#f2b632','#ffe08a','#e98a78','#fff6ee','#5fbf6c'],{up:4,s:.11})},
 printed:i=>{burst(PL.kitchen,2.1,1.5,1.0,20,['#fff6ee','#e98a9a','#ffe08a'],{up:2.6,s:.08});if(i>=0){const m=SLOTS[i].mesh;tween(.9,k=>{m.position.y=2.4-.5*(1-eio(k));m.scale.y=Math.max(.02,eio(k))})}},
 sparkle:p=>burst(PL.garden,...GSPOT[p][0],30,GSPOT[p][1],{up:3.4,s:.1}),
 bought:(id,m)=>{if(ITEMS[id]){const s=ST.shopDefs.find(d=>d.id===id);burst(ST.street,(s.x0+s.x1)/2,1.4,4.2,30,['#f2b632','#ffe08a','#e98a78','#fff6ee','#7cc0d6'],{up:3,s:.1})}else serve(id,m)},
 subs:o=>PLATS.forEach(p=>{if(o[p.id]!==p.sub){p.sub=o[p.id];if(PLATS[nav]===p&&!document.body.classList.contains('initem'))$('#tSub').textContent=p.sub}})});
/* a new town starts with the tour, once the platforms have arrived */
let greet=false,lean=0,lift=.17,liftCur=.17;const tour=makeTour({ic,closeAt:()=>ui.ready()?ui.closeAt():'23:00',go:tourLook,room:y=>{lift=Math.max(.1,.5-(56+y)/2/innerHeight)},idle:()=>mode==='town'&&stage==='town'&&!arr&&!show,ended:add=>{ui.refresh();if(add&&!$('#sheet').classList.contains('on'))ui.openTask()}});
$('#rail').onclick=()=>{if(mode==='town')enterItem('rail')};
$('#add').onclick=()=>{if(mode==='town')nav===2?ui.openGoal():ui.openTask()};
setNav(0,true);jars(0,0);updateBank();setTod(tod,true);ui.start();
for(let i=0;i<300;i++){ST.tickTraffic(.05);ST.tickPeds(.05,i*.05)}
const h=location.hash.slice(1);
if(h==='street')setNav(1,true);else if(h==='garden')setNav(2,true);else if(h==='bank')setNav(3,true);
else if((SHOPS[h]&&h!=='bank')||h==='bankin'){const id=h==='bankin'?'bank':h;setNav(entryPlat(id),true);const it=getInt(id);curShop=id;mode='shop';document.body.classList.add('inshop');PLATS.forEach(p=>p.root.visible=false);camT.copy(it.pos);camGoal.copy(it.pos);zoomCur=zoomGoal=IZ;renderPanel(id);$('#panel').classList.add('on')}
if(mode==='town')await warm(i=>step(i===nav?95:98));
update(0);await step(100);
window.__town={audit:ST.audit,scene,THREE,tod:()=>({...now}),setNav,enterShop,enterItem,leaveShop,setTod,info:()=>renderer.info.render,state:()=>({mode,nav,curShop,show:!!show}),arriving:()=>arr&&arr.t,stage:()=>stage,ui,step:s=>{for(let i=0;i<s*20;i++)update(.05)},render:()=>renderer.render(scene,cam),update,getInt};
if(stage!=='town'){curtain=makeCurtain(photograph(),calm,Q.get('way'));$('.ui').inert=true;if(ui.asking())sky0();else{showPlats(false);document.body.classList.add('hud1','hud2');curtain.now()}}
update(0);renderer.render(scene,cam);ready();$('#load').classList.add('off');setTimeout(()=>$('#load').remove(),500);
if(!Q.has('manual'))frame();
