/* The curtain of clouds: one bank of the town's own clouds drifts across the screen, waits while the town gets ready,
   and drifts on the same way. The way is picked at random, never the same twice in a row.
   The bank is a picture moved by CSS, so it keeps gliding while the town behind it is busy. */
const rest=t=>new Promise(r=>setTimeout(r,t)),IN=1250,OUT=1600,WAYS={right:[1,0],down:[0,1],left:[-1,0],up:[0,-1]};
function pick(){const all=Object.keys(WAYS);let last='';try{last=localStorage.getItem('township-clouds')}catch(e){}const left=all.filter(w=>w!==last),w=left[Math.random()*left.length|0];try{localStorage.setItem('township-clouds',w)}catch(e){}return w}
/* photos: canvases with one cloud each, on nothing. way: only for tests */
export function makeCurtain(photos,calm,way){
 const el=document.createElement('div');el.id='clouds';el.setAttribute('aria-hidden','true');if(calm)el.classList.add('calm');document.body.append(el);
 const [dx,dy]=WAYS[way]||WAYS[way=pick()],face=k=>{el.style.setProperty('--x',dx*k);el.style.setProperty('--y',dy*k)};el.dataset.way=way;face(1);
 let shut=false,gone=Promise.resolve(),size='';
 /* the bank is packed in three depths, darker the further back, so every cloud in front keeps its shape and no sky shows between them */
 const depths=['#e2e5ec','#f0f2f6',''].map(k=>photos.map(p=>{if(!k)return p;const c=document.createElement('canvas'),g=c.getContext('2d');c.width=p.width;c.height=p.height;g.drawImage(p,0,0);g.globalCompositeOperation='multiply';g.fillStyle=k;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(p,0,0);return c}));
 /* the colour behind them all, for a chink between two of the furthest */
 const shade=(()=>{const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d',{willReadFrequently:true}),p=depths[0][0];g.drawImage(p,p.width*.45,p.height*.45,p.width*.1,p.height*.1,0,0,1,1);return `rgb(${[...g.getImageData(0,0,1,1).data].slice(0,3)})`})();
 /* a layer reaches past the screen by m on every side. The far one is packed solid and its two moving edges are lined with clouds;
    the near one is a loose handful of larger clouds that pass by faster */
 function layer(near){const W=innerWidth,H=innerHeight,base=Math.max(200,Math.min(W*.42,400))*(near?1.5:1),m=base*(near?.9:.75),w=W+2*m,h=H+2*m,q=Math.min(devicePixelRatio||1,1.5),c=document.createElement('canvas'),g=c.getContext('2d'),all=[];
  c.width=w*q;c.height=h*q;Object.assign(c.style,{width:w+'px',height:h+'px',left:-m+'px',top:-m+'px'});if(near)c.className='near';g.scale(q,q);
  const r=Math.random,add=(x,y,s,z=2)=>all.push([x,y,s,r()*photos.length|0,z]);
  /* depth, spacing across and down, size, how many of the places are taken */
  for(const [z,sx,sy,s0,some] of near?[[2,1.3,.9,.6,.34]]:[[0,.42,.2,.8,1],[1,.62,.32,.65,.9],[2,.74,.38,.55,1]]){const cw=base*sx,ch=base*sy;
   for(let y=ch*.5,i=0;y<h;y+=ch,i++)for(let x=cw*(i%2?.1:.6);x<w;x+=cw)if(r()<some)add(x+cw*.36*(r()-.5),y+ch*.5*(r()-.5),s0+.45*r(),z)}
  if(!near){const e=m*.62;g.fillStyle=shade;dx?g.fillRect(e,0,w-2*e,h):g.fillRect(0,e,w,h-2*e);
   const L=dx?h:w,gap=base*(dx?.17:.3);for(let t=0;t<L+gap;t+=gap)for(const at of [e,(dx?w:h)-e]){const j=base*.1*(r()-.5);dx?add(at+j,t,.55+.25*r()):add(t,at+j,.6+.25*r());
    /* and a looser row behind, so the bank thins out instead of ending in a wall */
    if(r()<.45){const k=at+(at===e?1:-1)*base*(.25+.3*r());dx?add(k,t,.5+.4*r()):add(t,k,.5+.4*r())}}}
  /* the far ones first; at one depth the ones lower on the screen stand in front */
  all.sort((a,b)=>a[4]-b[4]||a[1]-b[1]).forEach(([x,y,s,i,z])=>{const p=depths[z][i],a=base*s,b=a*p.height/p.width;x=Math.max(a*.46,Math.min(w-a*.46,x));y=Math.max(b*.46,Math.min(h-b*.46,y));g.drawImage(p,x-a/2,y-b/2,a,b)});return c}
 function draw(){const s=innerWidth+'x'+innerHeight;if(s===size)return;size=s;el.replaceChildren(layer(),layer(true))}
 return {now(){draw();el.classList.add('still','on','shut');void el.offsetWidth;el.classList.remove('still');shut=true},
  /* back: they come from where they went */
  async close(back){if(shut)return;shut=true;await gone;face(back?-1:1);draw();el.classList.add('on');await rest(60);void el.offsetWidth;el.classList.add('shut');await rest(calm?350:IN+80)},
  /* they come seldom, so the pictures are thrown away afterwards */
  open(){if(!shut)return;shut=false;el.classList.add('going');el.classList.remove('shut');gone=new Promise(done=>setTimeout(()=>{el.querySelectorAll('canvas').forEach(c=>c.width=0);el.replaceChildren();el.className=calm?'calm':'';size='';done()},calm?400:OUT+100))}}}
