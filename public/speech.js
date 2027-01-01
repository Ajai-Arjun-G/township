/* The chef's speech bubble. It hangs over the chef's head wherever they are, types itself out, and goes after a while or with a tap.
   T: where() gives the spot on the screen just above the head, {x,y}, or null while the chef is out of sight. */
export function makeSpeech(T,calm){
 const el=document.createElement('button');el.id='say';el.type='button';el.tabIndex=-1;el.setAttribute('aria-hidden','true');el.innerHTML='<span><b></b><i></i></span><u></u>';
 const told=document.createElement('div');told.className='told';told.setAttribute('role','status');document.querySelector('.ui').prepend(el,told);
 const [on,rest]=[el.querySelector('b'),el.querySelector('i')],tail=el.querySelector('u');let text='',t=0,typed=-1,w=0,h=0;
 const CPS=34,stay=()=>4.5+text.length*.07;
 function say(s){text=s;t=0;typed=-1;told.textContent=s;on.textContent='';rest.textContent=s;el.classList.add('on');w=0}
 function hush(){text='';el.classList.remove('on','up')}
 el.onclick=hush;addEventListener('resize',()=>{w=0});
 /* the clock only runs while the bubble can be seen, so a line is never missed behind a panel */
 function tick(dt){if(!text)return;const p=T.where();el.classList.toggle('up',!!p);if(!p)return;t+=dt;
  const k=calm?text.length:Math.min(text.length,Math.floor((t-.2)*CPS));if(k!==typed&&k>=0){typed=k;on.textContent=text.slice(0,k);rest.textContent=text.slice(k)}
  if(!w){w=el.offsetWidth;h=el.offsetHeight}const x=Math.max(8,Math.min(innerWidth-w-8,p.x-w/2)),y=Math.max(p.top,p.y-h-14);
  el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;tail.style.left=Math.round(Math.max(12,Math.min(w-34,p.x-x-11)))+'px';if(t>text.length/CPS+stay())hush()}
 return {say,hush,tick,on:()=>!!text}}
