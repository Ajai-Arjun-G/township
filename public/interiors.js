/* Shop and bank interiors. Each one is built the first time you walk in. */
import * as THREE from './lib/three.module.js';
import {B,K,C,S,unit,group,tex,panel,halo,lamp,makeEnv,bake,rnd,shade,mix} from './kit.js';
import {build,person,walk} from './models.js';
import {island,signTex,smoke,emit,plantPot,fit,FONT} from './props.js';
import {chair} from './places.js';
export const IW=9,ID=9,WH=3.7;
export const bankUpd=[],glows=[];
const fmt=n=>Math.round(n).toLocaleString('en-US');

function room({f1,f2,fk='tile',wa,wb,trim,dado,dk='board',side='#b89268'}){const g=new THREE.Group();island(g,IW,ID,{side,deep:3.6});
 for(let x=0;x<IW;x++)for(let z=0;z<ID;z++)B(g,x,0,z,1,.06,1,(x+z)%2?f1:f2,{k:fk,ch:0,cs:false});
 B(g,0,0,0,.3,WH,ID,wb,{k:'plaster',ch:0});B(g,.3,0,0,IW-.3,WH,.3,wa,{k:'plaster',ch:0});
 B(g,-.06,WH,-.06,.42,.17,ID+.12,trim);B(g,.36,WH,-.06,IW-.3,.17,.42,trim);
 B(g,.3,.06,.3,.05,1.0,ID-.3,dado,{k:dk,ch:0});B(g,.35,.06,.3,IW-.35,1.0,.05,dado,{k:dk,ch:0});B(g,.3,1.06,.3,.09,.07,ID-.3,mix(dado,'#ffffff',.4));B(g,.39,1.06,.3,IW-.39,.07,.09,mix(dado,'#ffffff',.4));
 return g}
const stool=(p,x,z,c,h=.78)=>{K(p,x,.06,z,.36,.05,.36,'#aab2bb',{k:'metal'});K(p,x,.11,z,.1,h-.23,.1,'#cfd6dc',{k:'metal'});K(p,x,h-.12,z,.46,.05,.46,'#cfd6dc',{k:'metal'});K(p,x,h-.07,z,.44,.13,.44,c)};
const table=(p,x,z,c='#fff6e6',r=.55)=>{K(p,x,.06,z,.5,.05,.5,'#aab2bb',{k:'metal'});K(p,x,.11,z,.12,.62,.12,'#aab2bb',{k:'metal'});K(p,x,.73,z,r*2,.08,r*2,c);K(p,x,.715,z,r*2+.03,.04,r*2+.03,'#cfd6dc',{k:'metal'})};
function neon(p,env,txt,c,x,y,z,ry,w,h,L){const t=tex(512,Math.round(512*h/w),(g,W,H)=>{g.textAlign='center';g.textBaseline='middle';fit(g,txt,W-60,H*.86);g.shadowColor=c;g.shadowBlur=26;g.fillStyle=c;g.fillText(txt,W/2,H/2);g.shadowBlur=8;g.fillStyle=mix(c,'#ffffff',.72);g.fillText(txt,W/2,H/2)});B(p,x-w/2-.05,y-h/2+.02,.3,w+.1,h-.04,.07,'#3b2636');glows.push(panel(p,t,w,h,x,y,z,ry,{glow:false}));lamp(env,x+(ry?.7:0),y,z+(ry?0:.7),L||3,c,.9)}
function menu(p,x,y,w,h,bg,fg,title,rows){B(p,x-w/2-.07,y-.07,.3,w+.14,h+.14,.09,'#8a5a3a');panel(p,tex(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textBaseline='middle';g.textAlign='center';g.font=`500 ${H*.21}px ${FONT}`;g.fillText(title,W/2,H*.15);g.fillRect(W*.08,H*.27,W*.84,5);rows.forEach((r,i)=>{const y=H*(.38+i*(.6/rows.length));g.font=`500 ${Math.min(H*.17,60)}px ${FONT}`;g.textAlign='left';g.fillText(r[0],W*.08,y);g.textAlign='right';g.fillText(r[1],W*.92,y)})}),w,h,x,y+h/2,.4)}
/* wall lamp: bracket, shade, bulb */
function wallLamp(p,env,x,z,side,c='#e98a58',y=2.75){const g=group(p,x,y,z,side?Math.PI/2:0);K(g,0,0,.06,.16,.24,.1,'#d9a93a',{k:'metal'});B(g,-.03,.08,.08,.06,.06,.34,'#d9a93a',{k:'metal'});K(g,0,-.12,.42,.36,.2,.36,c,{tp:.55});K(g,0,-.17,.42,.18,.06,.18,'#ffe9ae',{e:1.95});halo(g,0,-.16,.45,1.5);lamp(env,x+(side?.55:0),y-.3,z+(side?0:.55),3.6,'#ffbe6a',.95)}
function floorLamp(p,env,x,z,c){K(p,x,.06,z,.34,.05,.34,'#3b4048');K(p,x,.11,z,.06,1.7,.06,'#3b4048');K(p,x,1.75,z,.5,.38,.5,c,{tp:.65,e:1.7});halo(p,x,1.9,z,2);lamp(env,x,1.55,z,3.8,'#ffb95e',1)}
function win(p,env,x,y,z,w,h,side){const g=group(p,x,y,z,side?Math.PI/2:0);B(g,-w/2-.08,-.08,0,w+.16,h+.16,.07,'#fff8ee');B(g,-w/2,0,.03,w,h,.05,'#a9d9ea',{k:'glass',ch:0,e:.1});B(g,-.03,0,.06,.06,h,.04,'#fff8ee',{ch:0});B(g,-w/2,h*.5,.06,w,.05,.04,'#fff8ee',{ch:0});B(g,-w/2-.14,-.16,0,w+.28,.08,.2,'#fff8ee')}
const D={};
/* ---------- Patty & Pop ---------- */
D.diner=()=>{const env=makeEnv(),life=[];const g=room({f1:'#33313c',f2:'#fbf4e4',wa:'#f8e6cf',wb:'#cfe6e4',trim:'#d94f4f',dado:'#dd5a52'});
 B(g,.3,.9,.3,IW-.3,.1,.1,'#e3e8ec',{k:'metal'});B(g,.3,.9,.3,.1,.1,ID-.3,'#e3e8ec',{k:'metal'});
 neon(g,env,'DINER','#ff4f9a',4.75,2.95,.42,0,2.5,.85,4);menu(g,7.75,1.55,1.75,1.25,'#2b2a33','#f8eedb','Today',[['Quick bite','60'],['Burger','100'],['Brunch','200'],['Dining out','300']]);
 K(g,2.35,2.3,.35,.86,.86,.08,'#d94f4f');K(g,2.35,2.37,.4,.72,.72,.05,'#fffaf0');B(g,2.33,2.72,.45,.05,.27,.02,'#3a2430',{ch:0});B(g,2.35,2.7,.45,.2,.05,.02,'#3a2430',{ch:0});
 // back line: grill, milkshake mixer, coffee
 B(g,2.8,.06,.35,2.4,.98,.62,'#cfd6dc',{k:'metal'});B(g,2.9,1.04,.42,1.2,.05,.5,'#33363d');build('cheeseburger',g,3.25,1.09,.66,.28);K(g,3.7,1.09,.66,.24,.05,.24,'#6b3a28');K(g,3.98,1.09,.62,.2,.05,.2,'#6b3a28');smoke(g,3.6,1.15,.66,6,.17,.9);B(g,2.85,2.0,.35,1.35,.36,.6,'#cfd6dc',{k:'metal'});
 B(g,4.4,1.04,.42,.5,.62,.42,'#e8604f');K(g,4.65,1.12,.88,.18,.28,.1,'#fff6ee');B(g,5.25,.06,.35,3.4,.98,.62,'#efe3cf',{k:'board'});B(g,5.2,1.04,.33,3.5,.07,.68,'#fff');for(const [x,c] of [[5.55,'#7ad0c6'],[5.95,'#ffd34d'],[6.35,'#f4a8b8']]){K(g,x,1.11,.62,.24,.34,.24,c);K(g,x,1.45,.62,.12,.07,.12,'#fff')}
 // counter
 B(g,2.6,.06,1.65,5.8,.96,.85,'#d94f4f',{k:'board'});for(const y of [.25,.45,.65])B(g,2.58,y,2.48,5.84,.05,.05,'#e9eef0',{k:'metal'});B(g,2.5,1.02,1.55,6.0,.1,1.05,'#fffaf0',{k:'marble'});B(g,2.5,1.05,2.58,6.0,.05,.04,'#e3e8ec',{k:'metal'});
 for(let i=0;i<5;i++)stool(g,3.1+i*1.15,3.05,i%2?'#59c9bc':'#e8604f');
 build('cheeseburger',g,3.1,1.12,2.15,.42);build('shake',g,3.55,1.12,2.1,.4);build('pie',g,5.45,1.12,2.1,.42,.4);K(g,5.45,1.12,2.1,.0+.5,.4,.5,'#dff1f7',{a:.22,r:.08});build('pancakes',g,6.55,1.12,2.1,.42);
 B(g,7.45,1.12,1.75,.62,.4,.46,'#7ad0c6');B(g,7.52,1.5,1.78,.48,.14,.2,'#cfd6dc',{k:'metal'});for(let i=0;i<6;i++)K(g,7.55+(i%3)*.17,1.36-((i/3)|0)*.12,2.22,.09,.07,.04,'#fff6ee');for(const x of [4.3,6.05])for(const [dx,c] of [[0,'#e23b3b'],[.14,'#ffc93c']]){K(g,x+dx,1.12,2.25,.1,.22,.1,c);K(g,x+dx,1.34,2.25,.05,.07,.05,'#fff')}
 // booths
 for(const z0 of [3.55,6.4]){for(const [z,b] of [[z0,z0],[z0+1.85,z0+2.4]]){B(g,.42,.06,z,2.05,.46,.68,'#d94f4f');B(g,.42,.52,b,2.05,.75,.14,'#c23f3f');for(let i=0;i<5;i++)B(g,.46+i*.4,.6,b+(b===z0?.13:-.03),.36,.6,.04,'#e8756a');B(g,.4,1.27,b-.02,2.1,.06,.18,'#e3e8ec',{k:'metal'})}
  B(g,.5,.72,z0+.78,1.9,.08,.94,'#fffaf0');B(g,.48,.71,z0+.76,1.94,.05,.98,'#cfd6dc',{k:'metal'});B(g,1.3,.06,z0+1.15,.14,.66,.14,'#aab2bb',{k:'metal'});build('fries',g,.95,.8,z0+1.25,.34);build('shake',g,1.35,.8,z0+1.4,.32);build('cheeseburger',g,1.9,.8,z0+1.2,.36)}
 win(g,env,.3,1.65,4.95,2.0,1.35,1);win(g,env,.3,1.65,7.6,2.0,1.35,1);
 // jukebox
 {const j=group(g,.42,.06,1.75);B(j,0,0,0,.72,1.35,1.15,'#6d3a78');B(j,.06,1.35,.12,.6,.22,.91,'#8a4a96');B(j,.12,1.57,.28,.46,.14,.59,'#a65fb0');B(j,.7,.62,.16,.05,.7,.83,'#2a2430');const u=[];['#ff5aa8','#ffd34d','#59d2c2','#7a9bff','#ff8a4f'].forEach((c,i)=>{const q=unit(j,.75,.66,.24+i*.14);K(q,0,0,.05,.03,.62,.1,c,{e:.75,ch:0});u.push(q)});B(j,.7,.16,.2,.05,.32,.75,'#ffd34d');for(let i=0;i<4;i++)B(j,.73,.2+i*.07,.24,.03,.025,.67,'#8a5a1a',{ch:0});lamp(env,1.6,1.0,2.3,2.6,'#ff7ac0',.8);life.push(T=>u.forEach((q,i)=>q.scale.y=.35+.65*Math.abs(Math.sin(T*3.2+i*1.3))));
  const n=['#ff5aa8','#ffd34d','#59d2c2'].map(c=>new THREE.Color(c));emit(g,4,true,(i,T,o)=>{const k=(T*.35+i/4)%1;o.x=1.0+Math.sin(T*2+i)*.12;o.y=1.8+k*1.3;o.z=2.3+Math.cos(T+i*2)*.3;o.s=.1*Math.sin(k*Math.PI);o.r=k*2;o.c=n[i%3]})}
 for(const [x,z,c] of [[5.0,5.4,'#59c9bc'],[7.4,5.3,'#ffd34d'],[6.2,7.6,'#e8756a']]){table(g,x,z);chair(g,x-.92,z,c,Math.PI/2);chair(g,x+.92,z,c,-Math.PI/2)}build('fries',g,5.0,.81,5.4,.34);build('pancakes',g,6.2,.81,7.6,.4);
 wallLamp(g,env,6.45,.3,0,'#59c9bc',2.6);wallLamp(g,env,.3,6.2,1,'#59c9bc');wallLamp(g,env,.3,3.35,1,'#59c9bc');floorLamp(g,env,8.4,3.9,'#ffe3a8');plantPot(g,8.4,8.4,1.05,.06);plantPot(g,.8,.75,.8,.06,'#59c9bc');
 const w=person(g,5.4,1.25,0,{apron:'#fff6ee',top:'#e98ab0',hat:'cap',hatC:'#e98ab0',long:true,s:1.22,y:.06}),a=person(g,4.25,3.1,Math.PI,{sit:true,y:.52,s:1.15,hat:'cap'}),b=person(g,7.7,3.1,Math.PI,{sit:true,y:.52,s:1.15,long:true}),c=person(g,1.35,6.85,0,{sit:true,y:.22,s:1.15}),d=person(g,1.95,8.45,Math.PI,{sit:true,y:.22,s:1.15,long:true}),e=person(g,5.92,5.4,-Math.PI/2,{sit:true,y:.22,s:1.15,hat:'beanie'});
 life.push(T=>{w.position.x=5.2+Math.sin(T*.45)*1.7;const mv=Math.cos(T*.45);w.rotation.y=Math.abs(mv)>.25?Math.sign(mv)*1.2:0;w.armR.rotation.x=-1.4;w.armL.rotation.x=-1.2+Math.sin(T*4)*.15;[a,b,c,d,e].forEach((p,i)=>{p.head.rotation.y=Math.sin(T*.7+i*2)*.35;p.armR.rotation.x=-1.0-Math.max(0,Math.sin(T*1.1+i*1.7))*1.2})});
 bake(g,env,{cell:.16});return {g,env,life,staff:w,spots:[[4.95,1.12,2.2],[5.95,1.12,2.2],[7.4,.81,5.3],[4.75,.81,5.55],[6.45,.81,7.75]]}};
/* ---------- Bun Rush ---------- */
D.burger=()=>{const env=makeEnv(),life=[];const g=room({f1:'#f8e4b8',f2:'#eec585',wa:'#ffcf57',wb:'#ffdf8f',trim:'#d6382f',dado:'#d6382f',side:'#c59a60'});
 for(let i=0;i<22;i++){B(g,.35+i*.4,1.13,.3,.2,.12,.03,'#fff3d6',{ch:0});B(g,.3,1.13,.45+i*.4,.03,.12,.2,'#fff3d6',{ch:0})}
 neon(g,env,'BUN RUSH','#ff3b30',4.7,3.2,.42,0,3.2,.72,4);
 [['Burger feast','300','combo'],['Nuggets','60','nuggets'],['Soft serve','30','softserve']].forEach((m,i)=>{const x=2.2+i*2.35;B(g,x-1.05,1.62,.3,2.1,1.12,.12,'#2b2a33');panel(g,tex(384,192,(c,W,H)=>{c.fillStyle='#fff3d6';c.fillRect(0,0,W,H);c.fillStyle='#d6382f';c.fillRect(0,0,W,56);c.fillStyle='#fff';c.textAlign='left';c.textBaseline='middle';c.font=`500 48px ${FONT}`;c.fillText(m[0],16,30);c.fillStyle='#2b2a33';c.font=`500 116px ${FONT}`;c.fillText(m[1],20,126)}),1.96,.98,x,2.18,.427);build(m[2],g,x+.5,1.74,.58,.55);lamp(env,x,2.1,1.0,2.0,'#ffe0a0',.6)});
 // kitchen line
 B(g,.6,.06,.35,2.5,.98,.6,'#cfd6dc',{k:'metal'});for(const x of [.85,1.55,2.25]){B(g,x,1.0,.42,.55,.08,.44,'#33363d');for(let i=0;i<4;i++)K(g,x+.1+i*.12,1.04,.62,.07,.12+(i%2)*.05,.2,'#ffcf4a')}smoke(g,1.9,1.2,.62,7,.18,1);
 B(g,6.6,.06,.35,1.95,.98,.6,'#cfd6dc',{k:'metal'});B(g,7.0,1.04,.4,.85,1.0,.5,'#fff6ee');B(g,7.08,1.5,.9,.69,.42,.03,'#f4a8b8');for(const x of [7.25,7.6])K(g,x,1.32,.93,.08,.18,.08,'#3b4048');
 // counter with tills
 B(g,1.0,.06,1.6,7.2,.94,.9,'#d6382f',{k:'board'});B(g,1.0,.42,2.5,7.2,.2,.04,'#ffd34d');B(g,.9,1.0,1.5,7.4,.1,1.1,'#fff6dc',{k:'marble'});
 for(const x of [2.2,4.6,7.0]){B(g,x,1.1,1.75,.6,.08,.44,'#3b4048');B(g,x+.03,1.18,1.88,.54,.42,.1,'#3b4048');B(g,x+.08,1.23,1.86,.44,.3,.02,'#7fd8f0',{e:.6,ch:0});B(g,x+.06,1.22,1.975,.48,.33,.02,'#ffd34d',{e:.35,ch:0})}
 build('combo',g,3.6,1.1,2.1,.62);build('softserve',g,5.75,1.1,2.1,.42);build('nuggets',g,6.3,1.1,2.1,.4);
 // kiosks
 for(const x of [1.7,2.95]){B(g,x,.06,3.75,.72,.12,.5,'#8a2a24');B(g,x+.2,.18,3.85,.32,.6,.3,'#fff6ee');B(g,x,.78,3.85,.72,1.25,.24,'#fff6ee');B(g,x+.07,.95,4.09,.58,1.0,.02,'#2b2a33');panel(g,tex(128,220,(c)=>{c.fillStyle='#8fe0f2';c.fillRect(0,0,128,220);c.fillStyle='#d6382f';c.fillRect(0,0,128,44);c.fillStyle='#fff';c.font=`500 34px ${FONT}`;c.textAlign='center';c.fillText('ORDER',64,34);['#ffd34d','#fff6ee','#fff6ee','#f4a8b8','#fff6ee','#ffd34d'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(10+(i%2)*57,56+((i/2)|0)*53,50,46)})}),.54,.95,x+.36,1.45,4.115);lamp(env,x+.36,1.4,4.7,1.8,'#a8ecff',.8)}
 for(const [x,z] of [[4.75,5.0],[7.3,5.0],[2.6,7.1],[5.4,7.6]]){table(g,x,z,'#fff6dc',.56);for(const [a,b] of [[-.86,0],[.86,0],[0,.86]])stool(g,x+a,z+b,(a>0)?'#ffc93c':'#e8604f',.56)}
 build('combo',g,4.75,.81,5.0,.5);build('fries',g,2.6,.81,7.1,.36);
 // wall burger mascot in voxels
 {const m=unit(g,.36,2.35,6.2,Math.PI/2);build('cheeseburger',m,0,-.62,.32,1.35);for(const s of [-1,1]){K(m,s*.2,.3,.93,.12,.2,.03,'#3a2430');K(m,s*.17,.4,.95,.05,.07,.02,'#fff')}life.push(T=>m.rotation.z=Math.sin(T*1.6)*.08)}
 win(g,env,.3,1.6,3.6,1.7,1.4,1);B(g,.42,.06,8.0,.6,1.0,.7,'#8a5a3a',{k:'board'});B(g,1.0,.6,8.1,.04,.26,.5,'#2b2a33');wallLamp(g,env,.3,4.95,1,'#d6382f',2.9);wallLamp(g,env,.3,7.75,1,'#d6382f',2.9);wallLamp(g,env,8.7,.3,0,'#d6382f',2.9);plantPot(g,8.4,8.4,1.05,.06);floorLamp(g,env,8.4,3.4,'#ffe3a8');
 const w=[2.5,4.9,7.3].map((x,i)=>person(g,x,1.2,0,{hat:'cap',hatC:'#d6382f',top:'#ffc93c',apron:'#d6382f',s:1.22,y:.06})),q=person(g,4.4,3.3,Math.PI,{s:1.18,y:.06,pack:'#4f84a1'}),k=person(g,2.95+.36,4.9,Math.PI,{s:1.18,y:.06,long:true}),a=person(g,3.89,5.0,Math.PI/2,{sit:true,y:.28,s:1.15}),b=person(g,5.61,5.0,-Math.PI/2,{sit:true,y:.28,s:1.0,hat:'cap'}),c=person(g,2.6,7.96,Math.PI,{sit:true,y:.28,s:1.15,long:true});
 life.push(T=>{w.forEach((p,i)=>{p.armR.rotation.x=-1.2+Math.sin(T*5+i)*.3;p.armL.rotation.x=-1.1;p.head.rotation.y=Math.sin(T*.9+i*2)*.4});k.armR.rotation.x=-1.6+Math.sin(T*3)*.2;q.head.rotation.x=-.2;[a,b,c].forEach((p,i)=>{p.armR.rotation.x=-1.0-Math.max(0,Math.sin(T*1.4+i*2))*1.2;p.head.rotation.y=Math.sin(T*.6+i)*.3})});
 bake(g,env,{cell:.16});return {g,env,life,staff:w[1],spots:[[5.25,1.1,2.25],[4.15,1.1,2.25],[7.3,.81,5.0],[5.4,.81,7.6],[7.95,1.1,2.1]]}};
/* ---------- Crumb & Kettle ---------- */
D.bakery=()=>{const env=makeEnv(),life=[];const g=room({f1:'#fdf0ea',f2:'#f1c9c4',wa:'#f7dbe0',wb:'#d8ebe3',trim:'#d97f97',dado:'#fff8ef',side:'#c9a08c'});
 menu(g,1.75,1.5,2.0,1.35,'#2f3a36','#fff6ee','Fresh today',[['Croissant','30'],['Coffee, cake','80'],['Whole cake','200']]);neon(g,env,'Crumb & Kettle','#ff6f92',6.1,3.25,.42,0,3.7,.62,4);
 for(const y of [1.35,2.05]){B(g,3.9,y,.3,4.6,.09,.62,'#c98a55',{k:'plankx'});for(const x of [4.1,6.1,8.2])B(g,x,y-.22,.3,.08,.22,.45,'#8a5a3a')}for(let i=0;i<5;i++)build('loaf',g,4.35+i*.86,1.44,.62,.72);for(let i=0;i<4;i++){K(g,4.35+i*1.12,2.14,.6,.52,.24,.4,'#b9783f',{k:'straw'});for(let j=0;j<4;j++)K(g,4.2+i*1.12+j*.1,2.3,.6,.09,.42+(j%2)*.1,.12,'#d9954a')}
 // glass counter
 B(g,1.4,.06,1.75,5.4,.5,1.0,'#fff8ef',{k:'board'});B(g,1.4,.36,2.75,5.4,.06,.04,'#ee9fb2');B(g,1.45,.56,1.8,5.3,.04,.9,'#fffaf5');B(g,1.45,.98,1.85,5.3,.03,.7,'#e8f4f8',{a:.5});B(g,1.42,.56,2.68,5.36,.82,.03,'#d9f0f7',{a:.24,r:.06,ch:0});B(g,6.75,.56,1.78,.03,.82,.92,'#d9f0f7',{a:.24,r:.06,ch:0});B(g,1.35,1.38,1.7,5.5,.09,1.1,'#ee9fb2');B(g,1.35,1.47,1.7,5.5,.03,1.1,'#fffaf5',{k:'marble'});
 for(let i=0;i<6;i++){build(['croissant','tart','bun','croissant','tart','bun'][i],g,1.9+i*.88,.6,2.32,.44);build(['cake','bun','tart','cake','croissant','cake'][i],g,1.9+i*.88,1.01,2.28,.32)}lamp(env,2.8,1.2,3.0,2.2,'#ffe0b0',.9);lamp(env,5.3,1.2,3.0,2.2,'#ffe0b0',.9);
 B(g,1.55,1.5,1.95,.62,.42,.46,'#7ab8a8');K(g,2.9,1.5,2.2,.56,.05,.56,'#fff');build('cake',g,2.9,1.52,2.2,.6);build('chai',g,4.0,1.5,2.35,.3);build('chai',g,4.4,1.5,2.35,.3);
 // big kettle on its stand
 B(g,7.3,.06,1.6,1.15,.9,1.1,'#7ab8a8',{k:'board'});B(g,7.22,.96,1.52,1.3,.08,1.26,'#fffaf5',{k:'marble'});{const u=group(g,7.85,1.04,2.15);K(u,0,0,0,.74,.56,.74,'#4f84a1');K(u,0,.56,0,.6,.1,.6,'#4f84a1');K(u,0,.66,0,.2,.12,.2,'#f2c14e');K(u,.46,.2,0,.24,.14,.14,'#4f84a1');K(u,.6,.32,0,.12,.2,.12,'#4f84a1');for(const s of [-1,1])K(u,s*.24,.62,0,.07,.34,.07,'#8a5a3a');K(u,0,.96,0,.55,.07,.09,'#8a5a3a')}smoke(g,8.45,1.6,2.15,7,.17,.8);
 // brick oven
 for(let i=0;i<4;i++)B(g,.35,.06+[0,1.35,1.65,1.9][i],4.7+[0,.12,.32,.6][i],[1.45,1.3,1.05,.75][i],[1.35,.3,.25,1.65][i],[2.3,2.06,1.66,1.1][i],'#b8674a',{k:'brick',ch:0});B(g,1.78,.55,5.2,.06,.82,1.3,'#2b1a18',{ch:0});for(const [z,h] of [[5.08,.9],[6.5,.9]])B(g,1.78,.5,z,.12,h,.14,'#e6d2b4',{k:'stone'});B(g,1.78,1.36,5.05,.12,.16,1.6,'#e6d2b4',{k:'stone'});B(g,1.75,.46,5.0,.3,.09,1.7,'#e6d2b4',{k:'stone'});
 {const f=[];for(let i=0;i<5;i++){const u=unit(g,1.86,.57,5.42+i*.22);K(u,0,0,0,.05,.34+(i%2)*.16,.18,i%2?'#ffb03b':'#ff7a35',{e:1,ch:0});K(u,.02,0,0,.05,.2,.1,'#ffe27a',{e:1,ch:0});f.push(u)}life.push(T=>f.forEach((u,i)=>u.scale.y=.6+.55*Math.abs(Math.sin(T*(6+i)+i*2))));lamp(env,2.3,.9,5.85,3.6,'#ff8a3c',1.3);const sp=new THREE.Color('#ffb35a');emit(g,8,true,(i,T,o)=>{const k=(T*.6+i/8)%1;o.x=1.95+k*.5;o.z=5.4+((i*37)%10)/10;o.y=.7+k*1.1;o.s=.05*(1-k);o.c=sp})}
 for(const [x,z,c] of [[4.2,5.0,'#ee9fb2'],[7.0,5.2,'#9ccdbd'],[3.3,7.7,'#9ccdbd'],[6.1,7.8,'#ee9fb2']]){table(g,x,z,'#fffaf5',.55);chair(g,x-.92,z,c,Math.PI/2);chair(g,x+.92,z,c,-Math.PI/2);K(g,x+.3,.81,z-.3,.12,.2,.12,'#7ab8a8');K(g,x+.3,1.0,z-.3,.16,.14,.16,'#ffd34d');K(g,x+.24,1.05,z-.24,.1,.12,.1,'#e8607a')}build('chai',g,4.0,.81,5.1,.38);build('tart',g,7.0,.81,5.35,.38);build('bun',g,3.1,.81,7.8,.38);
 win(g,env,.3,1.6,2.6,2.0,1.45,1);wallLamp(g,env,.3,8.1,1,'#d97f97');wallLamp(g,env,3.35,.3,0,'#d97f97',2.75);wallLamp(g,env,8.75,.3,0,'#d97f97',2.75);floorLamp(g,env,8.4,3.9,'#ffe0c8');plantPot(g,8.4,8.4,1.05,.06,'#7ab8a8');plantPot(g,.8,.8,.85,.06,'#ee9fb2');
 const w=person(g,3.6,1.3,0,{hat:'chef',apron:'#ee9fb2',top:'#fffaf5',s:1.22,y:.06}),bk=person(g,2.75,5.2,-Math.PI/2,{hat:'chef',apron:'#fffaf5',top:'#7ab8a8',s:1.22,y:.06,hold:a=>{K(a,0,-.36,.4,.06,.05,1.0,'#8a5a3a');K(a,0,-.36,.95,.3,.04,.3,'#c98a55')}}),q=person(g,5.4,3.5,Math.PI,{s:1.18,y:.06,long:true,dress:true,bag:'#ffd34d'}),a=person(g,5.12,5.0,-Math.PI/2,{sit:true,y:.22,s:1.15}),b=person(g,2.38,7.7,Math.PI/2,{sit:true,y:.22,s:1.15,bunH:true}),c=person(g,7.92,5.2,-Math.PI/2,{sit:true,y:.22,s:1.15,scarf:'#e8604f'});
 life.push(T=>{w.position.x=4+Math.sin(T*.4)*1.7;w.armR.rotation.x=-1.3+Math.sin(T*4)*.2;w.armL.rotation.x=-1.2;const k=Math.sin(T*.9);bk.position.x=2.95+k*.22;bk.armR.rotation.x=-1.0;bk.armL.rotation.x=-1.0;q.head.rotation.y=Math.sin(T*.8)*.4;[a,b,c].forEach((p,i)=>{p.armR.rotation.x=-1.0-Math.max(0,Math.sin(T*1.1+i*2))*1.2;p.head.rotation.y=Math.sin(T*.6+i)*.3})});
 bake(g,env,{cell:.16});return {g,env,life,staff:w,spots:[[5.3,1.5,2.35],[6.1,1.5,2.35],[6.1,.81,7.8],[4.4,.81,4.85],[6.7,.81,5.1]]}};
/* ---------- The bank vault ---------- */
D.bank=st=>{const env=makeEnv(),life=[];const g=room({f1:'#eee9dc',f2:'#d5d8cc',fk:'marble',wa:'#dfe6da',wb:'#cbd6c8',trim:'#d0a544',dado:'#8a5f42',side:'#a99f8d'});
 const S1='#8fa1b4',S2='#728499',DK='#2c3542';
 const bill=(p,x,y,z)=>{B(p,x,y,z,.62,.135,.36,'#5fbf6c',{ch:.01});B(p,x+.25,y,z-.004,.12,.139,.368,'#f3ecc0',{ch:0})};
 const label=(x,w,fn,c)=>{const t=tex(512,112,()=>{});B(g,x-.02,3.1,.3,w+.04,.52,.1,'#d0a544',{k:'metal'});panel(g,t,w-.1,(w-.1)*112/512,x+w/2,3.36,.41);const draw=()=>{const q=t.image.getContext('2d');q.fillStyle=DK;q.fillRect(0,0,512,112);q.fillStyle=c;q.textAlign='center';q.textBaseline='middle';fit(q,fn(),480,92);q.fillText(fn(),256,60);t.needsUpdate=true};draw();bankUpd.push(draw)};
 const d=.95,h=2.95,sh=[.12,.85,1.58,2.31];
 function locker(x,w,kind){B(g,x,.06,.3,w,.12,d,S2);B(g,x,h-.12,.3,w,.12,d,S1);B(g,x,.06,.3,.12,h-.06,d,S1);B(g,x+w-.12,.06,.3,.12,h-.06,d,S1);B(g,x+.12,.12,.3,w-.24,h-.24,.06,DK,{ch:0});for(let i=1;i<4;i++)B(g,x+.12,sh[i],.3,w-.24,.07,d-.06,S2,{ch:0});B(g,x+.12,h-.17,1.15,w-.24,.05,.06,'#fff3c9',{e:1.6,ch:0});
  const n=Math.floor((w-.24)/.72),slots=[];for(let i=0;i<4;i++)for(let r=0;r<2;r++)for(let c=0;c<n;c++){const u=unit(g,x+.2+c*.72,sh[i]+.07,.42+r*.42);if(kind==='cash')for(let k=0;k<4;k++)bill(u,0,k*.14,0);else{const cl=['#e98a78','#8fbf7a','#7aa6bd','#f2c14e'][(i+c+r)%4];B(u,.05,0,-.04,.48,.42,.42,cl);B(u,.03,.34,-.06,.52,.12,.46,mix(cl,'#ffffff',.25));B(u,.24,0,-.07,.1,.48,.48,'#fff6ee');K(u,.29,.46,.17,.2,.08,.1,'#fff6ee')}slots.push(u)}lamp(env,x+w/2,2.6,1.6,2.6,'#ffe2a8',.9);return slots}
 function doors(x,w,open){for(const s of [0,1]){const D=group(g,s?x+w:x,0,.3+d,open?(s?1.75:-1.75):0),L=w/2;B(D,s?-L:0,.1,0,L-.01,h-.14,.09,S1);B(D,s?-L+.1:.1,.25,.09,L-.21,1.15,.02,S2);B(D,s?-L+.1:.1,1.6,.09,L-.21,1.15,.02,S2);B(D,s?-L+.06:L-.14,1.2,.1,.08,.5,.07,'#e0b850',{k:'metal'});for(const y of [.2,1.45,2.7])K(D,s?-L+.05:L-.05,y,.1,.05,.05,.03,'#e0b850',{ch:0})}}
 const cash=locker(1.0,2.5,'cash'),gifts=locker(3.8,2.5,'gift');doors(1.0,2.5,true);doors(3.8,2.5,true);
 B(g,6.6,.06,.3,1.9,h-.06,d,S2);doors(6.6,1.9,false);{const u=unit(g,7.55,1.75,1.42);K(u,0,-.3,0,.6,.6,.1,'#e0b850',{k:'metal'});K(u,0,-.09,.06,.18,.18,.1,'#b8862f',{k:'metal'});K(u,0,-.36,.05,.08,.72,.05,'#f2d27a',{k:'metal'});K(u,0,-.04,.05,.72,.08,.05,'#f2d27a',{k:'metal'});life.push(T=>u.rotation.z=Math.round(Math.sin(T*.5)*6)*.26)}
 label(1.0,2.5,()=>'SAVED '+fmt(st.saved),'#8fe8a0');label(3.8,2.5,()=>'ON FRIENDS '+fmt(st.owed),'#ffb08a');label(6.6,1.9,()=>'NEXT MONTH','#f8dc8a');
 bankUpd.push(()=>{const n=Math.ceil(24*Math.min(1,st.saved/st.pool)-.2),m=Math.ceil(24*Math.min(1,Math.max(0,st.owed)/st.pool)-.2);cash.forEach((s,i)=>s.visible=i<n);gifts.forEach((s,i)=>s.visible=i<m)});
 // round vault door, made of steps
 {const v=group(g,.3,1.9,6.1,Math.PI/2);K(v,0,-1.65,.05,3.3,3.3,.1,S2);const R=(r,z,t,c,o)=>{for(const [a,b] of [[1,.42],[.92,.7],[.7,.92],[.42,1]])K(v,0,-r*b,z,r*2*a,r*2*b,t,c,o)};R(1.45,.12,.12,DK);R(1.32,.22,.22,'#a9b7c6',{k:'metal'});R(1.05,.36,.1,'#c6d0da',{k:'metal'});R(.5,.44,.08,S2);for(let i=0;i<12;i++){const a=i*Math.PI/6;K(v,Math.cos(a)*1.17,Math.sin(a)*1.17-.05,.36,.12,.12,.09,'#e0b850',{k:'metal'})}
  const w=unit(v,0,0,.56);for(let i=0;i<3;i++)K(w,0,-.62,0,.1,1.24,.08,'#e0b850',{k:'metal'}).rotation.z=0;const w2=unit(w,0,0,0);w2.rotation.z=Math.PI/3;K(w2,0,-.62,0,.1,1.24,.08,'#e0b850',{k:'metal'});const w3=unit(w,0,0,0);w3.rotation.z=-Math.PI/3;K(w3,0,-.62,0,.1,1.24,.08,'#e0b850',{k:'metal'});K(w,0,-.17,.04,.34,.34,.12,'#f2d27a',{k:'metal'});life.push(T=>w.rotation.z=Math.sin(T*.35)*1.6)}
 // pallets
 for(const [x,z,n] of [[2.3,4.6,7],[4.5,6.5,3]]){for(const k of [0,.55,1.1])B(g,x,.06,z+k,1.6,.08,.18,'#8a5a3a');B(g,x,.14,z,1.6,.06,1.3,'#b08a58',{k:'plankx'});for(let i=0;i<n;i++)for(let cx=0;cx<2;cx++)for(let rz=0;rz<3;rz++)bill(g,x+.13+cx*.7+(i%2)*.02,.2+i*.138,z+.08+rz*.4)}
 // gold in a glass case
 B(g,6.3,.06,4.75,1.9,.28,1.4,'#8a5f42',{k:'board'});for(let i=0;i<4;i++)for(let j=0;j<3;j++)for(let y=0;y<3-(j===0?0:0);y++)if(y<2||(i+j)%2===0)B(g,6.44+i*.42,.36+y*.3,4.87+j*.41,.36,.27,.34,(i+j+y)%2?'#f7c244':'#eeb02c',{m:.4,r:.3});B(g,6.32,.34,4.77,1.86,1.2,1.36,'#d9f0f7',{a:.22,r:.05,ch:0});for(const [a,b,w,d] of [[6.28,4.73,1.94,.08],[6.28,6.09,1.94,.08],[6.28,4.73,.08,1.44],[8.14,4.73,.08,1.44]])B(g,a,1.54,b,w,.07,d,'#d0a544',{k:'metal'});for(const a of [6.28,8.14])for(const b of [4.73,6.09])B(g,a,.34,b,.08,1.2,.08,'#d0a544',{k:'metal'});lamp(env,7.25,1.2,6.6,2.2,'#ffd87a',.7);
 const gl=new THREE.Color('#fff6c8');emit(g,8,true,(i,T,o)=>{const k=(T*.6+i*.37)%1,a=((i*7+Math.floor(T*.6+i*.37)*5)%12);o.x=6.5+(a%4)*.45;o.z=4.9+((a/4)|0)*.42+.2;o.y=1.0+(a%3)*.12;o.s=.09*Math.sin(k*Math.PI);o.r=k*3;o.c=gl});
 // teller desk
 B(g,6.4,.06,7.2,2.0,.95,.62,'#8a5f42',{k:'board'});B(g,6.3,1.01,7.12,2.2,.08,.78,'#fffaf0',{k:'marble'});B(g,6.5,1.09,7.3,.5,.05,.34,'#3c5a4c');K(g,8.05,1.09,7.5,.1,.3,.1,'#d0a544',{k:'metal'});K(g,8.05,1.36,7.5,.34,.14,.2,'#3c8a5c',{e:.35});lamp(env,8.0,1.5,7.9,2.4,'#bff0c8',.7);for(let i=0;i<4;i++)K(g,7.3,1.09+i*.07,7.45,.24,.065,.24,'#f2b632',{m:.3,r:.4});
 for(const [x,z] of [[4.2,4.3],[5.6,4.3]]){K(g,x,.06,z,.3,.06,.3,'#d0a544',{k:'metal'});K(g,x,.12,z,.08,.75,.08,'#d0a544',{k:'metal'});K(g,x,.87,z,.15,.12,.15,'#f2d27a',{k:'metal'})}B(g,4.24,.7,4.27,1.32,.08,.06,'#b8433c');
 B(g,3.7,.06,5.6,.0001+1.2,.012,.0001+.6,'#c25a50',{ch:0,nv:true});
 wallLamp(g,env,.3,3.4,1,'#3c8a5c');wallLamp(g,env,.3,8.4,1,'#3c8a5c');floorLamp(g,env,8.45,2.4,'#ffe3a8');plantPot(g,.85,8.5,.95,.06,'#d0a544');build('gift',g,2.8,.06,7.6,.6,.3);build('gift',g,3.5,.06,8.1,.45,-.2);
 const w=person(g,7.4,6.85,0,{top:'#3f4350',tie:'#e8604f',s:1.22,y:.06,long:true}),k=person(g,3.7,3.6,.5,{hat:'cap',hatC:'#2f3e5c',top:'#3f5276',pants:'#2f3e5c',tie:'#f2c14e',s:1.22,y:.06});
 life.push(T=>{w.armR.rotation.x=-1.2+Math.sin(T*6)*.12;w.armL.rotation.x=-1.1;w.head.rotation.x=.2;k.head.rotation.y=Math.sin(T*.8)*.8;k.armR.rotation.x=Math.max(0,Math.sin(T*.4)-.8)*-12});
 bake(g,env,{cell:.16});bankUpd.forEach(f=>f());return {g,env,life,staff:w,spots:[]}};
const built={};export const isBuilt=id=>built[id];
export function interior(id,st,scene,pos){if(built[id])return built[id];const it=D[id](st);it.root=new THREE.Group();it.root.position.copy(pos);it.g.position.set(-IW/2,0,-ID/2);it.root.add(it.g);it.pos=pos.clone();it.pos.y=.8;scene.add(it.root);built[id]=it;return it}
export const allInteriors=()=>Object.values(built);
