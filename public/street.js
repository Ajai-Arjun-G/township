/* Shop Street: a London terrace with traffic, people and a little park. */
import * as THREE from './lib/three.module.js';
import {B,K,C,S,unit,group,tag,tex,panel,halo,lamp,makeEnv,bake,rnd,shade,mix,U,HALO as haloTex} from './kit.js';
import {build,person,walk,pigeon,cat} from './models.js';
import {island,signTex,smoke,emit,tree,bush,flowers,plantPot,bench,FONT} from './props.js';

export const SW=22,SD=13;
export const street=new THREE.Group();
export const env=makeEnv();
export const spinners=[];
export const shopDefs=[
 {id:'books',x0:0,x1:3.4,h:4.3,c:'#7fa9c2',k:'brick',trim:'#2f5674',aw:['#f7efe2','#4f84a1'],name:'Pages & Co.',roof:'mansard'},
 {id:'diner',x0:3.4,x1:6.8,h:3.75,c:'#ec9385',k:'plaster',trim:'#b8433c',aw:['#fff6ee','#d94f4f'],name:'Patty & Pop',click:true,roof:'parapet',top:1.75},
 {id:'burger',x0:6.8,x1:10.2,h:4.5,c:'#f5cf62',k:'brick',trim:'#c23a2e',aw:['#e23b3b','#fff2c8'],name:'Bun Rush',click:true,roof:'parapet',top:1.65},
 {id:'bakery',x0:13.2,x1:16.13,h:3.75,c:'#f7c3cf',k:'plaster',trim:'#b95d78',aw:['#fff6ee','#ee9fb2'],name:'Crumb & Kettle',click:true,roof:'gable',top:2.0},
 {id:'florist',x0:16.13,x1:19.07,h:3.6,c:'#e9dcc6',k:'brick',trim:'#4f7d5a',aw:['#fff6ee','#6faa66'],name:'Petal Florist',roof:'mansard'},
 {id:'toys',x0:19.07,x1:22,h:4.1,c:'#b9a8e4',k:'plaster',trim:'#5f4aa3',aw:['#fff6ee','#8e79c9'],name:'Toy Chest',roof:'blocks'}];

export function buildStreet(){
 const s0=street;island(s0,SW,SD,{side:'#a98a6a',deep:4.6,lip:'#a5ca82',gap:[10,13.2],lipX:[9.8,SD]});
 B(s0,0,0,0,SW,.05,5,'#dfd2bf',{k:'pave',ch:0});B(s0,0,0,8.4,SW,.05,1.4,'#dfd2bf',{k:'pave',ch:0});for(const [a,w] of [[0,10.12],[13.28,SW-13.28]])B(s0,a,0,9.8,w,.07,SD-9.8,'#a9cf86',{k:'grass',ch:0});
 B(s0,0,.005,5,SW,.055,3.4,'#6a6e78',{k:'asphalt',ch:0});B(s0,10.2,.01,0,3,.056,SD,'#6a6e78',{k:'asphalt',ch:0});
 for(const [x0,z0,x1,z1] of [[0,4.9,10.2,5.02],[13.2,4.9,SW,5.02],[0,8.38,10.2,8.5],[13.2,8.38,SW,8.5],[10.1,0,10.22,4.9],[13.18,0,13.3,4.9],[10.1,8.5,10.22,SD],[13.18,8.5,13.3,SD]])B(s0,x0,.0,z0,x1-x0,.1,z1-z0,'#cfc8bd',{k:'stone',ch:0});
 const mark=(x,z,w,d,c='#f7f0dd')=>B(s0,x,.066,z,w,.012,d,c,{ch:0,cs:false,nv:true});
 for(let x=.3;x<SW;x+=1.2){if(x>9.2&&x<14)continue;mark(x,6.66,.7,.08)}
 for(let z=.3;z<SD;z+=1.2){if(z>2.8&&z<10)continue;mark(11.66,z,.08,.7)}
 for(const z of [5.13,5.23,8.13,8.23]){mark(0,z,8.6,.045,'#f2c14e');mark(14.8,z,SW-14.8,.045,'#f2c14e')}
 for(let i=0;i<7;i++){const x=10.38+i*.42;mark(x,3.45,.24,1.4);mark(x,8.6,.24,1.15)}
 for(let i=0;i<6;i++){const z=5.36+i*.47;mark(8.75,z,1.15,.26);mark(13.5,z,1.15,.26)}
 for(const [x,z] of [[4.2,6.0],[17.3,7.4],[11.2,1.9]]){K(s0,x,.066,z,.46,.012,.46,'#4a4d56',{nv:true,cs:false});K(s0,x,.072,z,.3,.012,.3,'#7d828c',{nv:true,cs:false})}

 mark(8.5,5.28,.13,1.32);mark(14.88,6.8,.13,1.32);mark(11.8,3.2,1.36,.13);mark(10.24,9.98,1.36,.13);
 shopDefs.forEach(facade);
 // park
 for(const [a,w] of [[.5,9.5],[13.4,8.1]])B(s0,a,.07,10.55,w,.02,.62,'#e6d5b0',{k:'pave',ch:0,nv:true});
 for(const [x,z,sc,t] of [[1.5,11.9,.95,1],[5.5,12.3,.7,0],[8.8,11.9,.9,1],[15,12.1,.8,0],[21,11.9,.95,1],[.8,10.2,.55,0]])tree(s0,x,z,sc,t,.07);
 for(const [x,z,sc] of [[3.4,12.3,.9],[7.1,12.4,.9],[9.6,10.15,.6],[14.1,12.4,.9],[16.6,12.45,.8],[4.4,12.5,.6]])bush(s0,x,z,sc,.07);
 flowers(s0,2.2,11.55,2.3,.5,.07);flowers(s0,6.1,11.55,2.0,.5,.07,['#f2c14e','#fff6ee','#f08a5d']);flowers(s0,14.3,11.35,1.9,.4,.07,['#b39ddb','#fff6ee','#f4a8b8']);
 bench(s0,2.6,10.05);bench(s0,15.6,10.05);
 for(const [x,z] of [[1.8,4.55],[5.2,4.55],[8.4,4.55],[14.4,4.55],[17.6,4.55],[20.8,4.55],[4.7,9.9],[8.2,9.9],[17.7,9.9],[21.4,9.9]])post(s0,x,z);
 fountain(s0,18.9,0.07,11.75);
 phoneBox(s0,14.25,9.0);pillarBox(s0,9.35,3.62);busStop(s0,6.0,9.05);cart(s0,20.2,9.35);
 trafficLight(9.6,4.72,'x');trafficLight(13.85,8.72,'x');trafficLight(13.75,4.72,'z');trafficLight(9.7,8.72,'z');
 // sandwich boards and bollards in front of the open shops
 for(const [x,c,t] of [[5.05,'#b8433c','PIE!'],[7.05,'#c23a2e','1 COIN DIPS'],[14.9,'#b95d78','FRESH BUNS']]){const g=group(s0,x,.05,3.62,.12);B(g,-.2,0,-.05,.4,.56,.05,shade(c,.8));B(g,-.2,0,.06,.4,.56,.04,'#2f3a36');panel(g,signTex(t,'#2f3a36','#fff3d6',{w:128,h:150}),.36,.44,0,.3,.105)}
 for(let i=0;i<4;i++)for(const x of [10.0-i*0,13.4])K(s0,x,.05,.6+i*.8,.1,.42,.1,'#3b4048');
 K(s0,3.0,.05,9.0,.34,.5,.34,'#3f5d4a');K(s0,3.0,.55,9.0,.4,.06,.4,'#2f4638');
 people();vehicles();
 bake(street,env,{cell:.2})}

/* ---------- the shop fronts ---------- */
function sash(g,x,y,z,w,h,lit,{fb=false,cur='#fff3e2'}={}){B(g,x-.06,y-.06,z,w+.12,h+.12,.05,'#fff8ee');B(g,x,y,z+.02,w,h,.045,lit?'#a9cfdf':'#8fb7ca',{k:'glass',e:lit?1.75:0,ch:0});
 B(g,x,y+h-.16,z+.06,w,.16,.012,cur,{ch:0});B(g,x,y+h*.48,z+.05,w,.045,.03,'#fff8ee',{ch:0});B(g,x+w/2-.02,y,z+.05,.04,h,.025,'#fff8ee',{ch:0});B(g,x-.12,y-.13,z,w+.24,.08,.14,'#efe4d2');B(g,x-.1,y+h+.06,z,w+.2,.11,.07,'#efe4d2');
 if(fb){B(g,x-.02,y-.05,z+.1,w+.04,.14,.14,'#9a5f42');for(let i=0;i<5;i++)K(g,x+.07+i*(w-.12)/4,y+.08,z+.17,.12,.12+.05*(i%2),.12,['#e8607a','#7cb26a','#ffd34d','#7cb26a','#f3a0b8'][i])}}
function chimney(g,x,y,z,n=2){B(g,x,y,z,.28+n*.24,.75,.5,'#b5694c',{k:'brick'});B(g,x-.05,y+.75,z-.05,.38+n*.24,.09,.6,'#d9c7ae');for(let i=0;i<n;i++)K(g,x+.27+i*.26,y+.84,z+.25,.17,.24,.17,'#c9794f',{tp:.8});smoke(g,x+.27,y+1.1,z+.25,5,.2,1.1)}
function facade(s,i){const w=s.x1-s.x0,D=3.2,F=.6,g=new THREE.Group();g.position.set(s.x0,0,0);g.userData.unit=true;g.userData.ownMat=true;s.group=g;street.add(g);
 const wall=(x,y,z,ww,h,d,o={})=>B(g,x,y,z,ww,h,d,s.c,{k:s.k,ch:0,...o}),T=s.trim,H=s.h,dx=w-1.12,ww=dx-.18-.32;
 wall(.02,0,0,w-.04,2.1,D-F);                                               // body
 B(g,.02,0,D-F,.28,2.1,F,T,{k:'board'});B(g,dx-.18,0,D-F,.18,2.1,F,T);B(g,w-.3,0,D-F,.28,2.1,F,T,{k:'board'});B(g,.02,1.9,D-F,w-.04,.2,F,T);
 for(const x of [.0,w-.32]){B(g,x,0,D-.02,.32,.16,.08,shade(T,.75));B(g,x,1.82,D-.02,.32,.14,.09,mix(T,'#ffffff',.25))}
 B(g,.3,.05,D-F,ww+.02,.36,F-.03,shade(T,.85),{k:'board'});B(g,.27,.41,D-.12,ww+.08,.05,.16,mix(T,'#ffffff',.35));     // stall riser
 B(g,.3,.41,D-F+.01,ww+.02,1.49,.03,'#ffe6bd',{e:1.5,ch:0});                   // display back
 display(s,g,.3,.46,D-F+.05,ww);
 B(g,.3,.46,D-.07,ww+.02,1.44,.03,'#cfeaf4',{a:.22,r:.08,ch:0});for(let k=1;k<3;k++)B(g,.3+ww*k/3-.015,.46,D-.08,.03,1.44,.05,mix(T,'#ffffff',.3),{ch:0});
 lamp(env,s.x0+.3+ww/2,1.45,D-.2,3.4,'#ffbd66',1.15);
 // door
 B(g,dx,0,D-.34,.84,1.9,.06,T,{k:'board'});B(g,dx+.14,.75,D-.29,.54,.95,.02,'#ffdf9f',{k:'glass',e:1.7,ch:0});B(g,dx+.14,1.2,D-.28,.54,.04,.03,T,{ch:0});B(g,dx+.67,.72,D-.29,.05,.2,.06,'#f2c14e',{k:'metal'});B(g,dx,0,D-.28,.84,.09,.36,'#d9ccb8');B(g,dx+.08,.09,D-.24,.66,.02,.26,shade(T,.6),{k:'straw',ch:0});
 // awning, stepped like voxels
 const n=Math.round(w/.34),sw=(w-.16)/n;for(let k=0;k<n;k++){for(let j=0;j<4;j++)B(g,.08+k*sw,2.0-j*.085,D+.02+j*.155,sw,.085,.17,s.aw[k%2],{k:'cloth',ch:0});B(g,.08+k*sw,1.745-(k%2?.13:.08),D+.6,sw,k%2?.13:.08,.035,s.aw[k%2],{ch:0})}
 // fascia and sign
 B(g,.06,2.12,D,w-.12,.56,.12,T);B(g,.0,2.68,D-.02,w,.09,.22,mix(T,'#ffffff',.3));B(g,.02,2.77,D-.02,w-.04,.05,.14,shade(T,.85));
 panel(g,signTex(s.name,T,'#fff3d6',{w:512,h:96,sq:true}),w-.3,.44,w/2,2.4,D+.127);
 for(const x of [w*.25,w*.75]){B(g,x-.015,2.83,D+.1,.03,.03,.24,'#3a3f48',{ch:0});K(g,x,2.76,D+.34,.13,.09,.13,'#3a3f48',{tp:.6});K(g,x,2.74,D+.34,.09,.02,.09,'#ffe9ae',{e:1.9,ch:0});halo(g,x,2.7,D+.36,.8,'#ffc05e',.7);lamp(env,s.x0+x,2.62,D+.38,1.9,'#ffc878',.7)}
 // upper floors
 wall(.02,2.1,0,w-.04,H-2.1,D);if(s.k==='brick')for(let y=2.9,q=0;y<H-.15;y+=.24,q++)for(const e of [0,1]){const L=q%2?.28:.18;B(g,e?w-L+.02:-.02,y,D-.1,L,.2,.13,'#efe4d2',{ch:.012})}
 const wy=2.98,wh=Math.min(.95,H-3.25);for(let k=0;k<2;k++){const x=k?w-1.13:.42;sash(g,x,wy,D,.72,wh,(i+k)%2===0||s.click,{fb:i%2===(k?1:0),cur:['#fff3e2','#f4c0b4','#ffe7a8','#fff3e2','#d6e6c8','#ffe0ef'][i]});if((i+k)%2===0||s.click)lamp(env,s.x0+x+.36,wy+.4,D+.4,1.5,'#ffbd66',.45)}
 // hanging sign
 {const x=w-.12;B(g,x-.03,2.95,D,.04,.04,.62,'#3a3f48',{ch:0});B(g,x-.04,2.45,D+.2,.05,.46,.42,'#fff3e2');B(g,x-.05,2.41,D+.16,.07,.05,.5,T);B(g,x-.05,2.9,D+.16,.07,.05,.5,T);const m={books:'book',diner:'cheeseburger',burger:'fries',bakery:'croissant',florist:'cabbage',toys:'toybox'}[s.id];const q=build(m,g,x+.03,2.5,D+.41,.3,Math.PI/2);q.scale.x*=1}
 // roofs
 B(g,-.03,H,-.03,w+.06,.12,D+.12,'#efe4d2');for(let x=.12;x<w-.1;x+=.24)B(g,x,H-.1,D,.12,.1,.09,'#efe4d2',{ch:0});
 if(s.roof==='mansard'){const c=s.id==='books'?'#5b6c86':'#7a6f80';for(let j=0;j<5;j++)B(g,.02+j*.05,H+.12+j*.26,.02,w-.04-j*.1,.26,D-.06-j*.15,c,{k:'slate',ch:0});B(g,.2,H+1.42,.02,w-.4,.07,D-.72,shade(c,.7));
  for(const x of [.5,w-1.18]){B(g,x,H+.2,D-1.0,.68,.85,.95,'#f3e8d6');B(g,x-.07,H+1.05,D-1.05,.82,.08,1.08,shade(c,.75));B(g,x+.1,H+1.13,D-1.0,.48,.08,.98,shade(c,.75));B(g,x+.13,H+.3,D-.06,.42,.62,.04,'#a9cfdf',{k:'glass',e:1.7,ch:0});B(g,x+.32,H+.3,D-.03,.04,.62,.03,'#fff8ee',{ch:0});B(g,x+.13,H+.58,D-.03,.42,.04,.03,'#fff8ee',{ch:0})}
  chimney(g,w-1.0,H+1.2,.35,2)}
 else if(s.roof==='gable'){const c='#8a5668',N=6;for(let j=0;j<N;j++){B(g,.05+j*.23,H+.12+j*.24,.05,w-.1-j*.46,.24,D-.25,c,{k:'slate',ch:0});B(g,.0+j*.23,H+.12+j*.24,D-.26,w-j*.46,.24,.3,s.c,{k:s.k,ch:0});for(const e of [0,1])B(g,e?w-j*.23-.26:-.03+j*.23,H+.34+j*.24,D-.3,.29,.07,.38,'#fff6ee')}
  B(g,w/2-.24,H+1.56,D-.3,.48,.08,.38,'#fff6ee');sash(g,w/2-.24,H+.32,D+.04,.48,.62,true,{cur:'#f4c0b4'});chimney(g,.12,H+.6,.5,1);build('croissant',g,w/2,H+1.62,D-.12,.7)}
 else{for(const [a,b,cw,cd] of [[0,0,w,.16],[0,0,.16,D],[w-.16,0,.16,D],[0,D-.14,w,.18]]){B(g,a,H+.12,b,cw,.34,cd,s.c,{k:s.k,ch:0});B(g,a-.03,H+.46,b-.03,cw+.06,.07,cd+.06,'#efe4d2')}B(g,.16,H+.12,.16,w-.32,.04,D-.3,'#9c8f86',{k:'asphalt',ch:0});
  if(s.roof==='blocks'){for(let k=0;k<4;k++)B(g,.1+k*.76,H+.53,D-.2,.4,.3,.24,['#e98a78','#f2c14e','#7cc0d6','#8fbf7a'][k]);const cs=[['#e8604f',1.0,.9,0],['#f2c14e',1.75,.9,0],['#5fb0d8',1.38,.9,.62]];for(const [c,x,z,y] of cs){B(g,x,H+.16+y,z,.62,.62,.62,c);B(g,x+.13,H+.29+y,z+.6,.36,.36,.03,mix(c,'#ffffff',.45),{ch:0})}
   const r=unit(g,.72,H+.2,2.1);K(r,0,0,0,.36,.8,.36,'#fff6ee');K(r,0,.8,0,.28,.2,.28,'#e8604f');K(r,0,1,0,.14,.18,.14,'#e8604f');K(r,0,.42,.185,.18,.18,.02,'#7cc0d6');for(const [a,b] of [[.24,0],[-.24,0],[0,.24],[0,-.24]])K(r,a,0,b,.14,.34,.14,'#f2c14e');spinners.push({o:r,sp:.5})}
  else{const m=s.id==='diner'?'cheeseburger':'fries',base=H+.16;K(g,w/2,base,1.5,.9,.28,.9,s.trim);K(g,w/2,base+.28,1.5,.3,.18,.3,'#cfd4d8',{k:'metal'});const r=unit(g,w/2,base+.46,1.5);build(m,r,0,0,0,1.55);spinners.push({o:r,sp:.45});for(let k=0;k<4;k++){K(g,w/2+(k%2?.38:-.38),base+.28,1.5+(k>1?.38:-.38),.09,.06,.09,'#ffe9ae',{e:1.9})}lamp(env,s.x0+w/2,base+.9,2.2,2.4,'#ffc878',.9);
   B(g,.35,base,.35,.7,.42,.6,'#cfd4d8',{k:'metal'});if(s.id==='burger')chimney(g,w-.95,base,.3,1)}}
 // side walls you can see: a painted advert and a window
 if(s.id==='burger'){panel(g,adTex(),2.3,2.0,w-.005,3.2,1.6,Math.PI/2);B(g,w-.03,.7,.5,.05,.9,.9,'#fff8ee');B(g,w-.0,.76,.56,.03,.78,.78,'#a9cfdf',{k:'glass',e:1.6,ch:0});B(g,w,.05,1.7,.5,.5,.8,'#c98a55',{k:'plankz'});flowersBox(g,w+.02,.55,1.7,.46,.8)}
 if(s.id==='toys'){for(const z of [.6,1.9]){B(g,w-.03,2.95,z-.06,.05,.95,.82,'#fff8ee');B(g,w,3.0,z,.03,.83,.7,'#a9cfdf',{k:'glass',e:1.7,ch:0});B(g,w+.02,3.0,z+.33,.02,.83,.04,'#fff8ee',{ch:0})}panel(g,signTex('TOYS',s.c,'#fff6ee',{w:256,h:110,sq:true}),1.7,.72,w-.005,1.5,1.5,Math.PI/2)}
 if(s.click&&s.id!=='bakery')for(const x of [.28,w-.3])S(g,x,H+.66,D-.05,.09,'#ffe9ae',{e:1.9});
 if(s.id==='florist'){for(let k=0;k<4;k++){const x=.28+k*.4;K(g,x,.05,D+.3,.28,.26,.28,['#8fa3b5','#c98a55','#8fa3b5','#c98a55'][k]);for(let q=0;q<4;q++)K(g,x-.06+(q%2)*.12,.31,D+.24+((q/2)|0)*.12,.12,.16+(q%3)*.05,.12,['#e8607a','#ffd34d','#b39ddb','#fff6ee'][(k+q)%4])}}
 if(s.id==='books'){B(g,.3,.05,D+.14,1.1,.42,.34,'#8a5a3a');for(let q=0;q<8;q++)B(g,.36+q*.12,.4,D+.17,.1,.22+(q%3)*.04,.24,['#e8604f','#4f84a1','#f2c14e','#8fbf7a','#6a4fa3'][q%5])}}
function display(s,g,x,y,z,w){const c=x+w/2,put=(m,dx,sc,dy=0)=>build(m,g,c+dx,y+dy,z+.24,sc);
 B(g,x,y+.62,z,w,.03,.2,'#c98a55',{ch:0});
 if(s.id==='diner'){put('cheeseburger',-.45,.42);put('shake',0,.42);put('pie',.48,.4)}else if(s.id==='burger'){put('combo',-.4,.44);put('softserve',.12,.46);put('nuggets',.5,.36)}
 else if(s.id==='bakery'){put('cake',0,.44);put('croissant',-.45,.42);put('tart',.45,.36);for(let i=0;i<4;i++)K(g,x+.2+i*.3,y+.65,z+.1,.22,.14,.14,'#d2914a')}
 else if(s.id==='books'){for(let r=0;r<2;r++)for(let i=0;i<11;i++){const h=.3+((i*7+r)%4)*.045;B(g,x+.05+i*(w-.1)/11,y+r*.65,z+.02,(w-.1)/11-.015,h,.2,['#e8604f','#f2c14e','#4f84a1','#8fbf7a','#6a4fa3','#f3e6cf'][(i*5+r*2)%6],{ch:0})}build('book',g,c,y,z+.34,.42)}
 else if(s.id==='florist'){for(let i=0;i<5;i++){const X=x+.14+i*(w-.28)/4;K(g,X,y,z+.22,.17,.18,.17,'#c98a55');K(g,X,y+.18,z+.22,.24,.24,.22,'#7cb26a',{k:'leaf'});K(g,X,y+.36,z+.26,.18,.16,.18,['#e8607a','#ffd34d','#b39ddb','#fff6ee','#f08a5d'][i])}}
 else{put('toybox',-.42,.46);K(g,c+.1,y,z+.24,.24,.24,.24,'#5fb0d8');K(g,c+.1,y+.24,z+.24,.2,.2,.2,'#f2c14e');const b=group(g,c+.48,y,z+.24);K(b,0,0,0,.24,.26,.2,'#c98a55');K(b,0,.26,0,.26,.22,.22,'#c98a55');for(const e of [-1,1])K(b,e*.1,.45,0,.09,.09,.07,'#a56c3c');K(b,0,.3,.11,.12,.09,.04,'#f3dcc0')}}
function flowersBox(g,x,y,z,w,d){for(let i=0;i<2;i++)for(let j=0;j<4;j++)K(g,x+.12+i*.22,y-.02,z+.12+j*.19,.17,.14+((i+j)%2)*.07,.17,['#e8607a','#7cb26a','#ffd34d','#fff6ee'][(i*3+j)%4])}
const adTex=()=>tex(276,240,(c,W,H)=>{c.fillStyle='rgba(255,243,214,.82)';c.fillRect(0,0,W,H);c.fillStyle='#c23a2e';c.fillRect(10,10,W-20,8);c.fillRect(10,H-18,W-20,8);c.textAlign='center';c.textBaseline='middle';c.font=`700 62px ${FONT}`;c.fillText('EAT MORE',W/2,66);c.font=`700 88px ${FONT}`;c.fillText('BUNS',W/2,136);c.fillStyle='#8a5a3a';c.font=`500 32px ${FONT}`;c.fillText('hot since noon',W/2,196);
 for(let i=0;i<420;i++){c.clearRect((rnd()*W/6|0)*6,(rnd()*H/6|0)*6,6,6)}});

/* ---------- street furniture ---------- */
function post(p,x,z){K(p,x,.05,z,.24,.14,.24,'#2f3a40');K(p,x,.19,z,.09,1.95,.09,'#2f3a40');K(p,x,1.2,z,.14,.07,.14,'#2f3a40');K(p,x,1.98,z,.44,.04,.06,'#2f3a40');K(p,x,2.12,z,.22,.3,.22,'#fff0c0',{e:1.95,tp:1.35});K(p,x,2.42,z,.36,.06,.36,'#2f3a40');K(p,x,2.48,z,.18,.09,.18,'#2f3a40');halo(p,x,2.28,z,2.1);lamp(env,x,2.05,z,4.6,'#ffb95e',1.15)}
const tl=[];
const SIG=['#ff4b3e','#ffbe2e','#3fdc78'];
function trafficLight(x,z,axis){const g=group(street,x,.05,z);K(g,0,0,0,.26,.12,.26,'#f2c14e');K(g,0,.12,0,.11,1.55,.11,'#3b4048');for(let i=0;i<3;i++)K(g,0,.35+i*.3,0,.125,.13,.125,'#f4f0e6');
 K(g,0,1.62,0,.56,1.36,.4,'#fff6e2');K(g,0,1.66,.02,.48,1.28,.42,'#22262d');K(g,.02,1.66,0,.56,1.28,.32,'#22262d');K(g,0,2.98,0,.6,.08,.46,'#3b4048');
 for(let i=0;i<3;i++){B(g,-.17,2.9-i*.41,.22,.34,.05,.16,'#22262d',{ch:0});B(g,.28,2.9-i*.41,-.14,.16,.05,.28,'#22262d',{ch:0})}
 const ls=SIG.map((c,i)=>[0,1].map(on=>{const m=new THREE.Group();g.add(m);m.userData.unit=true;m.userData.dyn=true;const o={e:on?1:0,ch:0},k=on?c:shade(c,.14);K(m,0,2.58-i*.41,.235,.28,.28,.03,k,o);K(m,.305,2.58-i*.41,0,.03,.28,.24,k,o);return m}));
 const glow=SIG.map((c,i)=>{const h=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:c,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.75,toneMapped:false}));h.scale.set(1.15,1.15,1);h.position.set(.32,2.72-i*.41,.32);g.add(h);return h});tl.push({axis,ls,glow})}
function phoneBox(p,x,z){const g=group(p,x,.05,z),r='#d23a2c';K(g,0,0,0,.78,.12,.78,shade(r,.75));for(const a of [-1,1])for(const b of [-1,1])K(g,a*.31,.12,b*.31,.12,1.62,.12,r);K(g,0,.12,0,.56,.34,.56,r);K(g,0,.46,0,.5,1.24,.5,'#cfeaf4',{a:.3,r:.1});K(g,0,.5,0,.2,.9,.12,'#3b4048');for(let i=1;i<5;i++){B(g,-.27,.46+i*.24,.27,.54,.035,.03,r,{ch:0});B(g,.27,.46+i*.24,-.27,.03,.035,.54,r,{ch:0})}for(const q of [-.09,.09]){B(g,q-.015,.46,.27,.03,1.24,.03,r,{ch:0});B(g,.27,.46,q-.015,.03,1.24,.03,r,{ch:0})}K(g,0,1.7,0,.76,.24,.76,r);K(g,0,1.94,0,.64,.1,.64,r);K(g,0,2.04,0,.4,.07,.4,r);
 panel(g,signTex('TELEPHONE','#fff6ee','#2a2430',{w:256,h:56,sq:true}),.58,.13,0,1.83,.385);panel(g,signTex('TELEPHONE','#fff6ee','#2a2430',{w:256,h:56,sq:true}),.58,.13,.385,1.83,0,Math.PI/2);lamp(env,x,1.6,z+.5,1.6,'#ffd9a0',.8);lamp(env,x+.5,1.6,z,1.6,'#ffd9a0',.8);K(g,0,1.62,0,.4,.05,.4,'#fff0c0',{e:1.9})}
function pillarBox(p,x,z){const g=group(p,x,.05,z),r='#d23a2c';K(g,0,0,0,.42,.1,.42,'#2a2430');K(g,0,.1,0,.38,.78,.38,r);K(g,0,.88,0,.46,.08,.46,r);K(g,0,.96,0,.3,.06,.3,r);K(g,0,.7,.195,.24,.05,.02,'#2a2430');K(g,0,.36,.195,.2,.22,.02,'#fff6ee')}
function busStop(p,x,z){const g=group(p,x,.05,z);for(const a of [0,2.3])for(const b of [0,.8])K(g,a,0,b,.08,1.75,.08,'#3b4048');B(g,-.12,1.75,-.12,2.55,.09,1.05,'#d23a2c');B(g,-.06,1.84,-.06,2.43,.05,.93,'#b32f24');B(g,.05,.35,.8,2.2,1.3,.03,'#cfeaf4',{a:.25,r:.1,ch:0});B(g,.35,.36,.45,1.6,.07,.32,'#c98a55',{k:'plankx'});for(const a of [.5,2.05])B(g,a,0,.55,.07,.36,.1,'#3b4048');
 K(g,2.75,0,.1,.07,2.0,.07,'#3b4048');B(g,2.55,1.62,.08,.4,.4,.05,'#d23a2c');panel(g,signTex('24','#d23a2c','#fff6ee',{w:96,h:96,sq:true}),.34,.34,2.75,1.82,.14);panel(g,signTex('Victoria · 24','#d23a2c','#fff6ee',{w:256,h:32,sq:true}),1.6,.1,1.15,1.8,-.0+.935);lamp(env,x+1.1,1.6,z+.4,2.2,'#ffe2b0',.8);
 person(street,x+.8,z+.52,Math.PI,{sit:true,y:.14,hat:'beanie'});person(street,x+1.6,z-.1,Math.PI,{hat:'bowler',top:'#3f4350',tie:'#d23a2c',bag:'#6b4a3a'})}
export const drops=[];
function fountain(p,x,y,z){const g=group(p,x,y,z);K(g,0,0,0,2.3,.1,2.3,'#cfc4b2',{k:'stone'});for(const [a,b,w,d] of [[-.95,-.95,1.9,.2],[-.95,.75,1.9,.2],[-.95,-.75,.2,1.5],[.75,-.75,.2,1.5]])B(g,a,.1,b,w,.34,d,'#efe5d6',{k:'marble'});B(g,-.75,.1,-.75,1.5,.22,1.5,'#6fc0dc',{k:'water',ch:0});K(g,0,.1,0,.34,.62,.34,'#efe5d6',{k:'marble'});K(g,0,.72,0,.92,.1,.92,'#efe5d6',{k:'marble'});K(g,0,.82,0,.74,.03,.74,'#6fc0dc',{k:'water',ch:0});K(g,0,.82,0,.18,.34,.18,'#efe5d6');K(g,0,1.16,0,.3,.07,.3,'#efe5d6');
 const c=new THREE.Color('#d8f2fb');emit(g,46,false,(i,T,o)=>{const k=(T*.75+i/46*7)%1,a=i*2.399,hi=i%2,r=hi?.42:.72;o.x=Math.cos(a)*r*k*(hi?1:.95);o.z=Math.sin(a)*r*k*(hi?1:.95);const h=hi?1.25:.84;o.y=h+(hi?1.3:.55)*k-(hi?1.75:1.12)*k*k;o.s=.055+(i%3)*.012;o.c=c});lamp(env,x,.7,z+.9,2.0,'#8fd8ff',.7);lamp(env,x+.9,.7,z,2.0,'#8fd8ff',.7)}
function cart(p,x,z){const g=group(p,x,.05,z,-.25);B(g,-.6,.24,-.32,1.2,.5,.64,'#fff6ee');B(g,-.6,.42,-.33,1.2,.12,.66,'#f4a8b8');B(g,-.64,.74,-.36,1.28,.06,.72,'#8a5a3a',{k:'plankx'});for(const a of [-.36,.36])K(g,a,0,.33,.34,.34,.07,'#3b4048');for(const a of [-.52,.52])K(g,a,.8,0,.05,1.0,.05,'#c98a55');for(let k=0;k<6;k++){B(g,-.78+k*.26,1.8,-.5,.26,.09,1.0,k%2?'#fff6ee':'#7cc0d6');B(g,-.78+k*.26,1.7,.44,.26,.1,.05,k%2?'#fff6ee':'#7cc0d6')}B(g,-.52,1.89,-.3,1.04,.08,.6,'#fff6ee');build('softserve',g,-.3,.8,.12,.42);build('softserve',g,.02,.8,.12,.42);build('shake',g,.34,.8,.1,.36);person(g,0,-.62,0,{apron:'#f4a8b8',hat:'cap',hatC:'#7cc0d6',top:'#fff6ee'})}

/* ---------- traffic ---------- */
const LANES=[{axis:'x',dir:1,c:5.95,line:8.4,n:4},{axis:'x',dir:-1,c:7.55,line:15.1,n:4},{axis:'z',dir:1,c:12.45,line:3.1,n:2},{axis:'z',dir:-1,c:10.95,line:10.2,n:2}];
const CARCOL=['#e8604f','#4aa3c7','#f2c14e','#79b66e','#f3efe6','#e98ab0','#8a6fc4'];
const beamT=()=>tex(64,32,(g)=>{const r=g.createLinearGradient(0,0,64,0);r.addColorStop(0,'rgba(255,225,150,.75)');r.addColorStop(1,'rgba(255,225,150,0)');g.fillStyle=r;g.beginPath();g.moveTo(0,11);g.lineTo(64,0);g.lineTo(64,32);g.lineTo(0,21);g.fill()});
export const beams=[];let bt=null;
function wheel(g,x,z,r){K(g,x,r*.0,z,r*1.5,r*2,.17,'#26262c');K(g,x,r*.25,z,r*2,r*1.5,.17,'#26262c');K(g,x,r*.55,z,r*.9,r*.9,.2,'#d4d6da',{k:'metal'})}
function vehicle(type,col){const g=unit(street);let L,W;const win='#a9d3e2';
 const front=(y,w)=>{for(const s of [-1,1]){B(g,L/2-.02,y,s*w-.09,.05,.12,.18,'#fff4c4',{e:1.95});B(g,-L/2-.03,y,s*w-.09,.05,.12,.18,'#e0402f',{e:1.5})}};
 if(type==='bus'){L=3.1;W=1.04;const r='#d23a2c';for(const x of [-.95,1.0])for(const z of [-1,1])wheel(g,x,z*(W/2-.07),.22);
  B(g,-L/2,.2,-W/2,L,.62,W,r);B(g,-L/2+.02,.82,-W/2+.03,L-.04,.4,W-.06,win,{k:'glass',e:1.5});B(g,-L/2,1.22,-W/2,L,.22,W,r);B(g,-L/2-.005,1.28,-W/2-.01,L+.01,.05,W+.02,'#fff3e2',{ch:0});B(g,-L/2+.02,1.44,-W/2+.03,L-.04,.38,W-.06,win,{k:'glass',e:1.5});B(g,-L/2,1.82,-W/2,L,.1,W,r);B(g,-L/2+.1,1.92,-W/2+.08,L-.2,.05,W-.16,'#f3e6d4');
  for(let i=0;i<=6;i++)for(const y of [.82,1.44])B(g,-L/2+.0+i*(L-.08)/6,y,-W/2,.08,.4,W,r,{ch:0});
  B(g,L/2-.02,.32,-.2,.05,.4,.4,'#3b4048');panel(g,signTex('24 Victoria','#1c1c22','#ffd26a',{w:256,h:56,sq:true}),.8,.18,L/2+.012,1.33,0,Math.PI/2);for(const s of [-1,1])panel(g,signTex('GO BAKE SOMETHING','#fff3e2','#b8433c',{w:512,h:56,sq:true}),1.7,.19,0,.62,s*(W/2+.008),s>0?0:Math.PI);front(.34,.38)}
 else if(type==='van'){L=1.85;W=.9;for(const x of [-.55,.55])for(const z of [-1,1])wheel(g,x,z*(W/2-.05),.19);B(g,-L/2,.18,-W/2,1.3,1.02,W,col);B(g,.37,.18,-W/2,.55,.5,W,col);B(g,.37,.68,-W/2+.03,.38,.38,W-.06,win,{k:'glass'});B(g,.37,1.06,-W/2,.36,.14,W,col);for(const s of [-1,1])panel(g,signTex('MILK & CO',col,'#fff6ee',{w:256,h:100,sq:true}),1.0,.4,-.3,.78,s*(W/2+.006),s>0?0:Math.PI);front(.34,.32);B(g,L/2-.02,.2,-W/2,.05,.1,W,'#d4d6da',{k:'metal'})}
 else{L=1.55;W=.82;const cab=type==='cab',bc=cab?'#25252b':col;for(const x of [-.48,.48])for(const z of [-1,1])wheel(g,x,z*(W/2-.05),.19);
  B(g,-L/2,.18,-W/2,L,.36,W,bc);B(g,-L/2+.06,.54,-W/2+.03,L-.1,.05,W-.06,bc);const cx=cab?-.6:-.5,cw=cab?1.0:.86;B(g,cx,.58,-W/2+.05,cw,cab?.42:.34,W-.1,win,{k:'glass'});const ry=cab?1.0:.92;B(g,cx-.02,ry,-W/2+.04,cw+.04,.09,W-.08,bc);for(const x of [cx-.01,cx+cw/2-.03,cx+cw-.05])B(g,x,.56,-W/2+.04,.06,ry-.54,W-.08,bc,{ch:0});
  if(cab)B(g,cx+cw-.3,ry+.09,-.17,.16,.12,.34,'#ffd34d',{e:.7});else if((pnc++)%2){B(g,cx-.02,ry+.09,-.09,cw+.04,.012,.18,'#fff6ee',{ch:0})}
  for(const x of [-L/2-.03,L/2-.03])B(g,x,.2,-W/2+.03,.06,.08,W-.06,'#d4d6da',{k:'metal'});front(.33,.28)}
 bt=bt||beamT();const b=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.1),new THREE.MeshBasicMaterial({map:bt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,toneMapped:false}));b.rotation.x=-Math.PI/2;b.position.set(L/2+.95,.09,0);g.add(b);beams.push(b);
 g.userData.len=L;return g}
let pnc=0;const cars=[];
function vehicles(){let ci=0;for(const [li,l] of LANES.entries()){const len=l.axis==='x'?SW:SD,Lt=len+4;
 for(let k=0;k<l.n;k++){const type=(li===0&&k===1)||(li===1&&k===2)?'bus':(li===1&&k===0)||(li===2&&k===1)?'cab':(li===0&&k===3)||(li===3&&k===0)?'van':'car';
  const g=vehicle(type,CARCOL[ci++%CARCOL.length]);cars.push({g,lane:l,Lt,len,L:g.userData.len,p:(k+.35+li*.17)*Lt/l.n,v:0,vmax:1.9+rnd()*.5})}}}
const lightState=(axis,t)=>axis==='x'?(t<6?'G':t<7?'A':'R'):(t>=8.2&&t<12.2?'G':t>=12.2&&t<13.2?'A':'R');
let clock=0;
/* a green light only lets you go once the other road's traffic and the people crossing have cleared */
const inBox=(v)=>v.at>-1&&(v.lane.axis==='x'?v.at+v.L/2>10.1&&v.at-v.L/2<13.3:v.at+v.L/2>4.9&&v.at-v.L/2<8.5);
const blocked=axis=>cars.some(v=>v.lane.axis!==axis&&inBox(v))||(axis==='z'&&peds.some(p=>p.x>10&&p.x<13.4));
/* vehicles and people pop out at the edge and pop back in on the other side, always in one piece */
const pop=(o,on,dt)=>{o.pop=Math.max(0,Math.min(1,(o.pop??(on?1:0))+(on?dt:-dt)*4.2));const k=o.pop;return k<=0?0:on?k*k*(3-2*k)+Math.sin(k*Math.PI)*.12:k*k*(3-2*k)};
export function tickTraffic(dt){clock+=dt;const t=clock%14.4;
 for(const v of cars){const l=v.lane;let vt=v.vmax;
  for(const o of cars){if(o===v||o.lane!==l)continue;const d=((o.p-v.p)%v.Lt+v.Lt)%v.Lt-(o.L+v.L)/2;if(d<1.6)vt=Math.min(vt,Math.max(0,d-.35)*1.7)}
  const sl=l.dir>0?l.line+2:l.axis==='x'?SW+2-l.line:SD+2-l.line,dist=sl-(v.p+v.L/2),st=lightState(l.axis,t);
  if(dist>-.1&&dist<3&&(st==='R'||(st==='A'&&dist>.05&&dist/Math.max(v.v,.1)>(l.axis==='x'?7:13.2)-t-.25)||(dist<1.2&&blocked(l.axis))))vt=Math.min(vt,Math.max(0,dist-.05)*1.4);
  v.v+=Math.max(-5*dt,Math.min(1.8*dt,vt-v.v));v.p+=v.v*dt;if(v.p>=v.Lt)v.p-=v.Lt;
  const pos=l.dir>0?v.p-2:v.len+2-v.p,y=.055+Math.sin(clock*22+v.L*9)*.006*Math.min(1,v.v);
  if(l.axis==='x'){v.g.position.set(pos,y,l.c);v.g.rotation.y=l.dir>0?0:Math.PI}else{v.g.position.set(l.c,y,pos);v.g.rotation.y=l.dir>0?-Math.PI/2:Math.PI/2}
  v.at=pos;const k=pop(v,l.dir>0?pos>v.L/2-.1&&pos<v.len-v.L/2+.05:pos<v.len-v.L/2+.1&&pos>v.L/2-.05,dt);v.g.visible=k>.01;v.g.scale.setScalar(Math.max(k,.001))}
 for(const q of tl){const s=lightState(q.axis,t),on=s==='R'?0:s==='A'?1:2;q.ls.forEach((m,i)=>{m[0].visible=i!==on;m[1].visible=i===on;q.glow[i].visible=i===on})}}
const peds=[],still=[];let dog,birds=[];
function people(){for(const [z,dir,n] of [[4.0,1,3],[4.32,-1,3],[8.72,1,2],[8.94,-1,2]])for(let k=0;k<n;k++){const o=[{long:true,dress:true},{hat:'cap',pack:'#4f84a1'},{hat:'bowler',top:'#3f4350',tie:'#e8604f',bag:'#6b4a3a'},{hat:'beanie',scarf:'#e8604f'},{bag:'#fff3e2',bunH:true},{s:.72,pack:'#e8604f'},{}][(peds.length*3+k)%7];peds.push({g:person(street,0,z,0,o),z,dir,x:(k+.3+rnd()*.5)*SW/n,sp:.65+rnd()*.35,ph:rnd()*6,k:o.s?1.3:1})}
 still.push(person(street,3.2,10.15,0,{sit:true,y:.17,long:true}),person(street,16.6,10.15,0,{sit:true,y:.17,hat:'cap'}),person(street,20.35,10.3,Math.PI,{s:.72,hold:a=>build('softserve',a,0,-.36,.1,.34)}));
 const pd=peds[7];dog=unit(street,0,0,0);{const g=dog;K(g,0,.14,0,.16,.16,.36,'#b9783f');K(g,0,.24,.2,.17,.17,.18,'#b9783f');K(g,0,.25,.3,.1,.08,.08,'#f3dcc0');for(const s of [-1,1]){K(g,s*.1,.28,.2,.04,.13,.09,'#7d4c26');for(const b of [-.12,.12])K(g,s*.05,0,b,.05,.15,.05,'#b9783f')}g.tail=unit(g,0,.26,-.18);K(g.tail,0,0,-.04,.05,.16,.05,'#7d4c26')}
 for(const [x,z] of [[6.9,10.7],[7.3,10.95],[7.6,10.6],[8.0,10.85]])birds.push(pigeon(street,x,.09,z,rnd()*6))}
export function tickPeds(dt,T){const t=clock%14.4,walkOk=t<3.2&&!cars.some(v=>v.lane.axis==='z'&&v.at+v.L/2>2.95&&v.at-v.L/2<10.35&&(v.lane.dir>0?v.at+v.L/2>3.2:v.at-v.L/2<10.1));for(const p of peds){let nx=p.x+p.dir*p.sp*dt;const inZ=p.x>10&&p.x<13.4;let go=true;
  if(!inZ&&p.dir>0&&nx>9.9&&p.x<=10&&!walkOk){nx=p.x;go=false}if(!inZ&&p.dir<0&&nx<13.5&&p.x>=13.4&&!walkOk){nx=p.x;go=false}
  p.x=nx;if(p.x>SW+.8)p.x=-.8;if(p.x<-.8)p.x=SW+.8;p.g.position.set(p.x,.05,p.z);{const k=pop(p,p.x>.2&&p.x<SW-.2,dt);p.g.visible=k>.01;p.g.scale.setScalar(p.g.sc*Math.max(k,.001))}p.g.rotation.y=p.dir*Math.PI/2;if(go)walk(p.g,clock+p.ph,p.k);else{p.g.legL&&(p.g.legL.rotation.x=p.g.legR.rotation.x=0);p.g.armL.rotation.x=p.g.armR.rotation.x=0;p.g.head.rotation.y=Math.sin(clock*1.3+p.ph)*.6}p.g.position.y+=.05;p.go=go}
 const d=peds[7];if(dog&&d){dog.position.set(d.x+d.dir*.5,.055+(d.go?Math.abs(Math.sin(clock*11))*.03:0),d.z+.2);dog.visible=d.g.visible;dog.scale.setScalar(Math.max(.001,d.g.scale.x/d.g.sc));dog.rotation.y=d.dir*Math.PI/2;dog.tail.rotation.z=Math.sin(clock*14)*.5}
 still.forEach((g,i)=>{g.head.rotation.y=Math.sin(clock*.6+i*2)*.5});birds.forEach((b,i)=>{b.head.rotation.x=Math.max(0,Math.sin(clock*(3+i*.4)+i*2))*.9;b.rotation.y+=Math.sin(clock*.5+i)*.004})}
export function streetNight(n){beams.forEach(b=>b.material.opacity=n*.6)}
/* for tests: anyone overlapping, or crossing a stop line on red? */
export const audit=()=>{const t=clock%14.4,on=cars.filter(v=>v.pop>.5),r=v=>v.lane.axis==='x'?[v.at-v.L/2,v.lane.c-.45,v.at+v.L/2,v.lane.c+.45]:[v.lane.c-.45,v.at-v.L/2,v.lane.c+.45,v.at+v.L/2];let hit=0,run=0;
 for(let i=0;i<on.length;i++)for(let j=i+1;j<on.length;j++){const a=r(on[i]),b=r(on[j]);if(a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3])hit++}
 for(const v of on){const n=(v.at+v.lane.dir*v.L/2-v.lane.line)*v.lane.dir;if(v.was<=0&&n>0.02&&lightState(v.lane.axis,t)==='R')run++;v.was=n}const ped=peds.filter(p=>p.x>10.2&&p.x<13.2&&on.some(v=>v.lane.axis==='z'&&Math.abs(v.lane.c-p.x)<.5&&Math.abs(v.at-p.z)<v.L/2)).length;return {hit,run,ped,wait:on.filter(v=>v.v<.05).length}};
