/* The curtain of clouds: two banks drift in from the sides, meet, and part again.
   The banks are pictures of the town's own clouds moved by CSS, so they keep gliding while the town behind them is busy. */
const rest=t=>new Promise(r=>setTimeout(r,t)),IN=1050,OUT=1500;
/* photos: canvases with one cloud each, on nothing; shade: the colour of the sky, for the undersides */
export function makeCurtain(photos,shade,calm){
 /* the undersides take on the sky and each cloud drops a shadow on the one behind it, or a pile of them reads as a white wall */
 photos=photos.map(p=>{const W=p.width,H=p.height,a=document.createElement('canvas'),b=document.createElement('canvas');a.width=b.width=W;a.height=b.height=H;const g=a.getContext('2d'),h=b.getContext('2d');g.drawImage(p,0,0);g.globalCompositeOperation='source-atop';const f=g.createLinearGradient(0,H*.3,0,H*.85);f.addColorStop(0,`rgb(${shade} / 0)`);f.addColorStop(1,`rgb(${shade} / .6)`);g.fillStyle=f;g.fillRect(0,0,W,H);
  h.shadowColor=`rgb(${shade} / .6)`;h.shadowBlur=12;h.shadowOffsetY=-9;h.drawImage(a,0,0);return b});
 const el=document.createElement('div');el.id='clouds';el.setAttribute('aria-hidden','true');if(calm)el.classList.add('calm');document.body.append(el);
 let shut=false,size='',seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 /* the colour between the clouds: the average of a photo's solid pixels */
 const tint=(()=>{const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(photos[0],0,0,16,16);const d=g.getImageData(0,0,16,16).data,s=[0,0,0];let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>250){n++;for(let k=0;k<3;k++)s[k]+=d[i+k]}return `rgb(${s.map(v=>Math.round(v/(n||1))).join()})`})();
 /* a bank is a canvas 72% as wide as the screen; its solid part reaches just past the middle (.52) and clouds hide that edge */
 function bank(side,front){const W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,1.5),c=document.createElement('canvas'),g=c.getContext('2d'),w=W*.72+60,base=Math.max(230,Math.min(W*.46,520))*(front?1.35:1);c.width=w*q;c.height=H*q;c.style.width=w+'px';c.className=`bank-${side}${front?' near':''}`;g.scale(q,q);if(side==='r'){g.translate(w,0);g.scale(-1,1)}
  const put=(x,y,s)=>{const p=photos[rnd()*photos.length|0],cw=base*s,ch=cw*p.height/p.width;g.drawImage(p,x-cw/2,y-ch/2,cw,ch)},edge=W*.52;
  if(!front){g.fillStyle=tint;g.fillRect(0,0,edge,H)}
  const row=base*(front?.36:.24);for(let y=-row,i=0;y<H+row*1.5;y+=row,i++){if(front){put(edge*(i%2?.86+.1*rnd():.2+.4*rnd()),y+row*rnd()*.5,.8+.3*rnd());continue}for(let x=-base*(i%2?.1:.35);x<edge-base*.2;x+=base*.55)put(x+base*.1*rnd(),y+row*.4*rnd(),.7+.3*rnd());put(edge-base*.06+base*.1*rnd(),y,.72+.22*rnd())}
  return c}
 function draw(){const s=innerWidth+'x'+innerHeight;if(s===size)return;size=s;el.replaceChildren(...['l','r'].flatMap(k=>[bank(k),bank(k,true)]))}
 const now=()=>{draw();el.classList.add('still','on','shut');void el.offsetWidth;el.classList.remove('still');shut=true};
 return {now,
  async close(){if(shut)return;shut=true;draw();el.classList.add('on');await rest(60);void el.offsetWidth;el.classList.add('shut');await rest(calm?350:IN+120)},
  /* they never come twice, so the pictures are thrown away afterwards */
  open(){if(!shut)return;shut=false;el.classList.add('going');el.classList.remove('shut');setTimeout(()=>{el.querySelectorAll('canvas').forEach(c=>c.width=0);el.replaceChildren();el.className=calm?'calm':'';size=''},calm?400:OUT+100)}}}
