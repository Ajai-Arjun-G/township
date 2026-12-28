/* The chef's quarters: a small bedroom upstairs, behind the dining room wall, and the way there.
   rules.js decides when the chef is off (chefOff). bed.go(on) sends the chef up or gets them out of bed; bed.go(on,true) does it at once. */
import * as THREE from './lib/three.module.js';
import {B,K,unit,group,tex,panel,halo,lamp,shade,aside} from './kit.js';
import {walk} from './models.js';
import {island,signTex,plantPot} from './props.js';

const F=3.92,X0=9,X1=13.3,Z0=-2.6,BX=10.3,OX=.7;          // floor height, the room's edges, the middle of the bed; OX moves it all in line with the end of the kitchen wall
export const bed={on:false,k:0,s:0,w:0,go(on,now){bed.w=!on&&!now&&bed.k===1?1.4:0;bed.on=on;if(now){bed.k=+on;bed.s=on?LONG:0}},out:()=>bed.s>0||bed.k>0};
/* from the stove around the island, past the table, out of the door, and up the stairs behind the wall */
const WAY=[[6.4,.07,2.15],[6.9,.07,3.2],[6.9,.07,5.9],[7.55,.07,6.6],[7.75,.07,7.25],[8.4,.07,7.6],[10.6,.07,7.2],[11.9,.07,6.2],[12.5,.07,5.85],[13.62,.07,4.9],[13.62,.07,2.2],[13.15,.07,1.2],[13.2,.07,-.3],[12.72+OX,.07,-1.75],[12.72+OX,F,-1.75],[11.35+OX,F,-1]].map(p=>new THREE.Vector3(...p));
const LEN=WAY.slice(1).map((p,i)=>p.distanceTo(WAY[i])),LONG=LEN.reduce((a,b)=>a+b,0),DOOR=LEN.slice(0,11).reduce((a,b)=>a+b,0);
const LIE=new THREE.Vector3(BX+OX,F+.62,-.72),zs=[];
let door,open,closed,flat,quilt,hatOff,cap,lids,face=0;

/* the front door swings on its hinge, with a dark hallway behind it */
export function frontDoor(g){for(const [x,y,w,h] of [[12.58,.07,.1,2.4],[13.62,.07,.1,2.4],[12.68,2.35,.94,.12]])B(g,x,y,.3,w,h,.1,'#fff3df');
 B(g,12.68,.07,.3,.94,2.28,.03,'#17121f',{ch:0,cs:false});const d=door=unit(g,12.68,.07,.36);
 B(d,0,0,0,.94,2.28,.07,'#c9604c',{k:'board'});B(d,.12,1.28,.06,.7,.75,.02,'#ffe3a8',{k:'glass',e:1.4,ch:0});B(d,.45,1.28,.07,.04,.75,.03,'#c9604c',{ch:0});K(d,.8,1.03,.12,.08,.08,.08,'#f2c14e',{k:'metal'});
 open=panel(d,signTex('OPEN','#fff6ee','#c9604c',{w:192,h:84}),.5,.22,.47,1.88,.105);closed=panel(d,signTex('CLOSED','#fff6ee','#4a2f3c',{w:192,h:84}),.5,.22,.47,1.88,.105);closed.visible=false}

/* what the chef wears to bed; the hat waits on the bedside table */
function nightclothes(chef){const h=chef.head,B1='#6f86cf';cap=unit(h);K(cap,0,.22,0,.345,.1,.335,'#fffdf4');K(cap,0,.32,-.01,.31,.1,.3,B1);K(cap,.05,.42,-.02,.24,.1,.24,'#f2c14e');K(cap,.14,.46,-.02,.2,.1,.18,B1);K(cap,.27,.38,-.02,.12,.14,.14,B1);K(cap,.29,.27,-.02,.13,.13,.13,'#fffdf4');
 lids=unit(h);for(const s of [-1,1]){K(lids,s*.07,.115,.142,.075,.022,.01,'#3a2430');K(lids,s*.105,.13,.142,.022,.02,.01,'#3a2430')}cap.visible=lids.visible=false}

export function buildQuarters(kitchen,env,chef){aside(()=>{const g=group(kitchen,OX,0,0),W='#a9bfdc',T='#e98a58',w=X1-X0;
 // the ground and the floor below, mostly out of sight
 island(group(g,X0-.2,0,Z0-.3),w+.2,-Z0+.3,{side:'#b89268',deep:2});
 B(g,X0,0,Z0,w,F-.2,-Z0,'#cf9a78',{k:'brick',ch:0});B(g,X1,1.75,-2.1,.05,.95,.75,'#fff8ee');B(g,X1+.03,1.83,-2.02,.04,.79,.59,'#ffe3a8',{k:'glass',e:1.4,ch:0});
 // floor and two walls, open to the front like the rooms downstairs
 B(g,X0,F-.2,Z0,w,.2,-Z0+.02,'#c98f5c',{k:'plankx',ch:0});B(g,X0,F,Z0,w,1.8,.22,W,{k:'plaster',ch:0});B(g,X0,F,Z0+.22,.22,1.8,-Z0-.22,W,{k:'plaster',ch:0});
 B(g,X0-.06,F+1.8,Z0-.06,w+.12,.15,.34,T,{k:'plankx'});B(g,X0-.06,F+1.8,Z0+.28,.34,.15,-Z0-.24,T,{k:'plankz'});
 B(g,X0+.22,F,Z0+.22,w-.22,.5,.04,'#f7eedd',{k:'board',ch:0});B(g,X0+.22,F+.5,Z0+.22,w-.22,.05,.07,'#fff8ec');B(g,X0+.22,F,Z0+.26,.04,.5,-Z0-.26,'#f7eedd',{k:'board',ch:0});B(g,X0+.22,F+.5,Z0+.29,.07,.05,-Z0-.29,'#fff8ec');
 // bed: head against the back wall
 const z=Z0+.3,wd='#a9683c',bw=1.34;B(g,BX-bw/2-.06,F,z,bw+.12,1.12,.1,wd,{k:'board'});B(g,BX-bw/2-.1,F+1.12,z-.02,bw+.2,.08,.14,shade(wd,1.2));B(g,BX-bw/2,F+.14,z+.1,bw,.18,1.92,wd,{k:'plankz'});for(const a of [-1,1])K(g,BX+a*(bw/2-.02),F,-.33,.13,.62,.13,shade(wd,1.2));B(g,BX-bw/2,F+.14,-.36,bw,.36,.07,wd,{k:'board'});
 B(g,BX-bw/2+.04,F+.32,z+.1,bw-.08,.16,1.84,'#fffaf0',{k:'cloth'});K(g,BX,F+.48,z+.4,.86,.16,.5,'#fffdf6',{k:'cloth'});K(g,BX,F+.62,z+.27,.74,.16,.28,'#f3ecdf',{k:'cloth'});
 // the quilt, flat over a made bed or pulled up over somebody
 const cover=(h,z0)=>{const u=unit(g,BX,F+.46,0),d=-.38-z0,c=['#7f97d6','#f2c98a'];K(u,0,0,z0+d/2,bw+.05,h,d,c[0],{k:'cloth'});for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%2)B(u,-bw/2+i*bw/4+.02,h,z0+.3+j*(d-.34)/3,bw/4-.03,.015,(d-.34)/3-.03,c[1],{k:'cloth',ch:0});K(u,0,.02,z0+.12,bw+.07,h+.02,.26,'#fffdf6',{k:'cloth'});return u};
 flat=cover(.1,-1.62);quilt=cover(.36,-1.5);quilt.visible=false;
 // bedside table: a candle lamp, and a place for the hat
 const tx=11.32;B(g,tx-.27,F,z,.54,.5,.5,wd,{k:'board'});B(g,tx-.31,F+.5,z-.02,.62,.06,.56,'#d59a62',{k:'plankx'});K(g,tx,F+.27,z+.51,.08,.07,.05,'#f2c14e',{k:'metal'});
 hatOff=unit(g,tx+.04,F+.56,z+.3);K(hatOff,0,0,0,.4,.14,.38,'#fff');K(hatOff,0,.14,0,.52,.2,.48,'#fff');hatOff.visible=false;
 K(g,X0+.3,F+1.3,-.72,.1,.2,.14,'#d9a93a',{k:'metal'});K(g,X0+.45,F+1.2,-.72,.3,.18,.3,T,{tp:.55});K(g,X0+.45,F+1.15,-.72,.16,.06,.16,'#ffe9ae',{e:1.95});halo(g,X0+.47,F+1.14,-.72,1.1,'#ffca6b',.7);lamp(env,OX+X0+.8,F+1.05,-.8,3.2,'#ffbe6a',.9);lamp(env,OX+BX+.5,F+1.3,-1.1,2,'#ffc98a',.6);
 // window, bookshelf, picture
 B(g,11.0,F+.78,Z0+.22,.98,.98,.07,'#fff8ee');B(g,11.08,F+.86,Z0+.28,.82,.82,.03,'#a9d9ea',{k:'glass',ch:0,e:.12});B(g,11.47,F+.86,Z0+.3,.05,.82,.03,'#fff8ee',{ch:0});B(g,11.08,F+1.24,Z0+.3,.82,.05,.03,'#fff8ee',{ch:0});for(const a of [10.93,11.86])B(g,a,F+.7,Z0+.3,.2,1.04,.06,'#8f7ad1',{k:'cloth',ch:0});B(g,10.86,F+1.72,Z0+.28,1.26,.06,.08,'#8a5a3a');
 B(g,X0+.22,F+.98,-2.05,.26,.06,.8,'#c98a55',{k:'plankz'});for(let i=0;i<5;i++)B(g,X0+.25,F+1.04,-2.0+i*.12,.18,.24+(i*3%4)*.03,.1,['#e8604f','#f2c14e','#7fae8a','#fff3e2','#4f84a1'][i],{ch:0});
 // rug, slippers, a plant and the stairs coming up
 B(g,11.05,F,-1.4,1.05,.02,1.1,'#8f7ad1',{k:'cloth',ch:0,cs:false});B(g,11.15,F+.02,-1.3,.85,.012,.9,'#e1def5',{k:'cloth',ch:0,cs:false});for(const a of [0,.2])K(g,11.24+a,F+.03,-.55,.13,.08,.24,'#e98a78',{k:'cloth'});plantPot(g,9.42,-.3,.42,F,'#f2c14e');
 B(g,12.3,F,-2.2,.84,.012,.9,'#2a2233',{ch:0,cs:false});for(const [x,zz,a,b] of [[12.22,-2.28,1.0,.07],[12.22,-1.3,1.0,.07],[12.22,-2.28,.07,.0],[13.15,-2.28,.07,1.05]])if(b)B(g,x,F+.62,zz,a,.07,b,'#c98a55');for(const [x,zz] of [[12.22,-2.28],[13.15,-2.28],[12.22,-1.3],[13.15,-1.3],[12.69,-1.3],[12.69,-2.28],[13.15,-1.8]])B(g,x,F,zz,.07,.62,.07,'#fff3df');
 nightclothes(chef);
 const t=tex(32,32,c=>{c.fillStyle='#4a2f3c';for(const [x,y,w,h] of [[4,3,24,9],[4,20,24,9],[14,9,12,8],[8,13,12,10]])c.fillRect(x,y,w,h);c.fillStyle='#fff6e0';for(const [x,y,w,h] of [[6,5,20,5],[6,22,20,5],[17,10,6,4],[13,13,7,5],[9,17,7,5]])c.fillRect(x,y,w,h)});t.magFilter=THREE.NearestFilter;
 for(let i=0;i<3;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}));m.visible=false;g.add(m);zs.push(m)}})}

const at=new THREE.Vector3(),side=new THREE.Vector3(),ease=k=>k*k*(3-2*k);
/* moves the chef while they are on the way, in bed or coming back. False means they are at the stove and cook as usual */
export function tickBed(c,x,T,dt){
 const go=bed.on&&(bed.s>0||Math.abs(x-WAY[0].x)<.05);
 if(bed.on){if(go&&bed.s<LONG)bed.s=Math.min(LONG,bed.s+dt*2.4);else if(bed.s>=LONG)bed.k=Math.min(1,bed.k+dt/1.2)}
 else if(bed.w>0)bed.w-=dt; // awake, but not up yet
 else if(bed.k>0)bed.k=Math.max(0,bed.k-dt/.9);else bed.s=Math.max(0,bed.s-dt*2.8);
 const k=bed.k,lying=k>.55,s=bed.s;cap.visible=hatOff.visible=lying;c.hat.visible=!lying;lids.visible=lying&&bed.on;c.eyes.visible=!lids.visible;quilt.visible=k>.9;flat.visible=!quilt.visible;
 door.rotation.y=-1.45*ease(Math.max(0,Math.min(1,1.5-Math.abs(s-DOOR)/1.1)));closed.visible=s>DOOR;open.visible=!closed.visible;
 zs.forEach((m,i)=>{const q=(T*.2+i/3)%1;m.visible=k===1&&bed.on;m.position.set(BX+.5+q*.62+Math.sin(q*7+i)*.07,F+1.2+q*1.25,-1.35);m.scale.setScalar(.2+.34*q);m.material.opacity=Math.min(1,q*6,(1-q)*3)});
 if(!bed.out())return false;
 let i=0,r=s;while(i<LEN.length-1&&r>LEN[i])r-=LEN[i++];at.lerpVectors(WAY[i],WAY[i+1],r/LEN[i]);
 const dx=(WAY[i+1].x-WAY[i].x),dz=(WAY[i+1].z-WAY[i].z);let want=Math.hypot(dx,dz)<.1?-Math.PI/2:Math.atan2(dx,dz);if(!bed.on&&Math.hypot(dx,dz)>.1)want+=Math.PI;if(k>0)want=-Math.PI/2;
 face+=Math.atan2(Math.sin(want-face),Math.cos(want-face))*Math.min(1,dt*9);c.rotation.set(0,face,0);c.head.rotation.x=0;
 if(k===0){walk(c,T,1.35);c.position.y+=at.y;c.position.x=at.x;c.position.z=at.z;return true}
 // a hop onto the mattress, and a slow breath once asleep
 const e=ease(k),br=Math.sin(T*1.7);side.copy(WAY.at(-1));c.position.lerpVectors(side,LIE,e);c.position.y+=Math.sin(e*Math.PI)*.5;c.rotation.set(-Math.PI/2*e,-Math.PI/2*(1-e),0);
 c.head.rotation.x=.72*e+(k===1?br*.025:0);c.legL.rotation.x=c.legR.rotation.x=0;c.armL.rotation.x=c.armR.rotation.x=0;c.armR.rotation.z=0;quilt.scale.y=1+br*.05;return true}
