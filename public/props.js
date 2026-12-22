/* Shared set pieces: floating island, plants, signs, smoke and the voxel particle system. */
import * as THREE from './lib/three.module.js';
import {B,K,C,S,unit,group,tex,rnd,shade,mix} from './kit.js';
export const FONT="'Jersey 15','Pixelify Sans',system-ui,sans-serif";

/* ---------- particles: two instanced meshes, one lit, one glowing ---------- */
const EM=[];const cols=new THREE.Color();
export function emit(par,n,glow,fn,opt={}){const e={par,n,glow,fn,...opt};EM.push(e);return e}
export function smoke(p,x,y,z,n=5,s=.18,rise=1,c='#fffaf2'){const col=new THREE.Color(c);emit(p,n,false,(i,T,o)=>{const k=(T*.24+i/n)%1,a=i*2.4;o.x=x+Math.sin(k*5+a)*.09*k*3*rise+k*.18*rise;o.y=y+k*rise;o.z=z+Math.cos(k*4+a)*.06;o.s=s*Math.sin(Math.min(1,k*1.15)*Math.PI)*(.7+.5*k);o.r=k*2+a;o.c=col})}
const MAX=900,geo=new THREE.BoxGeometry(1,1,1);
export const lit=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({roughness:.8}),MAX),glow=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({toneMapped:false}),MAX);
for(const m of [lit,glow]){m.frustumCulled=false;m.setColorAt(0,new THREE.Color('#fff'));m.count=0}
const o={x:0,y:0,z:0,s:0,r:0,c:null},v=new THREE.Vector3(),q=new THREE.Quaternion(),e3=new THREE.Euler(),sc=new THREE.Vector3(),mx=new THREE.Matrix4();
const bits=[];
export function burst(par,x,y,z,n,palette,{up=3,spread=1.6,s=.1}={}){const cs=palette.map(c=>new THREE.Color(c));for(let i=0;i<n;i++)bits.push({par,x,y,z,vx:(Math.random()-.5)*2*spread,vy:up*(.5+Math.random()*.7),vz:(Math.random()-.5)*2*spread,t:0,l:.7+Math.random()*.6,s:s*(.6+Math.random()*.8),c:cs[i%cs.length],r:Math.random()*6})}
const shown=p=>{for(let a=p;a;a=a.parent)if(!a.visible)return false;return true};
export function tickParticles(T,dt,night,near){let a=0,b=0;
 const add=(par,g)=>{if(o.s<.004)return;v.set(o.x,o.y,o.z);par.localToWorld(v);const m=g?glow:lit,i=g?b:a;if(i>=MAX)return;e3.set(o.r*.7,o.r,o.r*.4);q.setFromEuler(e3);sc.setScalar(o.s);mx.compose(v,q,sc);m.setMatrixAt(i,mx);m.setColorAt(i,o.c);g?b++:a++};
 for(const e of EM){if(!shown(e.par)||!near(e.par)||(e.night&&night<.3)||(e.day&&night>.6))continue;for(let i=0;i<e.n;i++){o.r=0;e.fn(i,T,o);add(e.par,e.glow)}}
 for(let i=bits.length-1;i>=0;i--){const p=bits[i];p.t+=dt;if(p.t>p.l){bits.splice(i,1);continue}p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;o.x=p.x;o.y=p.y;o.z=p.z;o.r=p.r+p.t*6;o.s=p.s*(1-Math.pow(p.t/p.l,3));o.c=p.c;add(p.par,true)}
 for(const [m,n] of [[lit,a],[glow,b]]){m.count=n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}}

/* ---------- floating island: soil block, grass lip, and rock columns hanging below ---------- */
export function island(p,W,D,{side='#a98a6a',rock='#8b7d78',deep=4,lip=null,lipX=[0,D],lipZ=1,gap=null}={}){
 B(p,0,-.7,0,W,.7,D,side,{k:'dirt',ch:0});B(p,.12,-1.0,.12,W-.24,.3,D-.24,shade(side,.8),{k:'dirt',ch:0});
 if(lip){if(lipZ)for(let x=0;x<W-.01;x+=.25){if(gap&&x>=gap[0]&&x<gap[1])continue;const h=.12+rnd()*.26;B(p,x,-h,D-.02,Math.min(.25,W-x),h+.02,.06,rnd()>.5?lip:shade(lip,.88),{k:'grass',ch:0})}for(let z=lipX[0];z<lipX[1]-.01;z+=.25){const h=.12+rnd()*.26;B(p,W-.04,-h,z,.06,h+.02,Math.min(.25,lipX[1]-z),rnd()>.5?lip:shade(lip,.88),{k:'grass',ch:0})}}
 const c=1.15,nx=Math.max(3,Math.round((W-.4)/c)),nz=Math.max(3,Math.round((D-.4)/c)),cx=(W-.4)/nx,cz=(D-.4)/nz;
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=Math.abs((i+.5)/nx*2-1),w=Math.abs((j+.5)/nz*2-1),e=1-Math.pow(Math.max(u,w),1.7);const h=.25+deep*e*(.65+rnd()*.5)+rnd()*.7;if(i<nx-4&&j<nz-4&&rnd()<.35)continue;
  const h1=h*.55,x=.2+i*cx,z=.2+j*cz;B(p,x,-1-h1,z,cx,h1,cz,mix(side,rock,.25+rnd()*.3),{k:'dirt',ch:.03});if(h>1)B(p,x+cx*.12,-1-h,z+cz*.12,cx*.76,h-h1,cz*.76,mix(rock,'#5d5668',rnd()*.45),{k:'stone',ch:.03})}}

/* ---------- plants: green stacked cubes, no trunks ---------- */
export function tree(p,x,z,s=1,tall=false,y0=0){const n=tall?5:4,H=(tall?2.5:1.45)*s,w0=(tall?1.05:1.3)*s,cs=['#5f9c52','#6cab5c','#7bbb69','#8bc977','#9bd486'];
 for(let i=0;i<n;i++){const f=tall?[1,.92,.76,.56,.32][i]:[.86,1,.78,.45][i],w=w0*f,j=(rnd()-.5)*.07*s;K(p,x+j,y0+i*H/n,z-j,w,H/n+.03,w,cs[i+(tall?0:1)],{k:'leaf'})}
 for(let i=0;i<5;i++){const a=i*1.257+rnd(),r=w0*.46;K(p,x+Math.cos(a)*r,y0+H*(.15+.12*i),z+Math.sin(a)*r,.3*s,.26*s,.3*s,cs[i%5],{k:'leaf'})}}
export function bush(p,x,z,s=1,y0=0){K(p,x,y0,z,.88*s,.44*s,.7*s,'#6cab5c',{k:'leaf'});K(p,x-.06*s,y0+.4*s,z,.58*s,.24*s,.46*s,'#8bc977',{k:'leaf'});K(p,x+.34*s,y0,z+.24*s,.4*s,.3*s,.4*s,'#7bbb69',{k:'leaf'});K(p,x-.36*s,y0,z+.2*s,.34*s,.24*s,.34*s,'#5f9c52',{k:'leaf'})}
export function flowers(p,x,z,w,d,y0=0,cs=['#e8607a','#fff6ee','#ffd34d']){B(p,x,y0,z,w,.05,d,'#8a6446',{k:'soil',ch:0});const n=Math.round(w/.2),m=Math.max(1,Math.round(d/.2));for(let i=0;i<n;i++)for(let j=0;j<m;j++){const X=x+.1+i*(w-.2)/(n-1||1),Z=z+.1+j*(d-.2)/(m-1||1),h=.12+rnd()*.12;K(p,X,y0+.05,Z,.045,h,.045,'#6cab5c',{ch:0,nv:true});K(p,X,y0+.05+h,Z,.11,.08,.11,cs[(i*2+j+(rnd()*2|0))%cs.length],{ch:0,nv:true})}}
export function plantPot(p,x,z,s=1,y=0,pot='#c46a4a'){K(p,x,y,z,.4*s,.38*s,.4*s,pot,{tp:1.25});K(p,x,y+.36*s,z,.54*s,.07*s,.54*s,shade(pot,1.15));K(p,x,y+.43*s,z,.6*s,.34*s,.6*s,'#5f9c52',{k:'leaf'});K(p,x+.12*s,y+.7*s,z-.04*s,.46*s,.3*s,.44*s,'#7bbb69',{k:'leaf'});K(p,x-.16*s,y+.62*s,z+.14*s,.34*s,.3*s,.34*s,'#6cab5c',{k:'leaf'});K(p,x+.05*s,y+.96*s,z,.24*s,.2*s,.24*s,'#8bc977',{k:'leaf'})}
export function bench(p,x,z){for(const a of [.12,1.32])B(p,x+a,.07,z,.08,.36,.46,'#3b4048');for(let i=0;i<3;i++)B(p,x,.42,z+.02+i*.16,1.52,.06,.13,'#c98a55');for(let i=0;i<2;i++)B(p,x,.6+i*.17,z-.06,1.52,.13,.05,'#c98a55')}
export function fit(g,txt,maxW,px,w=500){let s=px;do{g.font=`${w} ${s}px ${FONT}`;s-=2}while(g.measureText(txt).width>maxW&&s>10)}
export function signTex(txt,bg,fg,{w=512,h=128,edge}={}){return tex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);if(edge){g.lineWidth=8;g.strokeStyle=edge;g.strokeRect(6,6,w-12,h-12)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const ln=txt.length>8&&w<h*1.3?txt.split(' '):[txt];const L=ln.length>1?[ln.slice(0,Math.ceil(ln.length/2)).join(' '),ln.slice(Math.ceil(ln.length/2)).join(' ')]:ln;L.forEach((t,i)=>{fit(g,t,w*.9,h*(L.length>1?.42:.86));g.fillText(t,w/2,h/2+(i-(L.length-1)/2)*h*.36+h*.03)})})}
