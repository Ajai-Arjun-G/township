/* The tour: a few cards that walk through the town, one platform at a time. It plays by itself once, when a new town opens,
   and again from the button at the bottom right. T: go(i,look) shows a platform and zooms into one thing on it (LOOK in main.js), ic(id) an icon, closeAt() the closing hour, idle() can it start,
   room(y) where the card begins, ended(add) what happens after. */
const seen={get:()=>{try{return !!localStorage.getItem('township-toured')}catch(e){return true}},set:()=>{try{localStorage.setItem('township-toured','1')}catch(e){}}};
const STOPS=[
 {at:0,h:'Welcome to Township',row:['ticket','coin','softserve'],p:()=>'This is your to-do list, dressed up as a little town. You do things in real life and tick them off here. The town pays you in coins, and you spend them on treats for yourself.'},
 {at:0,look:'ticket',h:'Every task is a ticket',spot:'#add',p:()=>'Add anything you want to get done. It goes up in the kitchen as a ticket, and ticking it off serves the dish. A small habit pays about 5 coins, a big job about 35.'},
 {at:0,look:'jar',h:'Payday is at closing time',spot:'#wCoins',p:(T,first)=>`The kitchen closes at ${T.closeAt()}, or when you close it, and the day's coins drop into your jar. Working days in a row pay a little extra. ${first?'You start with 300 coins, and':'You also'} get 300 ${first?'more ':''}on the 1st of every month.`},
 {at:1,look:'shop',h:'The treats are real',row:['coin','softserve','you'],p:()=>'This is the heart of it. When you buy a soft serve here, go and have a real one. Coins are not money, so you pay for it as usual. What the coins buy is the treat itself: you earned it.',more:'Nobody checks, so the town runs on your word. The shops open once the day\'s dishes are served. If a treat you love is missing, add your own inside any shop.'},
 {at:2,look:'wine',h:'Big goals grow slowly',spot:'#add',p:()=>'Plant the things that take weeks or months, and split them into milestones. Each one pays its share, and finishing by your date pays the whole amount again.'},
 {at:3,look:'coin',h:'The cash pool is real money',spot:'#wCash',p:()=>'You choose an amount to set aside each month, and every day holds a share of it. What you finish decides how much of the share you keep. The rest goes on treats for friends.',more:'Township only keeps count. The money never leaves you.'},
 {at:0,h:'Bring your friends',spot:'#pals',p:()=>'Send a friend your link. When you have both said yes, you can visit their town and see how many tasks they have done, and their perfect days. They see the same of you, and never what your tasks are.',more:'At the bank you can pick which friends the friends money is split between.'},
 {at:0,h:'Over to you',spot:'#ask',p:()=>'Start with one small thing you can do today. You can take this tour again from the ? button at the bottom right.'}];
export function makeTour(T){
 const $=s=>document.querySelector(s),el=document.createElement('div'),btn=$('#ask');let i=-1,first=false;
 el.id='tour';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','tourH');document.body.append(el);
 const spot=q=>{document.querySelectorAll('.spot').forEach(e=>e.classList.remove('spot'));if(q)$(q).classList.add('spot')},hint=()=>btn.classList.toggle('new',!seen.get());
 const pic=k=>k==='coin'?'<span class="coin"></span>':k==='you'?'<b>for real</b>':T.ic(k);
 function show(n){i=n;const s=STOPS[i],last=i===STOPS.length-1;T.go(s.at,s.look);spot(s.spot);
  el.innerHTML=`<div class="chip box"><div class="top"><span class="dots" role="img" aria-label="Card ${i+1} of ${STOPS.length}">${STOPS.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</span>${last?'':'<button class="link" data-t="skip">Skip</button>'}</div>
  ${s.row?`<div class="row" aria-hidden="true">${s.row.map(pic).join('<u></u>')}</div>`:''}<div aria-live="polite"><h3 id="tourH">${s.h}</h3><p>${s.p(T,first)}</p>${s.more?`<p>${s.more}</p>`:''}</div>
  <div class="foot">${i?'<button class="mini plain" data-t="back">Back</button>':''}<button class="back go" data-t="next">${last?(first?'Print my first ticket':'Done'):i?'Next':'Show me around'}</button></div></div>`;
  room();el.querySelector('[data-t=next]').focus({preventScroll:true})}
 /* on a phone the town moves up into the space the card leaves */
 const room=()=>i<0||T.room(el.firstElementChild.getBoundingClientRect().top);addEventListener('resize',room);
 function end(add){if(i<0)return;i=-1;el.classList.remove('on');el.innerHTML='';spot();seen.set();hint();document.body.classList.remove('touring');$('.ui').inert=false;T.go(0);T.ended(add&&first);if(!(add&&first))btn.focus({preventScroll:true})}
 const step=d=>{if(i+d>=STOPS.length)end(true);else if(i+d>=0)show(i+d)};
 el.onclick=e=>{const b=e.target.closest('[data-t]');if(b)b.dataset.t==='skip'?end():step(b.dataset.t==='next'?1:-1)};
 addEventListener('keydown',e=>{if(i<0)return;if(e.key==='Escape')end();else if(e.key==='ArrowRight'&&i<STOPS.length-1)step(1);else if(e.key==='ArrowLeft')step(-1)});
 btn.onclick=()=>start();hint();
 function start(isNew=false){if(i>=0||!T.idle())return;first=isNew;document.body.classList.add('touring');$('.ui').inert=true;el.classList.add('on');show(0)}
 return {start,on:()=>i>=0}}
