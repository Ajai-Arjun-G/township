/* New Year over the town: rockets go up, burst, and their sparks settle into the new year's number. Then they rain down.
   Drawn on a picture of its own, between the town and the panels, in the same coarse pixels as the sky.
   makeShow(year,calm) gives {tick(dt),skip(),done()}. With calm there are no rockets: the words stand still for a moment. */
const COL=['#ffd34d','#ff8f7a','#8fe19a','#8fd3ff','#e7a8ff','#fff6ee'],INK='#4a2f3c',END=8.6,FORM=2.1,FALL=7;
const ease=k=>1-Math.pow(1-k,3),part=(t,a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
/* the pixels of a word, from the letters of the page */
function pixels(word,size){const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});g.font=`${size}px "Jersey 15"`;const W=c.width=Math.ceil(g.measureText(word).width)+2,H=c.height=size+2;g.font=`${size}px "Jersey 15"`;g.textBaseline='alphabetic';g.fillText(word,1,Math.round(size*.8));
 const d=g.getImageData(0,0,W,H).data,out=[];let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>127){out.push([x,y]);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return {p:out.map(([x,y])=>[x-x0,y-y0]),w:x1-x0+1,h:y1-y0+1}}
export function makeShow(year,calm){
 const el=document.createElement('canvas');el.id='party';el.setAttribute('role','img');el.setAttribute('aria-label',`Happy New Year ${year}`);document.querySelector('#gl').after(el);const g=el.getContext('2d');
 let W,H,px,t=0,over=false,sparks=[],free=[],lag=0;const rockets=[];
 function size(){px=Math.max(3,Math.round(Math.min(innerWidth/150,innerHeight/110)));W=el.width=Math.ceil(innerWidth/px);H=el.height=Math.ceil(innerHeight/px);
  const num=pixels(String(year),15),words=pixels('HAPPY NEW YEAR',15),k=Math.max(1,Math.min(4,Math.floor(W*.8/num.w),Math.floor(H*.27/num.h))),kw=Math.max(1,Math.min(Math.max(1,k-2),Math.floor(W*.9/words.w))),top=Math.round(H*.13),ny=top+words.h*kw+Math.round(4+k*2);
  const old=sparks;sparks=[];const add=(f,z,y0,col,b)=>f.p.forEach(([x,y])=>sparks.push({x:Math.round((W-f.w*z)/2)+x*z,y:y0+y*z,z,c:col(x/f.w),b:b(x/f.w),a:Math.random()*6.28,s:.3+Math.random()*.7,d:Math.random()*.35,v:Math.random()}));
  add(words,kw,top,()=>'#fff6ee',()=>1);add(num,k,ny,x=>COL[Math.min(3,x*4|0)],x=>x<.5?0:2);old.forEach((o,i)=>{if(sparks[i])Object.assign(sparks[i],{a:o.a,s:o.s,d:o.d})});
  rockets.splice(0,9,{x:W*.27,y:ny+num.h*k*.5,at:.15,hit:1.05,c:COL[1]},{x:W*.5,y:top+words.h,at:.65,hit:1.5,c:COL[5]},{x:W*.73,y:ny+num.h*k*.5,at:.35,hit:1.25,c:COL[2]})}
 size();addEventListener('resize',size);
 const dot=(x,y,z,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),z,z)};
 /* more bursts left and right while the number stands */
 const more=[[.14,.3,2.9],[.87,.24,3.4],[.1,.62,4.1],[.9,.6,4.5],[.2,.2,5.3],[.82,.42,5.8]].map(([x,y,at],i)=>({x,y,at,c:COL[i%COL.length]}));
 function boom(x,y,c,n=34){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.2,v=(i%3?1:.55)*(20+Math.random()*9);free.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.9+Math.random()*.6,t:0,c:i%3?c:'#fff6ee'})}}
 function draw(dt){g.clearRect(0,0,W,H);
  if(calm){g.globalAlpha=Math.min(1,part(t,0,.3),1-part(t,4.6,5));sparks.forEach(s=>dot(s.x+1,s.y+1,s.z,INK));sparks.forEach(s=>dot(s.x,s.y,s.z,s.c));g.globalAlpha=1;return}
  for(const r of rockets){if(t>r.at&&t<r.hit){const k=ease(part(t,r.at,r.hit)),y=H+(r.y-H)*k;for(let i=0;i<7;i++)dot(r.x+Math.sin((t+i)*23)*(i>2?1:0),y+i*2,i<2?2:1,i<2?'#fff6ee':i<5?r.c:'#ffb03b')}else if(t>=r.hit&&!r.did){r.did=true;boom(r.x,r.y,r.c,40)}}
  for(const m of more)if(t>m.at&&t<FALL&&!m.did){m.did=true;boom(m.x*W,m.y*H,m.c)}
  for(let i=free.length-1;i>=0;i--){const f=free[i];f.t+=dt;if(f.t>f.l){free.splice(i,1);continue}f.vx*=1-1.5*dt;f.vy=f.vy*(1-1.5*dt)+13*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.t>f.l*.6&&(t*16+i&1))continue;dot(f.x,f.y,f.t<f.l*.45?2:1,f.c)}
  const back=[],front=[];for(const s of sparks){const r=rockets[s.b],u=t-r.hit;if(u<0)continue;let x,y,z=s.z;
   if(t<FALL){const k=ease(part(u,.25+s.d,FORM-.3)),o=ease(part(u,0,.8)),R=Math.min(W,H)*.34*s.s;const bx=r.x+Math.cos(s.a)*R*o,by=r.y+Math.sin(s.a)*R*o*.8+u*u*2;x=bx+(s.x-bx)*k;y=by+(s.y-by)*k;if(k<1)z=Math.max(1,s.z-1);if(k===1)back.push([x+1,y+1,z])}
   else{const q=t-FALL-s.d;x=s.x+(q>0?Math.sin(s.a)*7*q:0);y=s.y+(q>0?q*q*70*(.5+s.v):0);if(t>FALL+.9&&(t*14+s.a*9&1))continue;z=Math.max(1,s.z-(q>.3?1:0))}
   front.push([x,y,z,t<FALL&&Math.sin(t*3+s.a*40)>.965?'#ffffff':s.c])}
  for(const b of back)dot(b[0],b[1],b[2],INK);for(const f of front)dot(...f)}
 const end=()=>calm?5:END;
 function tick(dt){if(over)return;t+=dt;draw(dt);if(t>=end()){over=true;removeEventListener('resize',size);el.remove()}}
 /* a tap lets the number fall at once; a second one ends it */
 return {tick,skip(){t=calm||t>=FALL?end():FALL},done:()=>over,night:()=>t<(calm?4.4:FALL+.2)}}
