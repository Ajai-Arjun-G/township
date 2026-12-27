/* Kitchen, long-term goals garden and the bank plaza. */
import * as THREE from './lib/three.module.js';
import {B,K,C,S,unit,group,tag,tex,panel,halo,lamp,makeEnv,bake,rnd,shade,mix} from './kit.js';
import {build,person,walk,cow,dog,sitCat,cat,duck} from './models.js';
import {buildQuarters,frontDoor,tickBed,bed} from './quarters.js';
import {island,signTex,fit,smoke,emit,tree,bush,flowers,plantPot,bench,FONT} from './props.js';

export const KW=14,KD=8.5,GW=12,GD=10,BW=10,BD=9;
export const kitchen=new THREE.Group(),garden=new THREE.Group(),bank=new THREE.Group();
export const envK=makeEnv(),envG=makeEnv(),envB=makeEnv();
export const life=[];                         // fn(T,dt) per platform, run every frame
const chair=(p,x,z,c,face=0)=>{const g=group(p,x,.07,z,face);B(g,-.25,.42,-.25,.5,.08,.5,c);B(g,-.22,.5,-.2,.44,.05,.4,mix(c,'#ffffff',.35));for(const a of [-.25,.17])B(g,a,.5,-.27,.08,.56,.07,'#8a5a3a');for(const y of [.66,.88])B(g,-.17,y,-.26,.34,.12,.05,c);for(const a of [-.23,.16])for(const b of [-.23,.16])B(g,a,0,b,.07,.42,.07,'#8a5a3a')};
export {chair};

/* ---------- tickets: five clips on the rail, each holding one task (or nothing) ---------- */
export const SLOTS=[[1.9,'#fde3c8'],[2.75,'#fff3c9'],[5.5,'#f9d3dc'],[6.3,'#e1def5'],[7.1,'#d6e9f5']].map(([x,c])=>({x,c,task:null}));
function cut(g,s,w){if(g.measureText(s).width<=w)return s;while(s&&g.measureText(s+'..').width>w)s=s.slice(0,-1);return s.trimEnd()+'..'}
function twoLines(g,s,w){const o=[''];for(const k of s.split(/\s+/)){const t=(o[o.length-1]+' '+k).trim();if(!o[o.length-1]||g.measureText(t).width<=w)o[o.length-1]=t;else o.push(k)}if(o.length>2)o.splice(1,9,o.slice(1).join(' '));return o.map(l=>cut(g,l,w))}
/* v: {t, steps:[bool], served, coins} */
export function drawTicket(slot){const v=slot.task;if(slot.mesh)slot.mesh.visible=!!v;if(!v)return;const c=slot.tex.image,g=c.getContext('2d'),W=c.width,H=c.height,ink='#4a2f3c',n0=v.steps.filter(Boolean).length;g.clearRect(0,0,W,H);g.fillStyle=v.served?'#d6efcf':slot.c;g.fillRect(0,0,W,H-12);for(let x=0;x<W;x+=24)g.fillRect(x,H-12,12,12);
 g.fillStyle=v.served?'#5fbf6c':'#e98a78';g.fillRect(0,0,W,40);g.fillStyle='#fff';g.font=`500 34px ${FONT}`;g.textBaseline='alphabetic';g.textAlign='left';g.fillText(v.served?'SERVED':'ORDER',16,31);g.textAlign='right';if(v.steps.length)g.fillText(n0+'/'+v.steps.length,W-16,31);
 g.fillStyle=ink;g.textAlign='left';g.font=`500 54px ${FONT}`;if(v.t.split(/\s+/).some(k=>g.measureText(k).width>W-30)||v.t.length>18)g.font=`500 42px ${FONT}`;twoLines(g,v.t,W-30).forEach((l,i)=>g.fillText(l,16,92+i*48));
 const n=Math.min(4,v.steps.length);for(let i=0;i<n;i++){const y=166+i*(n>3?24:30),d=v.steps[i];g.strokeStyle=ink;g.lineWidth=4;g.strokeRect(18,y,16,16);if(d){g.fillStyle='#3f9a4c';g.fillRect(21,y+3,10,10)}g.fillStyle=d?'rgba(74,47,60,.28)':'rgba(74,47,60,.6)';g.fillRect(46,y+5,[120,150,96,130][i%4],7)}
 slot.tex.needsUpdate=true;if(v.coins==null)return;g.fillStyle='#f2b632';g.fillRect(16,H-66,28,28);g.fillStyle='#ffe08a';g.fillRect(20,H-62,12,12);g.fillStyle=ink;g.font=`500 42px ${FONT}`;g.fillText('+'+v.coins,54,H-39);slot.tex.needsUpdate=true}
/* the open book on the table: yesterday on the left, today on the right */
const pages=[];
export function drawBook(...lists){if(!pages.length)return;lists.forEach((l,r)=>{const t=pages[r],c=t.image.getContext('2d'),W=256,H=340;c.fillStyle='#fffaf0';c.fillRect(0,0,W,H);c.fillStyle='#c9604c';c.textAlign='left';c.textBaseline='alphabetic';c.font=`500 48px ${FONT}`;c.fillText(r?'Today':'Yesterday',20,52);c.fillStyle='#e98a78';c.fillRect(20,64,W-40,5);const more=l.length>5?l.length-4:0;
 (more?l.slice(0,4):l).forEach((q,i)=>{const y=108+i*46;c.strokeStyle='#4a2f3c';c.lineWidth=4;c.strokeRect(20,y-20,20,20);if(q.done){c.fillStyle='#5fbf6c';c.fillRect(24,y-16,12,12)}c.fillStyle='#4a2f3c';c.font=`500 32px ${FONT}`;c.fillText(cut(c,q.t,W-66),52,y-1)});
 c.fillStyle='rgba(74,47,60,.55)';c.font=`500 30px ${FONT}`;if(more)c.fillText(`and ${more} more`,52,108+4*46);if(!l.length)c.fillText(r?'Nothing yet':'A blank page',20,108);t.needsUpdate=true})}

/* =====================================================================  KITCHEN  */
export const chef={g:null,cheer:0};
/* the chef of a friend's town wears a blue coat under the same apron */
const COAT=[[255,246,238],[74,120,181]].map(c=>{const k=new THREE.Color().setRGB(...c.map(v=>v/255),THREE.SRGBColorSpace);return [k.r,k.g,k.b].map(v=>Math.round(v*255))});
export function dressChef(away){const from=COAT[+!away],to=COAT[+away];chef.g.traverse(o=>{const a=o.geometry?.attributes.aC;if(!a)return;const c=a.array;for(let i=0;i<c.length;i+=4)if(from.every((v,k)=>c[i+k]===v))for(let k=0;k<3;k++)c[i+k]=to[k];a.needsUpdate=true})}const flames=[];let handH,handM,kcat;
function cabinet(g,x,w,y,h,z,c,n){B(g,x,y,.3,w,h,z-.3,shade(c,.9),{ch:0});for(let i=0;i<n;i++){const cw=w/n;B(g,x+i*cw+.03,y+.05,z,cw-.06,h-.1,.05,c);B(g,x+i*cw+.12,y+.15,z+.045,cw-.24,h-.3,.02,shade(c,.93),{ch:0});K(g,x+i*cw+(i%2?.12:cw-.12),y+h*.55,z+.08,.05,.16,.05,'#e6c06a',{k:'metal'})}}
export function buildKitchen(){const g=kitchen,W1='#b4cfa9',CAB='#4f7f8c';
 island(g,KW,KD,{side:'#b89268',deep:3.9});
 for(let x=0;x<8;x++)for(let z=0;z<KD;z++)B(g,x,0,z,1,.07,Math.min(1,KD-z),(x+z)%2?'#f6ead6':'#e3cfae',{k:'marble',ch:.012,cs:false});
 B(g,8,0,0,6,.07,KD,'#d79a5c',{k:'plankz',ch:0});
 B(g,0,0,0,.3,3.7,KD,W1,{k:'plaster',ch:0});B(g,.3,0,0,7.7,3.7,.3,W1,{k:'plaster',ch:0});B(g,8,0,0,6,3.7,.3,'#f4dcb8',{k:'plaster',ch:0});
 for(const [x,z,w,d] of [[-.06,-.06,.42,KD+.12],[.3,-.06,13.76,.42]])B(g,x,3.7,z,w,.17,d,'#e98a58',{k:w>d?'plankx':'plankz'});
 // wainscot and skirting
 B(g,.3,.07,.3,.05,1.0,KD-.3,'#f7eedd',{k:'board',ch:0});B(g,.3,1.07,.3,.09,.07,KD-.3,'#fff8ec');B(g,8.3,.07,.3,5.7,.95,.05,'#fff3df',{k:'board',ch:0});B(g,8.3,1.02,.3,5.7,.07,.09,'#fff8ec');
 B(g,1.4,1.1,.3,6.6,.92,.03,'#eef3ec',{k:'tile',ch:0});
 // partition
 B(g,8,0,.3,.3,3.7,2.9,W1,{k:'plaster',ch:0});B(g,8,0,3.2,.3,1.1,3.6,W1,{k:'plaster',ch:0});B(g,7.94,3.7,.2,.42,.17,3.1,'#e98a58',{k:'plankz'});B(g,7.94,1.1,3.2,.42,.1,3.7,'#c98a55',{k:'plankz'});
 // fridge
 B(g,.45,.07,.4,.95,2.15,.85,'#f3a59a');B(g,.45,1.5,1.25,.95,.02,.012,'#b8655c',{ch:0});for(const [y,h] of [[1.62,.34],[.9,.5]])B(g,1.24,y,1.25,.06,h,.07,'#e9eef0',{k:'metal'});for(const [x,y,c] of [[.6,1.9,'#ffd34d'],[.8,1.75,'#5fb0d8'],[.62,1.25,'#fff6ee'],[.85,1.1,'#7cc552']])B(g,x,y,1.25,.12,.14,.02,c,{ch:0});plantPot(g,.78,.75,.5,2.22,'#fff6ee');K(g,1.2,2.22,.7,.3,.2,.4,'#c98a55',{k:'straw'});
 // counters
 cabinet(g,1.5,2.0,.07,.95,1.4,CAB,3);cabinet(g,5.0,2.9,.07,.95,1.4,CAB,4);B(g,1.42,1.02,.3,2.1,.1,1.22,'#f8ead2',{k:'marble'});B(g,4.98,1.02,.3,3.0,.1,1.22,'#f8ead2',{k:'marble'});
 // range cooker
 B(g,3.5,.07,.34,1.5,1.0,1.1,'#d8604f');B(g,3.62,.22,1.43,1.26,.5,.04,'#3a2a30');B(g,3.72,.3,1.46,1.06,.34,.03,'#ff9c45',{e:.55,ch:0});B(g,3.62,.76,1.47,1.26,.05,.06,'#e9eef0',{k:'metal'});for(let i=0;i<5;i++)K(g,3.7+i*.275,.88,1.46,.1,.1,.06,'#f2c14e',{k:'metal'});B(g,3.46,1.07,.32,1.58,.062,1.16,'#3b3f47');for(const [a,b] of [[3.9,.65],[4.6,.65],[3.9,1.15],[4.6,1.15]]){K(g,a,1.12,b,.44,.03,.44,'#23262c');K(g,a,1.15,b,.44,.02,.06,'#565b65',{ch:0});K(g,a,1.15,b,.06,.02,.44,'#565b65',{ch:0})}
 lamp(envK,4.25,.6,1.9,1.7,'#ff8a3c',.9);
 {const f=unit(g,3.9,1.15,.68);for(const [x,z] of [[-.16,.16],[.16,.16],[0,.2],[.2,0],[-.2,0]])K(f,x,0,z,.07,.1,.07,'#5fb8ff',{e:1,ch:0});flames.push(f)}
 K(g,3.9,1.19,.68,.58,.36,.58,'#e23b3b');K(g,3.9,1.55,.68,.62,.05,.62,'#c02f2f');K(g,3.9,1.6,.68,.16,.07,.16,'#2b2b30');for(const s of [-1,1])K(g,3.9+s*.34,1.42,.68,.12,.06,.18,'#2b2b30');
 K(g,4.6,1.17,1.12,.52,.09,.52,'#2f333a');K(g,4.6,1.2,1.6,.07,.05,.44,'#8a5a3a');K(g,4.6,1.25,1.12,.34,.03,.3,'#fffaf0');K(g,4.62,1.28,1.12,.13,.05,.13,'#ffc93c');
 // copper hood
 for(let i=0;i<4;i++)B(g,3.42+i*.1,2.2+i*.13,.3,1.66-i*.2,.14,1.05-i*.14,'#c9794f',{k:'metal'});B(g,3.92,2.72,.3,.66,.98,.5,'#c9794f',{k:'metal'});B(g,3.4,2.17,.3,1.7,.06,1.09,'#f0b27a',{k:'metal'});K(g,4.25,2.14,.8,.7,.03,.3,'#ffe9b0',{e:1.7,ch:0});lamp(envK,4.25,1.95,.95,2.2,'#ffc878',1);
 const steam=group(g);smoke(steam,3.95,1.75,.72,7,.2,.8);
 // sink under the window ledge
 B(g,5.55,1.09,.5,1.05,.05,.72,'#cfd6dc',{k:'metal'});B(g,5.64,1.12,.6,.87,.03,.52,'#7ec2dc',{k:'water',ch:0});K(g,6.08,1.12,.44,.08,.42,.08,'#e0a35c',{k:'metal'});B(g,6.04,1.5,.44,.08,.07,.34,'#e0a35c',{k:'metal'});
 K(g,7.2,1.12,.8,.62,.05,.5,'#c98a55',{k:'straw'});for(const [x,z,c] of [[7.05,.7,'#e23b3b'],[7.3,.72,'#f2a13b'],[7.15,.92,'#e23b3b'],[7.36,.94,'#8fbf4f'],[7.2,.8,'#f2c14e']])K(g,x,1.17+(c==='#f2c14e'?.14:0),z,.18,.17,.18,c,{k:'food'});
 // ticket printer
 tag('new',()=>{B(g,1.75,1.12,.45,.72,.46,.58,'#e98a9a');B(g,1.83,1.52,.5,.56,.08,.4,'#f7b2bd');B(g,1.9,1.3,1.03,.42,.05,.02,'#3a2a30',{ch:0});K(g,2.35,1.44,1.04,.07,.07,.03,'#7be08f',{e:1});B(g,1.95,1.1,1.05,.32,.2,.02,'#fffaf0',{rx:.35,nv:true})});
 // upper shelf with plates over the sink side is taken by the rail; rails and tickets
 for(const [a,b] of [[1.4,3.25],[5.05,7.75]]){B(g,a,2.95,.46,b-a,.07,.07,'#e0a35c',{k:'metal'});for(const x of [a+.03,b-.1])B(g,x,2.94,.3,.07,.09,.2,'#a9713a')}
 SLOTS.forEach((t,i)=>{t.tex=tex(256,330,()=>{});tag('task'+i,()=>{B(g,t.x-.09,2.84,.44,.18,.14,.1,'#e9eef0',{k:'metal'});t.mesh=panel(g,t.tex,.72,.93,t.x,2.4,.47);t.mesh.visible=false})});
 // island bench with prep food and two pendants on a wall arm
 cabinet(g,2.6,2.8,.07,.88,0,'#e0ad62',1);B(g,2.6,.07,4.0,2.8,.88,1.45,'#e3b065',{k:'board',ch:0});B(g,2.6,.2,5.45,2.8,.06,.05,'#c98a55');B(g,2.46,.95,3.88,3.08,.12,1.72,'#fff1da',{k:'marble'});
 K(g,3.3,1.07,4.7,1.0,.06,.66,'#b9783f',{k:'plankx'});for(let i=0;i<5;i++)K(g,3.0+i*.12,1.13,4.62,.09,.2-i*.012,.2,'#f28a3b');K(g,3.62,1.13,4.86,.2,.12,.2,'#7cc552');B(g,3.1,1.13,4.88,.42,.03,.07,'#dfe6ea',{k:'metal'});B(g,3.5,1.13,4.88,.2,.05,.07,'#3a2a30');
 build('cabbage',g,4.25,1.07,4.35,.42);for(const [x,z] of [[4.6,4.8],[4.8,4.65],[4.75,4.92]])K(g,x,1.07,z,.2,.18,.2,'#e23b3b',{k:'food'});K(g,5.1,1.07,4.3,.32,.3,.32,'#6fa8c8',{tp:1.15});for(let i=0;i<4;i++)K(g,5.04+(i%2)*.12,1.3,4.24+((i/2)|0)*.12,.05,.34+i*.04,.05,['#c98a55','#8a5a3a','#e9eef0','#c98a55'][i]);
 for(const x of [3.1,4.0,4.9]){K(g,x,.07,6.0,.4,.05,.4,'#8a5a3a');K(g,x,.12,6.0,.1,.5,.1,'#8a5a3a');K(g,x,.62,6.0,.44,.1,.44,'#e98a78')}
 // shelves on the left wall
 for(const y of [1.95,2.6]){B(g,.3,y,2.7,.5,.08,2.6,'#c98a55',{k:'plankz'});for(const z of [2.9,5.0])B(g,.3,y-.2,z,.36,.2,.07,'#8a5a3a')}
 for(const [z,c] of [[2.95,'#e98a78'],[3.42,'#f2c14e'],[3.89,'#a8d17c'],[4.36,'#e98ab0'],[4.83,'#c98a55']]){K(g,.56,2.03,z,.32,.3,.32,c);K(g,.56,2.03,z,.36,.36,.36,'#dff1f7',{a:.35,r:.1});K(g,.56,2.39,z,.38,.07,.38,'#8a5a3a')}
 for(let i=0;i<5;i++)B(g,.42,2.68,2.85+i*.13,.3,.42,.07,i%2?'#fff6ee':'#a9d3e2');for(const z of [3.8,4.1,4.4])K(g,.55,2.68,z,.2,.2,.2,'#fff6ee',{tp:1.15});K(g,.55,2.68,4.9,.3,.32,.3,'#4f84a1');K(g,.55,3.0,4.9,.12,.08,.12,'#f2c14e');
 // pots on the hanging rail
 B(g,.44,2.8,5.75,.06,.06,2.35,'#e0a35c',{k:'metal'});for(const z of [5.8,8.0])B(g,.3,2.8,z,.18,.08,.07,'#a9713a');
 for(const [z,k] of [[6.0,0],[6.45,1],[6.95,2],[7.5,3],[7.9,0]]){B(g,.45,2.3,z-.025,.04,.5,.05,k===0?'#8a5a3a':'#9aa1a8');if(k===0)B(g,.42,2.05,z-.1,.1,.28,.2,'#c98a55');else if(k===1){for(const q of [-.1,0,.1])B(g,.45,2.0,z+q-.012,.035,.3,.025,'#cfd6dc',{k:'metal'});B(g,.45,1.98,z-.12,.035,.03,.24,'#cfd6dc')}else if(k===2){K(g,.47,1.94,z,.08,.42,.42,'#2f333a')}else K(g,.47,1.98,z,.1,.36,.36,'#c9794f',{k:'metal'})}
 // pendants
 for(const [x,z] of [[2.85,4.25],[5.25,5.35]]){K(g,x,1.07,z,.24,.05,.24,'#3b4048');K(g,x,1.12,z,.17,.24,.17,'#ffe3a0',{e:1.95});K(g,x,1.36,z,.25,.05,.25,'#3b4048');K(g,x,1.41,z,.1,.07,.1,'#3b4048');halo(g,x,1.24,z,1.5);lamp(envK,x,1.6,z,3.2,'#ffbe6a',.9)}
 for(const z of [2.2,5.45]){K(g,.36,2.95,z,.1,.24,.16,'#d9a93a',{k:'metal'});B(g,.38,3.05,z-.03,.34,.06,.06,'#d9a93a',{k:'metal'});K(g,.72,2.84,z,.36,.2,.36,'#e98a58',{tp:.55});K(g,.72,2.79,z,.18,.06,.18,'#ffe9ae',{e:1.95});halo(g,.74,2.78,z,1.5);lamp(envK,.95,2.5,z,3.6,'#ffbe6a',.95)}
 B(g,2.3,.07,2.55,3.3,.02,.95,'#e98a78',{k:'cloth',ch:0,cs:false});B(g,2.42,.09,2.65,3.06,.01,.75,'#fbe6cf',{k:'cloth',ch:0,cs:false});
 B(g,5.95,.07,7.2,1.2,.6,.75,'#7fae8a',{k:'board'});B(g,5.88,.67,7.13,1.34,.08,.89,'#c98a55',{k:'plankx'});K(g,6.25,.75,7.5,.36,.34,.36,'#fff6ee');for(const [x,z,c] of [[6.7,7.4,'#e3a04a'],[6.85,7.65,'#d08a3e'],[6.95,7.38,'#e3a04a']])K(g,x,.75,z,.2,.16,.2,c);B(g,1.9,.07,7.2,1.7,.02,1.0,'#8fb7b0',{k:'cloth',ch:0,cs:false});K(g,2.75,.09,7.7,.9,.16,.6,'#d9705f',{k:'cloth'});K(g,2.75,.2,7.7,.66,.08,.4,'#f6d3b5')
 // ---- dining room
 B(g,9.85,1.35,.3,2.3,1.75,.09,'#fff8ee');for(const x of [9.97,11.05]){B(g,x,1.47,.36,.98,1.5,.04,'#a9d9ea',{k:'glass',ch:0,e:.12})}B(g,9.97,2.18,.4,2.06,.06,.03,'#fff8ee',{ch:0});B(g,9.75,1.27,.3,2.5,.09,.28,'#fff8ee');
 for(const s of [0,1]){for(let i=0;i<3;i++)B(g,s?11.95+i*.14:9.62+i*.14,1.2,.42,.13,2.0,.09+((i+s)%2)*.05,i%2?'#e98a78':'#f09c8a',{k:'cloth',ch:0})}B(g,9.5,3.18,.4,3.0,.07,.07,'#8a5a3a');plantPot(g,10.5,.5,.32,1.36);plantPot(g,11.6,.5,.28,1.36,'#4f84a1');
 B(g,12.58,.07,.3,1.14,2.4,.1,'#fff3df');frontDoor(g);B(g,12.6,.07,.55,1.1,.03,.55,'#8a6446',{k:'straw',ch:0});
 tag('jar',()=>{B(g,8.38,2.0,.3,1.24,.09,.62,'#c98a55',{k:'plankx'});for(const x of [8.5,9.4])B(g,x,1.8,.3,.08,.2,.4,'#8a5a3a');build('jar',g,9.0,2.09,.62,.72)});
 // clock and pictures on the partition, facing the table
 K(g,8.33,2.3,1.35,.07,.84,.84,'#8a5a3a');K(g,8.37,2.36,1.35,.04,.72,.72,'#fffaf0');for(const [y,z] of [[2.99,0],[2.41,0],[2.7,.29],[2.7,-.29]])K(g,8.4,y-.01,1.35+z,.012,.06,.06,'#4a2f3c',{ch:0});
 handH=unit(g,8.405,2.72,1.35);K(handH,0,0,0,.02,.2,.05,'#4a2f3c');handM=unit(g,8.42,2.72,1.35);K(handM,0,0,0,.02,.29,.035,'#e8604f');
 for(const [z,y,c,c2] of [[2.45,2.35,'#7cc0d6','#f2c14e'],[2.45,1.55,'#f4a8b8','#7cb26a']]){K(g,8.33,y,z,.06,.6,.72,'#8a5a3a');K(g,8.36,y+.07,z,.03,.46,.58,c);K(g,8.375,y+.07,z,.02,.2,.58,c2);K(g,8.385,y+.3,z+.12,.02,.13,.13,'#fff6ee')}
 // sideboard with a radio
 B(g,8.38,.07,1.75,.62,.8,1.3,'#b9783f',{k:'board'});for(const z of [2.08,2.72])K(g,9.02,.42,z,.05,.1,.05,'#f2c14e');B(g,8.5,.87,1.95,.34,.34,.6,'#4f84a1');B(g,8.84,.95,2.0,.02,.2,.24,'#fff3d6',{ch:0});K(g,8.85,1.05,2.42,.03,.1,.1,'#f2c14e');
 // rug, table, cloth, book
 B(g,9.15,.07,2.35,4.15,.025,3.15,'#d9705f',{k:'cloth',ch:0,cs:false});B(g,9.3,.095,2.5,3.85,.012,2.85,'#f6d3b5',{k:'cloth',ch:0,cs:false});B(g,9.5,.107,2.7,3.45,.01,2.45,'#e98a78',{k:'cloth',ch:0,cs:false});
 for(const [x,z] of [[10.15,3.15],[12.25,3.15],[10.15,4.65],[12.25,4.65]])K(g,x,.07,z,.14,.72,.14,'#8a5a3a');B(g,9.95,.78,2.95,2.5,.1,1.9,'#c98a55',{k:'plankx'});
 const q=.2;for(let i=0;i<11;i++)for(let j=0;j<8;j++)B(g,10.1+i*q,.88,3.1+j*q,q,.015,q,(i+j)%2?'#fffaf2':'#f0a395',{ch:0,cs:false});for(let i=0;i<11;i++)B(g,10.1+i*q,.68,4.7,q,.21,.02,i%2?'#fffaf2':'#f0a395',{ch:0});
 tag('book',()=>{B(g,10.42,.9,3.36,1.56,.07,1.08,'#8a3f38');for(const s of [0,1])B(g,s?11.22:10.48,.97,3.42,.7,.07,.96,'#fffaf0');B(g,11.16,.96,3.4,.08,.05,1.0,'#6d2f2a');B(g,11.85,.94,4.3,.1,.03,.3,'#e8604f');
  [[0,10.83],[1,11.57]].forEach(([r,x])=>{pages[r]=tex(256,340,()=>{});const m=panel(g,pages[r],.68,.92,x,1.046,3.9);m.rotation.set(-Math.PI/2,0,0)})});
 K(g,10.3,.89,4.45,.2,.2,.2,'#4f84a1');smoke(g,10.3,1.12,4.45,3,.09,.35);K(g,12.15,.89,3.35,.24,.05,.24,'#fff6ee');K(g,12.15,.94,3.35,.16,.1,.14,'#d9954a');
 chair(g,9.4,3.9,'#7fae8a',Math.PI/2);chair(g,13.0,3.9,'#7fae8a',-Math.PI/2);chair(g,10.8,2.5,'#7fae8a',0);chair(g,11.6,5.5,'#7fae8a',Math.PI);
 // floor lamp, plants, bookcase, cat
 K(g,13.45,.07,6.1,.36,.06,.36,'#3b4048');K(g,13.45,.13,6.1,.06,1.62,.06,'#3b4048');K(g,13.45,1.7,6.1,.56,.42,.56,'#ffe3a8',{tp:.65,e:1.75});halo(g,13.45,1.85,6.1,2.3);lamp(envK,13.45,1.5,6.0,4.2,'#ffb95e',1.15);
 plantPot(g,13.3,7.6,1.1,.07);plantPot(g,.85,8.0,.95,.07,'#4f84a1');
 B(g,8.38,.07,4.3,.45,.95,2.1,'#b9783f',{k:'board'});for(const y of [.17,.6])B(g,8.8,y,4.4,.04,.34,1.9,'#6d4327',{ch:0});for(let i=0;i<14;i++)for(const y of [.17,.6])B(g,8.74,y,4.44+i*.13,.12,.24+((i*5+y*10)%4)*.025,.1,['#e8604f','#f2c14e','#4f84a1','#fff3e2','#7fae8a'][(i*3+(y>.5?1:0))%5],{ch:0});
 kcat=cat(g,12.3,.1,6.9,-2.4);
 K(g,1.0,.07,6.6,.8,.5,.8,'#c98a55',{k:'straw'});for(const [x,z,c] of [[.85,6.45,'#f28a3b'],[1.1,6.5,'#7cc552'],[.9,6.75,'#e23b3b'],[1.15,6.75,'#e3c15a']])K(g,x,.5,z,.26,.24,.26,c,{k:'food'});
 B(g,.45,.07,2.4,.7,.95,1.1,'#fff6ee');B(g,1.12,.2,2.55,.04,.6,.8,'#a9d3e2',{k:'glass',ch:0});B(g,.4,1.02,2.35,.8,.07,1.2,'#c98a55',{k:'plankz'});K(g,.8,1.09,2.95,.5,.36,.44,'#d9c3a0');K(g,.8,1.45,2.95,.42,.14,.36,'#e3a04a',{k:'plain'});
 lamp(envK,11.2,2.6,3.9,3.4,'#ffbe6a',.75);
 chef.g=person(g,4.2,2.15,Math.PI,{hat:'chef',apron:'#fff7ee',top:'#fff6ee',scarf:'#e23b3b',y:.07,s:1.28,sleeps:true});
 buildQuarters(g,envK,chef.g);
 bake(g,envK,{cell:.17});
 let sx=4.2,face=Math.PI;life.push((T,dt)=>{const c=chef.g,cy=T%17;let tx,tf;if(cy<8){tx=4.15;tf=Math.PI}else if(cy<9.4){tx=2.15;tf=-Math.PI/2}else if(cy<11.5){tx=2.15;tf=Math.PI}else if(cy<13.4){tx=5.95;tf=Math.PI/2}else if(cy<15.7){tx=5.95;tf=Math.PI}else{tx=4.15;tf=-Math.PI/2}
  if(chef.pin!=null){tx=chef.pin;tf=0}/* off to bed: a cheer first, then around the counter and out */if(bed.on&&!bed.out()&&!(chef.cheer>0)){tx=6.4;tf=0}const away=!(chef.cheer>0&&!bed.out())&&tickBed(chef.g,sx,T,dt);steam.visible=!away;for(const f of flames)f.visible=!away;if(away){sx=6.4;face=Math.PI;chef.cheer=0}else{
  const d=tx-sx,mv=Math.abs(d)>.03;if(mv)sx+=Math.sign(d)*Math.min(Math.abs(d),dt*1.5);if(mv)tf=d>0?Math.PI/2:-Math.PI/2;let a=tf-face;a=Math.atan2(Math.sin(a),Math.cos(a));face+=a*Math.min(1,dt*9);c.position.set(sx,.07,2.15);c.rotation.y=face;
  if(chef.cheer>0){chef.cheer-=dt;c.position.y=.07+Math.abs(Math.sin(T*9))*.32;c.rotation.y=Math.sin(T*3)*.3;c.armL.rotation.x=c.armR.rotation.x=-2.9;c.legL.rotation.x=c.legR.rotation.x=0}
  else if(mv){walk(c,T,1.2);c.position.y+=.07}else{c.legL.rotation.x=c.legR.rotation.x=0;c.armR.rotation.x=-1.35+Math.sin(T*6)*.22;c.armR.rotation.z=Math.cos(T*6)*.25;c.armL.rotation.x=-.9;c.head.rotation.x=.12}}
  flames.forEach(f=>f.scale.y=.8+.5*Math.abs(Math.sin(T*13)));kcat.tail.rotation.y=Math.sin(T*1.7)*.5;kcat.scale.y=1+Math.sin(T*1.9)*.03;
  const n=new Date(),m=n.getMinutes(),h=n.getHours()%12+m/60;handM.rotation.x=m/60*Math.PI*2*-1*-1;handH.rotation.x=h/12*Math.PI*2})}

/* =====================================================================  LONG-TERM GOALS  */
export const signUp={},grapes=[],wheels=[],lids=[];
function goalSign(p,x,z,icon,title,col){for(const a of [-.7,.7])B(p,x+a-.04,.1,z-.06,.08,1.1,.07,'#8a5a3a');const dr=(g,W,H,sub,k)=>{g.fillStyle='#fff3e2';g.fillRect(0,0,W,H);g.fillStyle='#4a2f3c';g.textAlign='left';g.textBaseline='middle';g.font=`500 76px ${FONT}`;g.fillText(title,24,46);g.font=`500 42px ${FONT}`;g.fillText(cut(g,sub,W-48),24,104);const n=10;for(let i=0;i<n;i++){g.fillStyle=i<Math.round(k*n)?col:'rgba(74,47,60,.18)';g.fillRect(24+i*47,142,40,34)}};
 const t=tex(512,196,()=>{});B(p,x-.95,.82,z-.03,1.9,.8,.07,'#8a5a3a');B(p,x-1.02,1.6,z-.08,2.04,.07,.2,'#c98a55');panel(p,t,1.78,.68,x,1.22,z+.045);
 return (sub,k)=>{const c=t.image,g=c.getContext('2d');dr(g,c.width,c.height,sub,k);t.needsUpdate=true}}
/* the dog trots between a few spots on the paths and sits down at each one */
const SPOTS=[[10.4,9.45,.7,6],[9.2,9.7],[7.2,9.65],[7.35,5.12,.7,3],[4.7,5.12,.6,4],[7.35,5.12],[7.2,9.65],[9.2,9.7],[11.2,9.4,.5,5],[9.7,9.5,.9,3]];let di=0,dw=4,dSit=1;
function farmDog(d,dt,T){const [tx,tz,face=0,rest=0]=SPOTS[di],dx=tx-d.position.x,dz=tz-d.position.z,r=Math.hypot(dx,dz),go=r>.05,want=go?Math.atan2(dx,dz):rest?face:d.rotation.y;
 if(go){const v=Math.min(r,1.25*dt);d.position.x+=dx/r*v;d.position.z+=dz/r*v;if(r<=1.25*dt+.05)dw=rest}else if((dw-=dt)<=0)di=(di+1)%SPOTS.length;
 let a=want-d.rotation.y;a-=Math.round(a/6.2832)*6.2832;d.rotation.y+=a*Math.min(1,dt*8);
 dSit+=((!go&&dw>0?1:0)-dSit)*Math.min(1,dt*7);const s=go?Math.sin(T*13):0;d.body.rotation.x=-dSit*.5;d.body.position.y=.2-dSit*.12;d.head.rotation.x=dSit*.45;d.head.rotation.z=dSit*Math.sin(T*.9)*.18;
 d.front.forEach((l,i)=>l.rotation.x=dSit*.5+s*(i?-.6:.6));d.back.forEach((l,i)=>l.rotation.x=-dSit*1.35+s*(i?.6:-.6));d.position.y=.14+Math.abs(s)*.035;d.tail.rotation.z=Math.sin(T*(go?9:12))*.5}
export function buildGarden(){const g=garden,Y=.12;
 island(g,GW,GD,{side:'#9a7a5c',deep:4.4,lip:'#9fca7c'});B(g,0,0,0,GW,.12,GD,'#a5cc80',{k:'grass',ch:0});
 for(const [x,z,w,d] of [[.4,4.75,7.5,.62],[7.15,4.75,.75,5.0]])B(g,x,Y,z,w,.02,d,'#e6d5b0',{k:'pave',ch:0,nv:true});
 // vineyard
 tag('wine',()=>{for(let r=0;r<4;r++){const z=.75+r*1.0;B(g,.35,Y,z-.33,7.3,.06,.66,'#a87f57',{k:'soil',ch:0});for(let i=0;i<6;i++)K(g,.7+i*1.32,Y,z,.1,1.62,.1,'#8a5e43');for(const y of [1.15,1.62])B(g,.7,y,z-.015,6.6,.03,.03,'#9aa1a8',{ch:0,nv:true});
   for(let i=0;i<10;i++){const x=.98+i*.66,k=(i*7+r*3)%5;K(g,x,.18,z,.07,.9,.07,'#74503a');K(g,x,1.02,z,.62,.46,.42,['#5f9c52','#6cab5c','#7bbb69','#66a557','#74b362'][k],{k:'leaf'});K(g,x+.08,1.44,z+.02,.42,.26,.34,['#7bbb69','#8bc977'][k%2],{k:'leaf'});K(g,x-.18,1.3,z+.12,.24,.2,.24,'#93cf80',{k:'leaf'});
    if((i+r)%3!==2){const u=unit(g,x+.05,.72,z+.26),v=unit(g,x+.05,.72,z+.26);for(const [q,c] of [[u,['#7a3a8c','#93509f']],[v,['#a9cc62','#bddb7a']]])for(const [a,b,e] of [[0,-.18,0],[-.07,-.07,0],[.07,-.07,.02],[0,-.06,.08],[-.1,.05,0],[.1,.05,0],[0,.06,.07]])K(q,a,b,e,.13,.12,.13,c[(a>0)|0],{r:.4,ch:.015});grapes.push({u,v,thr:((i+r*3)%10)/10})}}}
  for(let i=0;i<21;i++){const x=.75+i*.33;K(g,x,1.78-Math.abs((i%4)-2)*.05,3.99,.08,.09,.08,['#ffe9ae','#ffc9a0','#ffe9ae'][i%3],{e:1.95,nv:true,ch:0});if(i%4===2){halo(g,x,1.72,4.02,1,'#ffca6b',.8);lamp(envG,x,1.7,4.3,2.2,'#ffb95e',.4)}}
  signUp.wine=goalSign(g,3.9,4.62,'grapes','Wine','#8a3a8a');B(g,6.2,Y,4.25,.7,.34,.46,'#c98a55',{k:'plankx'});for(let i=0;i<6;i++)K(g,6.36+(i%3)*.19,.42,4.38+((i/3)|0)*.2,.17,.15,.17,'#7a3a8c')});
 // cheese cave: rough stone hill, slate cap, cellar you can look into
 tag('cheese',()=>{const st='#b3a999';B(g,8.2,Y,.45,3.3,2.35,1.5,st,{k:'stone',ch:0});B(g,8.2,Y,1.95,.9,2.35,1.15,st,{k:'stone',ch:0});B(g,10.6,Y,1.95,.9,2.35,1.15,st,{k:'stone',ch:0});B(g,9.1,1.85,1.95,1.5,.62,1.15,st,{k:'stone',ch:0});B(g,9.1,Y,1.93,1.5,.03,1.2,'#8b7d6e',{k:'stone',ch:0});B(g,9.1,.15,1.94,1.5,1.7,.02,'#6d5a4b',{k:'stone',ch:0});
  for(let j=0;j<5;j++)B(g,7.98+j*.2,2.47+j*.2,.28+j*.1,3.74-j*.4,.21,3.0-j*.32,'#77747f',{k:'slate',ch:0});B(g,9.35,3.47,.9,1.0,.12,1.3,'#5f5c68');
  for(const x of [8.95,10.55])B(g,x,Y,3.05,.2,1.75,.16,'#d8cdb9',{k:'stone'});for(const [x,y,w] of [[9.05,1.8,.4],[10.25,1.8,.4],[9.3,1.98,1.1]])B(g,x,y,3.05,w,.2,.18,'#d8cdb9');
  for(const y of [.55,1.12]){B(g,9.12,y,2.0,1.46,.06,.55,'#8a5a3a',{k:'plankx',ch:0})}
  const spots=[];for(const y of [.18,.61,1.18])for(let i=0;i<3;i++)spots.push([9.36+i*.49,y,2.28]);spots.push([8.4,Y,4.35],[8.4,.4,4.35]);spots.forEach(([x,y,z],i)=>{const s=i>8?1.45:1,u=unit(g,x,y,z);K(u,0,0,0,.4*s,.26,.28*s,'#ffcb45');K(u,0,0,0,.28*s,.26,.4*s,'#ffcb45');K(u,0,.255,0,.24*s,.012,.24*s,'#ffe08a',{ch:0});K(u,.0,.07,.2*s,.12,.1,.012,'#e8604f',{ch:0});wheels.push(u)});
  B(g,8.72,Y,3.12,.06,1.62,.62,'#8a5a3a',{k:'board'});lamp(envG,9.85,1.6,2.55,2.6,'#ffb95e',1.3);K(g,9.85,1.66,2.5,.12,.16,.12,'#ffe9ae',{e:1.95});for(const x of [8.78,10.98]){K(g,x,1.5,3.2,.15,.24,.15,'#ffe9ae',{e:1.95});K(g,x,1.74,3.2,.21,.05,.21,'#3b4048');halo(g,x,1.62,3.25,1.4);lamp(envG,x,1.5,3.5,2.8,'#ffb95e',.9)}
  panel(g,signTex('CHEESE CAVE','#5a3442','#fff1c4',{w:512,h:96}),1.75,.33,9.85,2.27,3.125);
  for(const [x,z] of [[11.62,1.0],[11.62,1.75],[11.62,2.5],[8.42,3.6]]){for(let i=0;i<4;i++){const w=[.5,.6,.6,.5][i];K(g,x,Y+i*.19,z,w,.2,w,'#b9783f',{k:'board'})}for(const y of [.18,.62])K(g,x,Y+y,z,.63,.06,.63,'#4a4048')}
  signUp.cheese=goalSign(g,10.95,4.5,'cheese','Cheese','#e0a83a')});
 // cow pen
 let G1,G2;tag('cow',()=>{const X0=8.15,X1=11.7,Z0=5.65,Z1=8.75,p='#a8754a';for(let x=X0;x<=X1+.01;x+=(X1-X0)/4)for(const z of [Z0,Z1])K(g,x,Y,z,.13,.82,.13,'#8a5e43');for(let z=Z0;z<=Z1;z+=(Z1-Z0)/3)for(const x of [X0,X1])K(g,x,Y,z,.13,.82,.13,'#8a5e43');for(const y of [.4,.7]){for(const z of [Z0,Z1])B(g,X0,y,z-.03,X1-X0,.1,.06,p,{k:'plankx'});for(const x of [X0,X1])B(g,x-.03,y,Z0,.06,.1,Z1-Z0,p,{k:'plankz'})}
  B(g,X0+.1,Y,Z0+.1,X1-X0-.2,.02,Z1-Z0-.2,'#c4b07c',{k:'soil',ch:0,nv:true});for(const [x,y,z] of [[11.1,Y,6.15],[10.55,Y,6.05],[10.85,.5,6.12]])B(g,x-.28,y,z-.2,.56,.38,.4,'#e6c45e',{k:'straw'});B(g,8.4,Y,8.1,.9,.26,.4,'#8a5e43');B(g,8.46,.32,8.16,.78,.03,.28,'#6fc0dc',{k:'water',ch:0});
  for(const [x,z] of [[11.35,8.35],[11.0,8.45]]){K(g,x,Y,z,.24,.36,.24,'#cfd6dc',{k:'metal'});K(g,x,.48,z,.15,.12,.15,'#cfd6dc',{k:'metal'});K(g,x,.6,z,.2,.04,.2,'#9aa1a8',{k:'metal'})}
  for(let i=0;i<9;i++)K(g,8.5+rnd()*2.9,Y+.02,6.0+rnd()*2.4,.05,.1+rnd()*.08,.05,'#8bc977',{ch:0,nv:true});
  G1=cow(g,9.6,Y+.02,7.1,.9,1.05);G2=cow(g,10.6,Y+.02,7.8,-1.8,.62,'#fff3e2','#b5713f');signUp.cow=goalSign(g,8.1,9.3,'cow','Cow milk','#5f94b4')});
 // kimchi
 tag('kimchi',()=>{B(g,.35,Y,5.75,6.4,.05,3.85,'#d3c6ae',{k:'stone',ch:0,nv:true});B(g,.45,.17,5.85,4.35,.12,3.0,'#a8754a',{k:'plankx'});[[1.0,6.4,1.05],[2.2,6.35,1.2],[3.45,6.45,1.0],[1.45,7.75,1.1],[2.75,7.8,1.25],[4.05,7.75,.95]].forEach(([x,z,s],i)=>{build('onggi',g,x,.29,z,s*.98);if(i===4){const l=unit(g,x,.29+.92*s*.98,z);K(l,0,.0,0,.74*s,.1*s,.74*s,'#5f3520');lids.push(l)}});
  for(const [x,z] of [[5.3,6.2],[6.1,6.2],[5.3,6.95],[6.1,6.95],[5.3,7.7],[6.1,7.7]]){B(g,x-.36,.17,z-.32,.72,.06,.64,'#8a6446',{k:'soil',ch:0});build('cabbage',g,x,.2,z,.7)}
  for(const x of [5.0,6.45])K(g,x,Y,5.82,.1,1.5,.1,'#8a5e43');B(g,5.0,1.5,5.79,1.45,.05,.05,'#c98a55');for(let i=0;i<6;i++)for(let j=0;j<3;j++)K(g,5.15+i*.23,1.36-j*.13,5.83,.09,.13,.07,'#e2402f',{k:'food'});K(g,3.6,.17,9.15,.6,.24,.6,'#cfd6dc',{k:'metal',tp:1.15});K(g,3.6,.38,9.15,.5,.1,.5,'#e2503f');signUp.kimchi=goalSign(g,5.35,9.35,'kimchi','Kimchi','#d8402f')});
 // pond with a duck family, trees, flowers, lantern posts
 tree(g,.75,4.3,.62,false,Y);tree(g,7.95,.75,.6,true,Y);bush(g,7.5,3.9,.55,Y);bush(g,.5,9.6,.6,Y);bush(g,11.6,.35,.6,Y);flowers(g,.45,5.45,2.2,.22,Y);flowers(g,3.4,5.45,2.6,.22,Y,['#f2c14e','#fff6ee','#f08a5d']);
 for(const [x,z] of [[7.0,5.6],[6.75,9.6],[.45,5.0]]){K(g,x,Y,z,.09,1.4,.09,'#8a5e43');B(g,x-.04,1.45,z-.04,.4,.07,.08,'#8a5e43');K(g,x+.28,1.12,z,.18,.24,.18,'#ffe9ae',{e:1.95});K(g,x+.28,1.36,z,.24,.05,.24,'#3b4048');halo(g,x+.28,1.24,z,1.7);lamp(envG,x+.28,1.15,z,3.8,'#ffb95e',1.05)}
 // farm dog on the paths, cat on the cheese barrel
 const D1=dog(g,10.4,Y,9.45,.7,1.05),K1=sitCat(g,8.42,Y+.76,3.62,.55,1.15);
 bake(g,envG,{cell:.17});
 const wing=['#f2a13b','#7cc0d6','#fff6ee','#f4a8b8'].map(c=>new THREE.Color(c));emit(g,8,true,(i,T,o)=>{const b=i>>1,a=T*(.35+b*.07)+b*2;o.x=[3,9.8,2.5,6.2][b]+Math.sin(a)*1.6;o.z=[2.8,7,7.5,5.2][b]+Math.cos(a*1.3)*1.3;o.y=1.5+Math.sin(a*3)*.3+Math.abs(Math.sin(T*16+b))*.05*(i%2?1:-1);o.x+=(i%2?.05:-.05)*Math.abs(Math.cos(T*16+b));o.s=.085;o.c=wing[b]},{day:true});
 const ff=new THREE.Color('#ffe66b');emit(g,34,true,(i,T,o)=>{const a=i*2.399,b=T*.3+i;o.x=1+((i*37)%100)/10+Math.sin(b)*.6;o.z=.8+((i*53)%85)/10+Math.cos(b*1.2)*.6;o.y=.6+((i*17)%10)/7+Math.sin(b*2)*.25;o.s=.06*Math.max(0,Math.sin(T*1.6+a));o.c=ff},{night:true});
 smoke(g,2.75,1.7,7.8,3,.1,.5);
 life.push((T,dt)=>{// cow and calf share one loop, half a lap apart, so they never walk through each other
  for(const [q,ph] of [[G1,1.2],[G2,1.2+Math.PI]]){const cy=(T*.12+.2)%1,mv=cy<.5;q.a=(q.a??ph)+(mv?dt*.42:0);const x=9.95+Math.cos(q.a)*.85,z=7.3+Math.sin(q.a)*.55;q.position.x=x;q.position.z=z;q.rotation.y=Math.atan2(-Math.sin(q.a)*.85,Math.cos(q.a)*.55);q.tail.rotation.z=Math.sin(T*2.6+ph)*.35;const s=mv?Math.sin(T*9+ph):0;q.legs.forEach((l,i)=>l.rotation.x=s*(i===0||i===3?.5:-.5));q.head.rotation.x=mv?Math.sin(T*2)*.08:.75+Math.sin(T*7)*.08;q.position.y=.14+(q===G2&&!mv&&cy>.82?Math.abs(Math.sin(T*8))*.22:0)}
  farmDog(D1,dt,T);const tk=Math.sin(T*.7);K1.tail.rotation.y=Math.sin(T*1.6)*.45;K1.head.rotation.y+=((tk>.3?.55:tk<-.5?-.6:0)-K1.head.rotation.y)*Math.min(1,dt*4);K1.eyes.forEach(e=>e.scale.y=T%3.7<.16?.12:1);
  lids.forEach(l=>{const k=Math.max(0,Math.sin(T*1.1)-.75)*4;l.rotation.z=Math.sin(T*24)*.05*k;l.position.y=.29+1.127+Math.abs(Math.sin(T*24))*.04*k})})}

/* =====================================================================  BANK PLAZA  */
export const bankB=new THREE.Group();export const bankCoin={o:null};
export const bankDef={id:'bank',group:bankB,h:4.7,click:true,x0:0,x1:10};
const coinT=tex(256,110,()=>{});
export function setCoinText(s){const q=coinT.image.getContext('2d');q.fillStyle='#ffd55c';q.fillRect(0,0,256,110);q.fillStyle='#8a5a12';q.textAlign='center';q.textBaseline='middle';fit(q,s,230,94);q.fillText(s,128,58);coinT.needsUpdate=true}
export function buildBank(){const g=bank,h=bankB;island(g,BW,BD,{side:'#a99f8d',rock:'#8d8a92',deep:4.3});g.add(h);h.userData.unit=true;h.userData.ownMat=true;
 for(let x=0;x<BW;x++)for(let z=0;z<BD;z++)B(g,x,0,z,1,.08,1,(x+z)%2?'#e4ddcc':'#d0c8b6',{k:'marble',ch:.012,cs:false});B(g,3.9,.08,5.2,2.2,.02,BD-5.2,'#c25a50',{k:'cloth',ch:0});for(const x of [3.9,6.02])B(g,x,.085,5.2,.08,.02,BD-5.2,'#f2c14e',{ch:0});
 const st='#ecd9b4',wh='#fbf4e4';
 for(let i=0;i<3;i++)B(h,.9-i*.02,.08+i*.12,.45,8.2+i*.04-.04*i,.12,4.75-i*.26,i%2?'#ded2bb':'#e9dec8',{k:'marble',ch:.012});
 B(h,1.2,.44,.6,7.6,2.95,2.6,st,{k:'stone',ch:0});B(h,1.1,.44,.55,.3,2.95,2.72,wh);B(h,8.6,.44,.55,.3,2.95,2.72,wh);
 for(const x of [2.1,6.72]){B(h,x-.08,1.3,3.2,1.34,1.55,.08,wh);B(h,x,1.38,3.22,1.18,1.39,.08,'#a9cfdf',{k:'glass',e:1.75,ch:0});for(let i=1;i<4;i++)B(h,x+i*.295-.02,1.38,3.28,.04,1.39,.05,'#b8862f',{ch:0});B(h,x-.14,1.22,3.2,1.46,.09,.2,wh);lamp(envB,x+.6,2.0,3.9,2.2,'#ffbd66',.8)}
 B(h,4.1,.44,3.2,1.8,2.45,.1,wh);B(h,4.22,.44,3.24,1.56,2.25,.09,'#8a5a2a',{k:'board'});for(const x of [4.3,5.06]){B(h,x,.6,3.32,.64,.75,.03,'#a8722f');B(h,x,1.5,3.32,.64,1.0,.03,'#ffdf9f',{k:'glass',e:1.7,ch:0});K(h,x===4.3?4.9:5.1,1.35,3.36,.06,.3,.06,'#f2c14e',{k:'metal'})}
 for(let i=0;i<6;i++){const x=1.6+i*1.36;K(h,x,.44,4.25,.68,.14,.68,wh);K(h,x,.58,4.25,.56,.1,.56,'#efe4cc');K(h,x,.68,4.25,.44,2.3,.44,wh,{tp:.9});for(const q of [-.12,0,.12])B(h,x+q-.02,.72,4.465,.04,2.2,.012,'#e2d5ba',{ch:0});K(h,x,2.98,4.25,.54,.1,.54,'#efe4cc');K(h,x,3.08,4.25,.68,.14,.68,wh)}
 B(h,.95,3.22,.45,8.1,.42,4.2,wh);for(let i=0;i<20;i++)B(h,1.05+i*.4,3.5,4.62,.2,.14,.1,'#dccdae',{ch:0});for(let i=0;i<10;i++)B(h,9.02,3.5,.6+i*.4,.1,.14,.2,'#dccdae',{ch:0});B(h,.8,3.64,.35,8.4,.14,4.5,'#d9b878');
 const N=7;for(let j=0;j<N;j++){const a=.95+j*.56,w=8.1-j*1.12;if(w<=0)break;B(h,a,3.78+j*.2,.5,w,.2,4.0,j%2?'#a9907a':'#b39a84',{k:'slate',ch:0});B(h,a-.08,3.78+j*.2,4.35,w+.16,.2,.3,wh);B(h,a-.1,3.95+j*.2,4.32,.62,.06,.4,'#d9b878');B(h,a+w-.52,3.95+j*.2,4.32,.62,.06,.4,'#d9b878')}
 K(h,5,3.95,4.68,.8,.8,.1,'#f2b632',{m:.35,r:.35});K(h,5,4.05,4.74,.58,.58,.05,'#ffd968',{m:.35,r:.35});K(h,5,4.15,4.77,.14,.38,.05,'#c98f12');
 B(h,2.6,3.2,4.6,4.8,.5,.09,'#3c5a4c');panel(h,signTex('CASH POOL','#3c5a4c','#f8dc8a',{w:512,h:56}),4.4,.46,5,3.45,4.70);
 {K(h,5,5.1,4.4,.08,1.0,.08,'#8a8f96');const f=unit(h,5.04,5.72,4.4);for(let i=0;i<4;i++){const u=unit(f,.1+i*.16,0,0);B(u,0,0,-.015,.165,.36,.03,'#e8604f',{ch:0});B(u,0,.13,-.02,.165,.1,.04,'#fff6ee',{ch:0});(bankB.flag=bankB.flag||[]).push(u)}}
 for(const x of [3.55,6.45]){K(h,x,.44,3.75,.16,.8,.16,'#3b4048');K(h,x,1.24,3.75,.26,.3,.26,'#ffe9ae',{e:1.95,tp:1.2});K(h,x,1.54,3.75,.32,.05,.32,'#3b4048');halo(h,x,1.4,3.8,1.6);lamp(envB,x,1.4,4.0,3.0,'#ffbe6a',1)}
 // the coin on its pedestal, in a ring pool
 K(g,5,.08,6.9,2.0,.16,2.0,'#e9dec8',{k:'marble'});K(g,5,.2,6.9,1.7,.06,1.7,'#6fc0dc',{k:'water',ch:0});K(g,5,.1,6.9,1.05,.34,1.05,'#efe5d6',{k:'marble'});K(g,5,.44,6.9,.72,.2,.72,'#efe5d6',{k:'marble'});for(let i=0;i<14;i++){const a=i*2.4;K(g,5+Math.cos(a)*.68,.25,6.9+Math.sin(a)*.68,.1,.03,.1,'#f2b632',{m:.3,r:.4})}
 {const c=unit(g,5,1.55,6.9);K(c,0,-.75,0,1.5,1.5,.24,'#eeb02c',{m:.4,r:.32});for(const s of [-1,1]){K(c,0,-.62,s*.12,1.24,1.24,.03,'#ffd55c',{m:.35,r:.35});const p=panel(c,coinT,1.1,.47,0,0,s*.139,s>0?0:Math.PI);p.userData.keep=1}for(let i=0;i<9;i++)for(const s of [-1,1]){K(c,-.66+i*.165,-.72,s*.121,.07,.07,.02,'#c98f12',{ch:0});K(c,-.66+i*.165,.65,s*.121,.07,.07,.02,'#c98f12',{ch:0})}bankCoin.o=c}
 lamp(envB,5,.5,8.1,2.0,'#8fd8ff',.5);lamp(envB,6.2,.6,6.9,1.8,'#8fd8ff',.5);
 for(const [x,z,n] of [[1.1,6.3,6],[1.65,6.65,3],[8.4,6.35,8],[8.95,6.7,4]])for(let i=0;i<n;i++)K(g,x+(i%2)*.03,.08+i*.11,z,.5,.1,.5,i%2?'#f7c244':'#eeb02c',{m:.35,r:.35});
 build('gift',g,2.25,.08,6.35,.72);build('gift',g,7.75,.08,7.5,.62,.4);
 // piggy statue
 {const p=group(g,8.35,.08,8.1,-.6);K(p,0,0,0,1.0,.24,.8,'#efe5d6',{k:'marble'});const c='#f09cab';K(p,0,.42,0,.62,.5,.74,c);K(p,0,.5,.4,.34,.26,.14,'#e88497');for(const s of [-1,1]){K(p,s*.07,.58,.475,.05,.07,.012,'#9a4a5a',{ch:0});K(p,s*.17,.76,.375,.06,.08,.012,'#3a2430',{ch:0});K(p,s*.2,.9,.24,.14,.14,.08,'#e88497');for(const b of [-.22,.22])K(p,s*.2,.24,b,.15,.2,.15,'#e88497')}K(p,0,.915,-.08,.08,.015,.28,'#8a3f50',{ch:0});K(p,0,.93,-.08,.05,.2,.2,'#f2b632',{m:.3,r:.4})}
 for(const x of [.75,9.25])tree(g,x,1.3,.62,true,.08);for(const x of [.6,9.4]){B(g,x-.36,.08,3.0,.72,.34,1.8,'#efe5d6',{k:'marble'});for(const z of [3.4,4.3])bush(g,x,z,.62,.38)}bush(g,.6,8.4,.75,.08);flowers(g,1.4,8.2,2.0,.45,.08);
 for(const x of [3.4,6.6])for(let i=0;i<3;i++){K(g,x,.08,5.7+i*1.2,.2,.05,.2,'#d9a93a');K(g,x,.13,5.7+i*1.2,.07,.62,.07,'#d9a93a',{k:'metal'});K(g,x,.75,5.7+i*1.2,.13,.1,.13,'#f2c14e',{k:'metal'});if(i<2)B(g,x-.03,.55,5.72+i*1.2,.06,.07,1.16,'#b8433c',{ch:0,nv:true})}
 const guard=person(g,3.0,5.55,.3,{hat:'cap',hatC:'#2f3e5c',top:'#3f5276',pants:'#2f3e5c',tie:'#f2c14e',y:.08,s:1.12}),lady=person(g,6.9,8.4,2.6,{long:true,dress:true,top:'#e98a78',bag:'#8a5a3a',y:.08,s:1.12});
 for(const [x,z] of [[2.9,8.2],[9.1,5.4],[.7,5.5]]){K(g,x,.08,z,.24,.14,.24,'#2f3a40');K(g,x,.22,z,.09,1.75,.09,'#2f3a40');K(g,x,1.97,z,.22,.28,.22,'#fff0c0',{e:1.95,tp:1.35});K(g,x,2.25,z,.36,.06,.36,'#2f3a40');halo(g,x,2.12,z,2);lamp(envB,x,1.8,z,4.4,'#ffb95e',1.1)}
 bake(g,envB,{cell:.17});
 const gl=new THREE.Color('#fff2b8');emit(g,10,true,(i,T,o)=>{const k=(T*.5+i*.37)%1,a=i*2.4+Math.floor(T*.5+i*.37)*1.7;o.x=5+Math.cos(a)*.95;o.y=1.0+((i*7)%10)/8;o.z=6.9+Math.sin(a)*.95;o.s=.08*Math.sin(k*Math.PI);o.r=k*3;o.c=gl});
 life.push((T)=>{bankCoin.o.rotation.y=T*1.1;bankCoin.o.position.y=1.62+Math.sin(T*2)*.08;guard.head.rotation.y=Math.sin(T*.7)*.7;lady.head.rotation.x=-.25;lady.armL.rotation.x=-2.2+Math.sin(T*5)*.2;bankB.flag.forEach((u,i)=>{u.position.z=Math.sin(T*5-i*1.1)*.05*(i+.4)})})}
