/* Everything you read, tick, type and buy: tickets, the recipe book, goals, shops, the jar, the bank and the setup card.
   main.js hands over the town (camera moves, icons, effects) as T; numbers come from rules.js, saved data from store.js. */
import * as R from './rules.js';
import {X,store,auth,connect,settle,closeNow,reload,saved,put,patch,del,uid,sendFeedback} from './store.js';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US'),pl=(n,w,m)=>`${n} ${n===1?w:m||w+'s'}`;
const REPEAT={daily:'Every day',weekdays:'Weekdays',weekly:'Every week'};
import {PICTURES,picture,suggest} from './pictures.js';
import {makeFriends} from './friends.js';
import {mood,line,fill,FIRST,isNewYear} from './cheers.js';
export const SHOPS=R.SHOPS;
export function makeUI(T){const {ic,SLOTS,drawTicket,drawBook,signUp,money}=T;
let chefOf=null,guest=null,going=false,draft=null,look=null,gift=false,fresh=false,lastBuy=null,sheetOn=false,sig={};
const W=()=>X.set?R.workday(X.set):R.iso(R.clock.now()),M=()=>R.monthOf(W()),live=()=>store.ready&&!!X.set;
const isOff=d=>!!X.led['off_'+d],bal=()=>R.balance(X,M()),closeH=()=>R.hoursFor(X.set,W()).close,closeAt=()=>R.hourName(closeH());
const find=id=>X.tasks[id]||(live()?R.dayTickets(X,W()).find(t=>t.id===id):null);
const dayWord=d=>d===today()?'Today':d===R.addDays(today(),1)?'Tomorrow':R.dayName(d);
const quiet=p=>p.catch(()=>{});
/* closed for today: the rail shows the next day, which can be planned but not started */
const today=()=>R.iso(R.clock.now()),shut=()=>live()&&R.shut(X.set),EARLY='The kitchen is closed. You can serve these from midnight.';
const need=()=>{if(live())return true;T.toast(store.state==='signedout'?'Sign in to open your town':'Still opening your town');return false};

/* ---------- the town shows the saved data ---------- */
function refresh(){const st=$('#status'),w=W();document.body.classList.toggle('live',live());
 st.textContent=store.state==='signedout'?'sign in to save':store.state==='slow'||store.state==='lost'?'can\'t reach your data':!store.ready?'opening':toDay(live()?today():w);
 if(store.state==='recovery'){T.sky();return door('newpass')}if(!store.ready){if(store.state==='nosetup')sheet('nosetup');else if(store.state==='signedout'){if(!DOORS[sheetOn]){door(known()||store.note?'signin':'signup',store.note);store.note=''}}else if(DOORS[sheetOn]&&!T.veiled())closeSheet();
  if(asking())T.sky();else if(/^(slow|lost)$/.test(store.state))T.open();return}
 been();if(!X.set){sheet('setup');T.sky();return}if(T.veiled())T.open();else uncard();
 if(guest){const f=F.byId(guest);return f?theirTown(f):T.here()?T.leave():home(`That town is closed to you now`)}
 const list=R.dayTickets(X,w),t=R.tally(X,w),b=bal();
 if(!T.atTicket())fillRail(list);else SLOTS.forEach(s=>{if(s.task){const q=find(s.task.id);if(q)s.task=view(q)}});
 SLOTS.forEach((s,i)=>paint('slot'+i,s.task,()=>drawTicket(s)));
 const yd=X.days[R.addDays(w,-1)],book=[yd?[...yd.served.map(q=>({t:q.t,done:true})),...yd.missed.map(q=>({t:q,done:false}))]:[],list.map(q=>({t:q.t,done:!!q.servedOn}))];paint('book',book,()=>drawBook(...book));
 for(const p in R.PLOTS){const g=goalsIn(p)[0],k=g?R.goalDone(g)/R.goalTotal(g):0,s=g?`${R.goalDone(g)}/${R.goalTotal(g)} ${g.t}`:'Nothing planted yet';paint('g'+p,[s,k],()=>{signUp[p](s,k);T.grow(p,k)})}
 Object.assign(money,{saved:b.saved,owed:b.owed,pool:b.pool||1,total:b.total});paint('money',[fmt(b.saved),fmt(b.owed),b.pool],()=>{T.bankPaint();T.coinText(fmt(b.pool))});
 $('#coins').textContent=fmt(b.wallet);$('#coins').classList.toggle('red',b.wallet<0);$('#coinsSub').textContent=t.pay?`+${t.pay} at ${closeAt()}`:'coins';$('#pool').textContent=fmt(b.saved);$('#poolSub').textContent=`saved of ${fmt(b.total)}`;
 paint('jars',[Math.ceil(b.wallet/25),Math.round(b.saved/b.pool*6)],()=>T.jars(b.wallet,b.saved/b.pool));
 const dishes=R.needed(X,w).filter(R.isDish),n=dishes.filter(q=>q.servedOn).length,open=R.shopOpen(X);
 const wait=list.filter(q=>!q.servedOn).length;$('#rail').hidden=!list.length;$('#rail').textContent=shut()?`Tomorrow: ${pl(list.length,'ticket')}`:`Tickets ${list.length-wait}/${list.length}`;
 T.subs({kitchen:shut()?'Closed for today. A new day starts at midnight.':!list.length?isOff(w)?'A day off. Your streak is safe.':'No tickets yet. What is cooking today?':dishes.length?`${n} of ${pl(dishes.length,'dish','dishes')} served.${t.pay?` ${t.pay} coins land at ${closeAt()}.`:''}`:`${pl(list.length,list.some(R.isDish)?'ticket':'habit')} on the rail.`,
  street:open?'The shops are open. Tap one to look inside.':`Back shortly: the shops open once today's dishes are served, or at ${closeAt()}.`,
  garden:Object.keys(X.goals).length?'Slow dishes. Tap a plot to log progress.':'Pick a plot and start something slow.',bank:`${fmt(b.saved)} saved, ${fmt(b.friends)} to friends, ${fmt(b.left)} still open.`});
 if(!draft)rerender();newYear();if(!sheetOn)news();chefDay();hello();if(!F.loaded())F.load();else if(!sheetOn&&free())F.invited()}
/* a town that was left open is loaded afresh when somebody comes back to it on a new day, which begins at opening time.
   Never in the middle of a form or without a connection */
const dayOf=()=>{const d=today();return R.clock.now().getHours()>=R.hoursFor(X.set,d).open?d:R.addDays(d,-1)},stale=()=>live()&&!!since&&dayOf()>since,calmNow=()=>!document.hidden&&!draft&&!(sheetOn&&sheetOn!=='news')&&!T.busy();
let since=null,turning=false;
async function turn(){if(turning||!stale()||!calmNow())return;turning=true;try{await saved();if((await fetch(location.pathname,{method:'HEAD',cache:'no-store'})).ok&&calmNow())return location.reload()}catch(e){}setTimeout(()=>{turning=false},5000)}
/* the first time you look in on a new day the chef is still in bed, and gets up once the town is there and the bill of the day before is put away */
const upOn={get:()=>{try{return localStorage.getItem('township-up')}catch(e){return today()}},set:()=>{try{localStorage.setItem('township-up',today())}catch(e){}}};
function chefDay(){since||=dayOf();if(stale())return;const off=R.chefOff(X,T.tod()===2),first=chefOf!=='me',morning=!off&&upOn.get()!==today()&&X.set.start!==today();chefOf='me';
 if(!morning)return T.chef(off,first);if(first)T.chef(true,true);if(sheetOn||T.busy()||document.hidden)return;upOn.set();T.chef(false)}
/* ---------- the chef's greeting ---------- once each time the town is opened or looked at again after a while, and when you come
   back to the town after serving something. The bill of the day before goes first. The words are in cheers.js */
const mem={get:k=>{try{return localStorage.getItem('township-'+k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem('township-'+k,v)}catch(e){}}};
let greeted=false,party=false,doneAt=null,hid=0;const AWAY=30*60000,doneNow=()=>R.needed(X,W()).filter(t=>t.servedOn).length,calmTown=()=>live()&&!stale()&&!sheetOn&&free()&&!T.here()&&!document.hidden;
function chat(first){if(!live()||guest)return;let heard=[];try{heard=JSON.parse(mem.get('heard'))||[]}catch(e){}const m=mood(X,R.chefOff(X,T.tod()===2)),l=first?{key:FIRST,text:fill(FIRST,m.f)}:line(m,heard);
 doneAt=doneNow();mem.set('heard',JSON.stringify([...heard.filter(k=>k!==l.key),l.key].slice(-14)));T.say(l.text)}
function hello(){if(!calmTown()||greeted&&doneNow()<=doneAt)return;const first=party;greeted=true;party=false;chat(first)}
/* fireworks the first time this device opens the town in the first week of January, and the chef wears a party hat all week.
   #newyear shows them again */
let again=location.hash==='#newyear';
const partyDue=()=>again||isNewYear(today())&&mem.get('year')!==today().slice(0,4);
function newYear(){const y=today().slice(0,4);T.partyHat(isNewYear(today())||again||party);if(!partyDue()||!calmTown())return;again=false;party=true;mem.set('year',y);T.party(y)}
const free=()=>!fresh&&!T.busy()&&!draft&&!guest;
/* a visit: the friend's platforms with what friends may know, which is how many tasks are done. The rest is blank or says it is private */
async function visit(id){if(going||guest||!F.byId(id))return;T.hush();going=true;closeSheet();const ok=await T.travel(true,()=>{guest=id;document.body.classList.add('visiting');refresh()});going=false;if(ok)$('#home').focus({preventScroll:true})}
async function home(why){if(going||!guest)return;going=true;const ok=await T.travel(false,()=>{guest=null;document.body.classList.remove('visiting');refresh()});going=false;if(ok){if(typeof why==='string')T.toast(why);$('#pals').focus({preventScroll:true})}}
$('#home').onclick=home;
/* a friend's chef keeps ordinary hours: when their day closed is not ours to know */
function theirTown(f){const hr=R.clock.now().getHours();T.chef(hr>=23||hr<6,chefOf!==f.id);chefOf=f.id;const n=f.week[6].n,y=f.week[5].n,name=f.name,page=k=>k?[{t:pl(k,'task')+' done',done:true}]:[];
 $('#guest').innerHTML=`${F.sign(f)}<span>${esc(name)}'s town</span>`;SLOTS.forEach((s,i)=>{s.task=i<n?{id:'guest'+i,t:'Done',steps:[],served:true}:null;paint('slot'+i,s.task,()=>drawTicket(s))});
 const book=[page(y),page(n)];paint('book',book,()=>drawBook(...book));for(const p in R.PLOTS)paint('g'+p,['Private',0],()=>{signUp[p]('Private',0);T.grow(p,.6)});
 Object.assign(money,{saved:0,owed:0,pool:1,total:0});paint('money','guest',()=>{T.bankPaint();T.coinText('')});
 T.subs({kitchen:`${n?`${pl(n,'task')} done today.`:'Nothing done yet today.'} Tap the recipe book for more.`,street:`What ${name} buys here stays private.`,garden:`What ${name} is growing stays private.`,bank:`${name}'s cash pool stays private.`});rerender()}
function theirBook(){const f=F.byId(guest);if(!f)return;const week=f.week.reduce((s,d)=>s+d.n,0);
 shell(ic('book'),'#f9d3dc',`${esc(f.name)}'s recipe book`,'How many tasks, never which ones',`<div class="big">${fmt(f.month.tasks)}</div><div class="sub">${f.month.tasks===1?'task':'tasks'} done in ${R.monthName(R.monthOf(f.week[6].day))}</div>${F.week(f)}
 <div class="line"><span>Today</span><span>${fmt(f.week[6].n)}</span></div><div class="line"><span>Last seven days</span><span>${fmt(week)}</span></div><div class="line"><span>Since ${R.toDate(f.since).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}</span><span>${fmt(f.all.tasks)}</span></div>`,'',`‹ Back to ${esc(f.name)}'s town`);act({})}
function paint(k,v,fn){const s=JSON.stringify(v);if(sig[k]===s)return;sig[k]=s;fn()}
const toDay=d=>R.dayName(d);
const view=t=>({id:t.id,t:t.t,steps:(t.steps||[]).map(s=>!!s.d),served:!!t.servedOn,coins:R.taskCoins(t,W())});
/* tickets keep their clip while they are open; served ones make room for waiting ones */
function fillRail(list){const want=[...list.filter(t=>!t.servedOn),...list.filter(t=>t.servedOn)].slice(0,SLOTS.length),ids=new Set(want.map(t=>t.id));SLOTS.forEach(s=>{if(s.task&&!ids.has(s.task.id))s.task=null});
 const on=new Set(SLOTS.map(s=>s.task&&s.task.id));for(const t of want)if(!on.has(t.id))SLOTS.find(s=>!s.task).task={id:t.id};SLOTS.forEach(s=>{if(s.task){const q=want.find(t=>t.id===s.task.id);s.task=view(q)}})}
const goalsIn=p=>Object.values(X.goals).filter(g=>g.plot===p).sort((a,b)=>(!!a.doneOn-!!b.doneOn)||a.made-b.made);

/* ---------- panel shell ---------- */
let current=null;
function shell(logo,bg,title,sub,body,foot='',back='‹ Back to Township'){const sc=$('#items')?.scrollTop||0,p=$('#panel');p.classList.toggle('form',!!draft);p.classList.remove('tall');
 const html=`<header><div class="logo" style="background:${bg}">${logo}</div><div><h3>${title}</h3><div class="sub">${sub}</div></div></header><div id="items">${body}</div><footer>${foot}${draft?'':`<button class="back" id="bk">${back}</button>`}</footer>`;
 // unchanged content stays as it is, so an open page or a half-pressed button survives a refresh
 if(p.dataset.v!=='1'||p.html!==html||draft){p.innerHTML=html;p.html=html;p.dataset.v='1';T.hookSel()}if($('#bk'))$('#bk').onclick=()=>look?(look=null,rerender()):T.leave();$('#items').scrollTop=sc}
function rerender(){if(current&&$('#panel').classList.contains('on')||current&&T.opening())current()}
const show=fn=>{current=fn;fn()};
const act=(map)=>{$('#panel').onclick=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const f=map[b.dataset.a];if(f){if(b.dataset.sure!=null&&!b.classList.contains('sure')){b.classList.add('sure');b.textContent=b.dataset.sure||'Tap again to delete';return}f(b)}}};
const empty=(t,s)=>`<div class="card"><h4><span>${t}</span></h4><div class="sub">${s}</div></div>`;
const cells=(n,k,c='')=>`<div class="cells ${c}">${Array.from({length:Math.min(n,14)},(_,i)=>`<i class="${i<Math.round(k/n*Math.min(n,14))?'on':''}"></i>`).join('')}</div>`;
const waiting=()=>shell(ic('ticket'),'#fde3c8','One moment',store.state==='signedout'?'Sign in to open your town':'Opening your town',empty('Your data is on its way','If this stays here, check your connection.'));

/* ---------- tickets ---------- */
function ensure(t,d){return t.virtual?put('tasks',t.id,{...t,...d}):patch('tasks',t.id,d)}
function serve(t,el){if(shut())return T.toast(EARLY);const w=W(),slot=SLOTS.find(s=>s.task&&s.task.id===t.id),was=R.shopOpen(X),d={servedOn:w,at:+R.clock.now(),steps:(t.steps||[]).map(s=>({...s,d:true}))};
 if(t.hid){const h=X.habits[t.hid];if(h){d.sig=R.runNow(h,w,isOff);quiet(patch('habits',h.id,{last:w,streak:d.sig,wasLast:h.last||null,wasStreak:h.streak||0}))}}
 quiet(ensure(t,d));const c=R.taskCoins({...t,...d},w);T.fly(el,'#wCoins');if(R.isDish(t))T.fly(el,'#wCash','g');T.cheer(slot);
 const q=R.needed(X,w).filter(R.isDish),all=q.length&&q.every(k=>k.servedOn);T.toast(all&&R.isDish(t)&&!was?'Every dish is served. The shops are open!':`${R.dishOf(t,w).dish} served. +${c} at ${closeAt()}`)}
function unserve(t,steps){if(t.hid){const h=X.habits[t.hid];if(h&&h.last===t.servedOn)quiet(patch('habits',h.id,{last:h.wasLast||null,streak:h.wasStreak||0}))}quiet(patch('tasks',t.id,{servedOn:null,at:null,steps:steps||t.steps}))}
/* one ticket as a card: steps to tick always, everything else once it is opened */
function ticketCard(t,open,solo){const w=W(),off=shut(),D=R.dishOf(t,t.servedOn||w),late=R.lateDays(t,w),c=R.taskCoins(t,w),n=t.steps.length,k=t.steps.filter(s=>s.d).length,h=t.hid&&X.habits[t.hid],soon=!t.servedOn&&t.plan>w,notes=[];
 if(late&&!t.servedOn)notes.push(`${pl(late,'day')} late, so it pays ${Math.round(R.lateFactor(t,w)*100)}%`);if(h){notes.push(REPEAT[h.repeat]+(R.weekly(h)&&!t.servedOn?R.dueOn(t,w)?'. Today is the last day for this one':', on any day until Sunday':''));const s=R.runNow(h,w,isOff);if(t.servedOn?s>1:s>2)notes.push(`${t.servedOn?s:s-1} in a row`)}if(soon)notes.push('Planned for '+dayWord(t.plan));if(t.servedOn)notes.push(`Its coins land in the jar at ${closeAt()}`);
 const head=`<span>${esc(t.t)}</span><em>${t.servedOn?'served ✓':'+'+c}</em>`;
 return `<div class="card ticket ${t.servedOn?'served':''} ${open?'open':''}" data-id="${esc(t.id)}"><div class="top">${n||solo&&soon?'':`<input type="checkbox" data-k="all" aria-label="Serve ${esc(t.t)}" ${t.servedOn?'checked':''} ${off?'disabled':''}>`}${solo?`<h4>${head}</h4>`:`<button class="th" data-a="open" aria-expanded="${open}"><h4>${head}</h4></button>`}</div><div class="sub">${D.station} · ${D.dish}${n?` · ${k} of ${n}`:''}</div>${n?cells(n,k):''}
 ${t.steps.map((s,i)=>`<div class="stepbox ${s.d?'done':''}"><label><input type="checkbox" data-k="${i}" ${s.d?'checked':''} ${off?'disabled':''}><span>${esc(s.t)}</span></label></div>`).join('')}
 ${solo&&soon&&!n&&!off?'<button class="mini" data-a="serve">Serve it</button>':''}
 ${open?`${notes.length?`<div class="sub note">${notes.join('. ')}.</div>`:''}<div class="row">${t.servedOn?'<button class="mini plain" data-a="undo">Not done yet</button>':''}<button class="mini plain" data-a="edit">Edit</button>${t.hid||t.servedOn?'':`<button class="mini plain" data-a="move">${soon?off?'Do it tomorrow':'Do it today':off?'Move a day later':'Move to tomorrow'}</button>`}${t.servedOn&&t.hid?'':`<button class="mini plain" data-a="del" data-sure="${t.hid?'Tap again to stop':'Tap again to delete'}">${t.hid?'Stop repeating':'Delete'}</button>`}</div>`:''}</div>`}
/* gone: what to do when the ticket leaves this view */
function ticketEvents(gone,more={}){const w=W(),of=e=>e.closest('[data-id]').dataset.id;
 $('#items').onchange=e=>{const i=e.target.dataset.k;if(i==null)return;const q=find(of(e.target));if(!q)return;if(i==='all')return e.target.checked?serve(q,e.target):unserve(q);const steps=q.steps.map((s,j)=>j===+i?{...s,d:e.target.checked}:s);if(q.servedOn){if(!e.target.checked)unserve(q,steps);return}if(steps.every(s=>s.d))serve(q,e.target);else quiet(ensure(q,{steps}))};
 act({serve:b=>serve(find(of(b)),b),undo:b=>{const q=find(of(b));unserve(q,q.steps.map((s,i)=>i===q.steps.length-1?{...s,d:false}:s))},edit:b=>openTask(find(of(b))),
  move:b=>{const q=find(of(b));if(q.plan>w)quiet(patch('tasks',q.id,{plan:w,first:w}));else{quiet(patch('tasks',q.id,{plan:R.addDays(w,1)}));T.toast(`Moved to ${dayWord(R.addDays(w,1)).replace('Tom','tom')}. It loses 10% for each late day.`)}gone()},
  del:b=>{const t=find(of(b));if(t.hid){if(!t.virtual)quiet(del('tasks',t.id));quiet(patch('habits',t.hid,{end:w}))}else quiet(del('tasks',t.id));gone()},...more})}
/* one ticket on its own: the ones planned for later, opened from the recipe book */
function renderTask(id){if(!live())return waiting();const t=find(id);if(!t){look=null;return shell(ic('ticket'),'#fde3c8','Ticket gone','It was taken off the rail',empty('Nothing here','This ticket was deleted or its day has closed.'))}
 shell(ic('ticket'),'#fff3c9',esc(t.t),t.plan>W()?'Planned for '+dayWord(t.plan):'Recipe ticket',ticketCard(t,true,true));ticketEvents(()=>{look=null;rerender()})}
/* the whole rail: every ticket of the day in one list */
let openId=null,jump=false;
const closeBtn=l=>l.length&&!shut()?'<button class="mini plain" data-a="shut">Close the day</button>':'';
/* ending the day before the closing hour: what lands now, what stays open, and no way back */
function closeCard(){if(!need()||shut())return;const day=W(),t=R.tally(X,day),open=R.dayTickets(X,day).filter(q=>!q.servedOn),keep=open.filter(q=>!q.hid&&!t.gone.includes(q.t)),reps=open.filter(q=>q.hid&&R.dueOn(q,day)),week=open.filter(q=>!R.dueOn(q,day)),run=R.streakBefore(X,day),say=[],names=l=>l.slice(0,3).map(q=>esc(q.t)).join(', ')+(l.length>3?` and ${l.length-3} more`:'');
 if(keep.length)say.push(`<b>Moves to tomorrow, and pays a little less:</b> ${names(keep)}.`);if(week.length)say.push(`<b>Stays until Sunday:</b> ${names(week)}.`);if(reps.length)say.push(`<b>Skipped, so its run starts over:</b> ${names(reps)}.`);if(t.gone.length)say.push(`<b>Thrown away after two weeks:</b> ${names(t.gone.map(q=>({t:q})))}.`);
 if(!t.worked&&!t.off)say.push(run?`No dish is served yet, so your ${run}-day streak ends. A day off would keep it.`:'No dish is served yet, so today does not count as a working day.');
 sheet('close',`<header class="bar"><h3>Close the day?</h3><button class="x" id="gX" aria-label="Keep it open">×</button></header>${t.pay?`<div class="tally">${tallyRows(t)}</div>`:'<p>No coins to pay out yet.</p>'}
 ${say.map(q=>`<p class="sub left">${q}</p>`).join('')}<p>The shops open and the kitchen stays closed until midnight. You cannot reopen the day.</p><p class="err" id="cErr" role="alert"></p>
 <div class="row two"><button class="back light" id="cNo">Keep cooking</button><button class="back go" id="cGo">Close the day</button></div>`,()=>{$('#gX').onclick=$('#cNo').onclick=closeSettings;$('#cNo').focus({preventScroll:true});
  $('#cGo').onclick=async()=>{const b=$('#cGo');b.disabled=true;b.textContent='Closing';$('#cErr').textContent='';let did;try{did=await closeNow(day)}catch(e){console.error('close failed',e);if(sheetOn==='close'){b.disabled=false;b.textContent='Close the day';$('#cErr').textContent='That did not go through. Check your connection and try again.'}return}
   if(sheetOn==='close')closeSheet();if(T.here())T.leave();else refresh();if(!did)T.toast('This day was closed already.')}})}
function renderRail(){if(!live())return waiting();const w=W(),l=R.dayTickets(X,w),n=l.filter(t=>t.servedOn).length;
 shell(ic('ticket'),'#fff3c9',shut()?"Tomorrow's tickets":"Today's tickets",shut()?'You can serve these from midnight':l.length?`${n} of ${l.length} served · closes at ${closeAt()}`:toDay(w),`${l.map(t=>ticketCard(t,t.id===openId)).join('')||empty('Nothing on the rail','Add a task and it prints as a ticket.')}<div class="row"><button class="mini" data-a="add">+ Add a task</button>${closeBtn(l)}</div>`);
 $('#panel').classList.add('tall');ticketEvents(()=>{openId=null;rerender()},{open:b=>{const id=b.closest('[data-id]').dataset.id;openId=openId===id?null:id;rerender();$('#items').querySelector(`[data-id="${CSS.escape(id)}"] .th`)?.focus({preventScroll:true})},add:()=>openTask(),shut:closeCard});
 if(jump){jump=false;const c=$('#items .ticket.open');if(c)$('#items').scrollTop=c.offsetTop-6}}

/* ---------- forms ---------- */
const seg=(k,o,v)=>`<div class="seg" data-seg="${k}" role="group">${o.map(([a,b,s])=>`<button type="button" data-v="${a}" aria-pressed="${a===v}">${b}${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`;
const stepRow=(s,i,ph)=>`<div class="srow"><input type="text" id="s${i}" data-s="${i}" maxlength="80" value="${esc(s.t)}" placeholder="${ph}" aria-label="Step ${i+1}" enterkeyhint="next"><button type="button" class="x" data-x="${i}" aria-label="Remove step ${i+1}">×</button></div>`;
function formEvents(onSeg,onType,save){const p=$('#items'),drawSteps=f=>{$('#steps').innerHTML=draft.steps.map((s,i)=>stepRow(s,i,draft.ph)).join('');if(f!=null)$('#s'+f)?.focus()};
 p.onchange=null;p.oninput=e=>{const i=e.target.dataset.s;if(i!=null)draft.steps[+i].t=e.target.value;else if(e.target.dataset.f)draft[e.target.dataset.f]=e.target.value;onType(e.target)};
 p.onkeydown=e=>{if(e.key!=='Enter'||e.isComposing||e.target.tagName!=='INPUT')return;e.preventDefault();const i=e.target.dataset.s;if(i!=null){if(!e.target.value.trim())return e.target.blur();draft.steps.splice(+i+1,0,{t:'',d:false});drawSteps(+i+1)}else if(e.target.dataset.f==='name'&&$('#steps')&&draft.steps.length)$('#s0').focus();else e.target.blur()};
 $('#panel').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.x!=null){draft.steps.splice(+b.dataset.x,1);drawSteps();onType(b)}else if(b.id==='addStep'){draft.steps.push({t:'',d:false});drawSteps(draft.steps.length-1)}else if(b.id==='save')save();else if(b.id==='cancel')cancel();
  else{const s=b.closest('[data-seg]');if(s&&b.dataset.v){s.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));onSeg(s.dataset.seg,b.dataset.v)}}}}
const foot=s=>`<div class="row two"><button class="back light" id="cancel">Cancel</button><button class="back go" id="save">${s}</button></div>`;
const bad=id=>{const e=$(id);e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');e.focus()};
function cancel(){const d=draft;draft=null;$('#panel').classList.remove('form');if(d.kind==='task'&&!d.id)return d.back?T.go(d.back):T.leave();refresh()}
/* tickets come out of the printer */
function openTask(t){if(!need())return;const w=W();if(t){draft={kind:'task',id:t.id,hid:t.hid,name:t.t,steps:t.steps.map(s=>({...s})),size:t.size,when:t.plan<=w?'today':t.plan===R.addDays(w,1)?'tomorrow':'pick',date:t.plan,plan:t.plan,repeat:'once',back:1};return taskForm()}
 draft={kind:'task',name:'',steps:[],size:'',when:'today',date:R.addDays(w,2),repeat:'once',back:/^(book|rail)$/.test(T.here())&&T.here()};T.go('new')}
function taskForm(){const d=draft;d.ph='A step';const guess=()=>R.gauge(d.name,d.steps.filter(s=>s.t.trim())),size=()=>d.size||guess();
 shell(ic('ticket'),'#fde3c8',d.id?'Edit ticket':'New ticket',d.id?d.hid?'Changes every repeat from today':'Coins adjust to match':'One task, one recipe',`<label class="f">What needs doing?<input type="text" id="fName" data-f="name" maxlength="80" value="${esc(d.name)}" placeholder="Mock interview" autocomplete="off" enterkeyhint="done"></label>
 <div class="f">Steps<div id="steps">${d.steps.map((s,i)=>stepRow(s,i,d.ph)).join('')}</div><button type="button" class="mini plain" id="addStep">+ Add a step</button></div>
 <div class="f">Size${seg('size',Object.entries(R.SIZES).map(([k,z])=>[k,z.n,z.c]),size())}<div class="sub" id="why"></div></div>
 ${d.hid?'':`<div class="f">When${seg('when',[['today',W()===R.iso(R.clock.now())?'Today':'Next day'],['tomorrow',W()===R.iso(R.clock.now())?'Tomorrow':'Day after'],['pick','Pick']],d.when)}<input type="date" id="fDate" data-f="date" min="${W()}" value="${esc(d.date)}" ${d.when==='pick'?'':'hidden'}></div>`}
 ${d.id?'':`<div class="f">Repeat${seg('repeat',[['once','Once'],['daily','Daily'],['weekdays','Weekdays'],['weekly','Weekly']],d.repeat)}<div class="sub" id="rep"></div></div>`}`,foot(d.id?'Save':'Print ticket'));
 const upd=()=>{const s=size(),q={t:d.name,size:s,steps:d.steps.filter(k=>k.t.trim())},D=R.dishOf(q,W());document.querySelectorAll('[data-seg=size] button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s));if($('#rep'))$('#rep').textContent=d.repeat==='weekly'?'Once a week, on any day you like. It stays on the rail until Sunday.':'';$('#why').textContent=d.name.trim()?`${d.size?'Your pick':'My guess'}: ${D.dish}, ${R.baseCoins(q)} coins`:'I guess this from the name. You can change it.'};
 formEvents((k,v)=>{d[k]=v;if(k==='when'){$('#fDate').hidden=v!=='pick'}upd()},upd,async()=>{const t=d.name.trim();if(!t)return bad('#fName');const w=W(),steps=d.steps.filter(s=>s.t.trim()).map(s=>({t:s.t.trim(),d:!!s.d})),plan=d.when==='today'?w:d.when==='tomorrow'?R.addDays(w,1):d.date>=w?d.date:w,s=size();
  const id=d.id||uid();draft=null;
  if(d.hid){quiet(patch('habits',d.hid,{t,size:s,steps:steps.map(q=>q.t)}));const q=X.tasks[d.id];if(q)quiet(patch('tasks',d.id,{t,size:s,steps}));return refresh()}
  if(d.id){const o=X.tasks[d.id];if(o){const e={t,size:s,steps};if(o.servedOn&&steps.length&&steps.some(q=>!q.d))Object.assign(e,{servedOn:null,at:null});if(!o.servedOn&&!(d.when==='today'&&o.plan<=w)&&plan!==o.plan){e.plan=plan;if(o.first>=w||!o.first)e.first=plan}quiet(patch('tasks',d.id,e))}return refresh()}
  if(d.repeat!=='once'){quiet(put('habits',id,{t,size:s,steps:steps.map(q=>q.t),repeat:d.repeat,start:plan,made:Date.now(),streak:0,last:null}))}
  else quiet(put('tasks',id,{t,size:s,steps,plan,first:plan,made:Date.now()}));
  $('#panel').classList.remove('form');const now=R.dayTickets(X,w).find(q=>q.id===id||q.hid===id);fillRail(R.dayTickets(X,w));refresh();const i=now?SLOTS.findIndex(q=>q.task&&q.task.id===now.id):-1;T.printed(i);T.toast(now?`Ticket printed: ${R.dishOf(now,w).dish}`:`Planned for ${dayWord(plan)}`);if(now){openId=now.id;jump=true;T.go('rail')}else T.go('book')});upd();
 if(!d.id&&!d.name&&T.keyboard)$('#fName').focus()}

/* ---------- recipe book ---------- */
const taskCard=t=>`<button class="card tap ${t.servedOn?'served':''}" data-a="see" data-id="${esc(t.id)}"><h4><span>${esc(t.t)}</span><em>${t.servedOn?'served ✓':'+'+R.taskCoins(t,W())}</em></h4>${t.steps.length?cells(t.steps.length,t.steps.filter(s=>s.d).length):''}${R.lateDays(t,W())&&!t.servedOn?`<div class="sub">${pl(R.lateDays(t,W()),'day')} late</div>`:''}</button>`;
function renderBook(){if(guest)return theirBook();if(!live())return waiting();if(look)return renderTask(look);const w=W(),l=R.dayTickets(X,w),t=R.tally(X,w),next=Object.values(X.tasks).filter(q=>!q.servedOn&&!q.hid&&q.plan>w).sort((a,b)=>a.plan<b.plan?-1:1),off=isOff(w),price=R.offPrice(X,w),n=Object.values(X.led).filter(q=>q.kind==='off'&&R.monthOf(q.day)===M()).length;
 const past=Object.values(X.days).sort((a,b)=>a.day<b.day?1:-1).slice(0,10),reps=Object.values(X.habits).filter(h=>!h.end&&!l.some(q=>q.hid===h.id));
 shell(ic('book'),'#f9d3dc','Recipe book',`${toDay(w)} · ${shut()?'starts at midnight':'closes at '+closeAt()}`,`${l.length?l.map(taskCard).join(''):empty(off?'Day off':'A blank page',off?'Anything you serve still pays.':'Add a task and it prints as a ticket on the rail.')}
 <div class="row"><button class="mini" data-a="add">+ Add a task</button>${closeBtn(l)}</div>
 ${t.pay?`<h5>Tonight's takings</h5><div class="tally">${tallyRows(t)}</div>`:''}
 ${next.length?'<h5>Coming up</h5>'+next.slice(0,20).map(q=>`<button class="line" data-a="see" data-id="${esc(q.id)}"><span>${esc(q.t)}</span><span>${dayWord(q.plan)}</span></button>`).join(''):''}
 ${reps.length?'<h5>Repeating</h5>'+reps.map(h=>`<div class="line"><span>${esc(h.t)}</span><button class="mini plain" data-a="stop" data-id="${esc(h.id)}" data-sure="Tap to stop">${R.weekly(h)&&h.start<=w?'Done this week':REPEAT[h.repeat]}</button></div>`).join(''):''}
 ${past.length?'<h5>Earlier pages</h5>'+past.map(d=>`<details class="line"><summary><span>${toDay(d.day)}</span><span>${d.off&&!d.worked?'day off':`${d.served.length} served`} · +${d.pay}</span></summary><div class="sub">${[d.served.length?'Served: '+d.served.map(q=>esc(q.t)).join(', '):'',d.missed.length?'Left over: '+d.missed.map(esc).join(', '):'',d.gone.length?'Expired: '+d.gone.map(esc).join(', '):''].filter(Boolean).join('. ')}.</div></details>`).join(''):''}
 <h5>Rest</h5><div class="row"><button class="mini plain" data-a="off" ${off?'':`data-sure="${price?`Tap again: ${price} coins`:'Tap again to rest'}"`}>${off?'Cancel day off':shut()?'Take tomorrow off':'Take the day off'}</button></div><div class="sub note">${price&&!off?`Your 4 free days off are used. The next costs ${price} coins.`:`${Math.max(0,4-n)} of 4 free days off left this month. A day off keeps your streak and your share of the pool.`}</div>`);
 act({shut:closeCard,see:b=>openTicket(b.dataset.id),add:()=>openTask(),stop:b=>quiet(patch('habits',b.dataset.id,{end:w})),off:()=>{if(off)return quiet(del('led','off_'+w));if(price&&bal().wallet-price< -R.DEBT)return T.toast('Not enough coins for an extra day off');quiet(put('led','off_'+w,{kind:'off',day:w,amt:price,at:Date.now()}));T.toast(shut()?'Tomorrow is a day off.':'Day off. See you tomorrow.')}})}
function openTicket(id){if(R.dayTickets(X,W()).some(t=>t.id===id)){openId=id;jump=true;return T.go('rail')}look=id;rerender();$('#items').scrollTop=0}
const tallyRows=t=>[['Dishes',t.take],t.extra&&['Weekend, all served',t.extra],t.wage&&[`Wage, day ${t.streak}`,t.wage],t.bonus&&[`Tips ${t.pct}%${t.early?', early finish':''}`,t.bonus]].filter(Boolean).map(([a,b])=>`<div><span>${a}</span><b>+${b}</b></div>`).join('')+`<div class="sum"><span>Total</span><b>+${t.pay}</b></div>`;

/* ---------- settings ---------- */
const hourSel=(k,a,b,v)=>`<select id="f${k}" data-f="${k}">${Array.from({length:b-a+1},(_,i)=>a+i).map(h=>`<option value="${h}" ${h===+v?'selected':''}>${R.hourName(h)}</option>`).join('')}</select>`;
/* the settings menu: a card over the town, from the gear at the bottom right */
function settings(){if(!need())return;const h=R.hoursFor(X.set,R.addDays(today(),1)),was={pool:X.set.pool,open:h.open,close:h.close};
 sheet('settings',`<header class="bar"><h3>Settings</h3><button class="x" id="gX" aria-label="Close settings">×</button></header>
 <h5>Your town</h5><label class="f">Cash pool each month<input type="number" id="fPool" inputmode="numeric" min="1" max="10000000" value="${esc(was.pool)}"></label>
 <div class="row two"><label class="f">Opens${hourSel('open',0,12,h.open)}</label><label class="f">Closes${hourSel('close',15,24,h.close)}</label></div>
 <p class="sub">${R.monthName(M())} stays at ${fmt(bal().pool)}, and a new amount starts next month. New hours start tomorrow.</p><button class="back go" id="gSave" disabled>Save changes</button>
 <h5>Time of day</h5>${seg('tod',T.times,T.tod())}
 <h5>Requests and feedback</h5><button class="mini plain wide" id="gTell">Ask for something or report a problem</button>
 <h5>Account</h5><div class="line account"><span>${esc(store.email)}</span><button class="mini plain" id="gOut">Sign out</button></div>`,()=>{
  const now=()=>({pool:Math.round(+$('#fPool').value),open:+$('#fopen').value,close:+$('#fclose').value}),upd=()=>{const n=now();$('#gSave').disabled=!Object.keys(was).some(k=>n[k]!==was[k])};
  for(const k of ['#fPool','#fopen','#fclose'])$(k).oninput=upd;$('#gX').onclick=closeSettings;$('#gX').focus({preventScroll:true});
  $('#gSave').onclick=()=>{const n=now();if(!(n.pool>0&&n.pool<=1e7))return bad('#fPool');const d={};if(n.pool!==was.pool)d.pool=n.pool;
   if(n.open!==was.open||n.close!==was.close){const from=R.addDays(today(),1);d.hours=[...(X.set.hours||[]).filter(q=>q.from!==from),{from,open:n.open,close:n.close}]}
   quiet(patch('set','main',d));closeSettings();T.toast('Saved');refresh()};
  $('#sheet [data-seg=tod]').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#sheet [data-seg=tod]').querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));T.setTod(+b.dataset.v)};
  $('#gTell').onclick=()=>feedback('idea');
  $('#gOut').onclick=e=>{const b=e.currentTarget;if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='Tap to sign out';return}b.disabled=true;b.textContent='Signing out';auth.signOut()}})}
function closeSettings(){if(!/^(settings|feedback|friends|close)$/.test(sheetOn))return;const from=sheetOn;closeSheet();if(from!=='close')$(from==='friends'?'#pals':'#gear').focus({preventScroll:true});refresh()}
/* requests, ideas and problems go to the feedback table */
const TELL={item:['Shop item','Which treat should every town have, and in which shop?'],idea:['Idea','What would make Township better?'],problem:['Problem','What went wrong, and what were you doing?']};
function feedback(kind,shop=null){if(!need())return;
 sheet('feedback',`<header class="bar"><h3>Requests and feedback</h3><button class="x" id="gX" aria-label="Close">×</button></header>
 <p class="sub">Only the person who runs Township reads this.</p>${seg('tell',Object.entries(TELL).map(([k,[n]])=>[k,n]),kind)}
 <label class="f"><span id="tellAsk">${TELL[kind][1]}</span><textarea id="tellText" rows="5" maxlength="1000"></textarea></label>
 <p class="err" id="tellErr" role="alert"></p><button class="back go" id="tellGo">Send</button>`,()=>{
  const S=$('#sheet [data-seg=tell]');S.onclick=e=>{const b=e.target.closest('button');if(!b)return;kind=b.dataset.v;S.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===b));$('#tellAsk').textContent=TELL[kind][1]};
  $('#gX').onclick=closeSettings;(T.keyboard?$('#tellText'):$('#gX')).focus({preventScroll:true});
  $('#tellGo').onclick=async()=>{const b=$('#tellGo'),t=$('#tellText').value.trim();if(!t)return bad('#tellText');b.disabled=true;b.textContent='Sending';$('#tellErr').textContent='';
   try{await sendFeedback(kind,t,shop);if(b.isConnected)closeSettings();T.toast('Sent. Thank you!')}
   catch(e){if(!b.isConnected)return T.toast('That did not send. Try again.');b.disabled=false;b.textContent='Send';$('#tellErr').textContent=/Too many/.test(e.message)?'That is a lot for one day. Try again tomorrow.':'That did not send. Check your connection and try again.'}}})}
$('#gear').onclick=settings;
/* friends: the card, the invite links and the split of the friends pot are in friends.js */
const F=makeFriends({ic,esc,fmt,pl,seg,bad,need,free,bal,toast:t=>T.toast(t),keyboard:T.keyboard,on:()=>sheetOn,visit,card:sheet,close:closeSettings,changed:()=>{if(live())refresh()},gifts:()=>Object.values(X.led).filter(l=>l.kind==='gift'&&R.monthOf(l.day)===M())});
$('#sheet').addEventListener('pointerdown',e=>{if(e.target===e.currentTarget)closeSettings()});addEventListener('keydown',e=>{if(e.key==='Escape')closeSettings()});

/* ---------- goals ---------- */
const PIC={wine:'grapes',cheese:'cheese',cow:'cow',kimchi:'onggi'};
function renderPlot(p){if(!live())return waiting();if(draft&&draft.kind==='goal'){draft.plot=p;return goalForm()}const l=goalsIn(p),P=R.PLOTS[p];
 shell(ic(PIC[p]),'#e1def5',P.n,p==='cow'?'Goals you do again and again':`Goals that take ${p==='wine'?'months':p==='cheese'?'about a month':'a week or so'}`,l.map(g=>{const n=R.goalTotal(g),k=R.goalDone(g),T0=R.goalPay(g),by=R.goalBy(g),ok=R.goalOnTime(g,today()),each=Math.floor(T0/n);
  return `<div class="card ${g.doneOn?'served':''}" data-g="${esc(g.id)}"><h4><span>${esc(g.t)}</span><em>${g.doneOn?'ready ✓':'+'+(ok?2*T0:T0)}</em></h4><div class="sub">${k} of ${n} ${p==='cow'?'times':n===1?'step':'steps'}${g.doneOn?`, ready ${toDay(g.doneOn)}${ok?', on time':''}`:`. Each pays ${each}. ${ok?`Finish by ${toDay(by)} for ${T0} more.`:`The date was ${toDay(by)}, so the extra ${T0} is gone.`}`}</div>${cells(n,k)}
  ${p==='cow'?`<div class="row">${g.doneOn?'':'<button class="mini" data-a="milk">Did it once</button>'}${k?'<button class="mini plain" data-a="unmilk">Undo one</button>':''}</div>`:g.doneOn?'':g.steps.map((s,i)=>`<div class="stepbox ${s.d?'done':''}"><label><input type="checkbox" data-k="${i}" ${s.d?'checked':''}><span>${esc(s.t)}</span></label></div>`).join('')}
  <div class="row small"><button data-a="edit">Edit</button><button data-a="del" data-sure="">Delete</button></div></div>`}).join('')||empty('Nothing planted yet',p==='cow'?'Good for a number to reach: 20 gym visits, 12 practice interviews.':p==='wine'?'Good for the big ones: a new language, a new job.':p==='cheese'?'Good for a course, or a book or two.':'Good for something you can finish in a week.'),'<button class="mini" id="addGoal" data-a="add">+ Add a goal</button>');
 $('#items').onchange=e=>{const g=X.goals[e.target.closest('[data-g]')?.dataset.g];if(!g||e.target.dataset.k==null)return;progress(g,{steps:g.steps.map((s,i)=>i===+e.target.dataset.k?{...s,d:e.target.checked}:s)},e.target)};
 const G=b=>X.goals[b.closest('[data-g]').dataset.g];
 act({add:()=>openGoal(p),milk:b=>progress(G(b),{n:(G(b).n||0)+1},b),unmilk:b=>progress(G(b),{n:Math.max(0,(G(b).n||0)-1)},b),edit:b=>{const g=G(b);draft={kind:'goal',id:g.id,plot:p,name:g.t,steps:(g.steps||[]).map(s=>({...s})),count:g.count||10,due:R.goalBy(g),dueSet:true,fixed:R.goalDone(g)>0};goalForm()},del:b=>quiet(del('goals',G(b).id))})}
/* a goal's coins go straight to the jar; ticking back takes them out again */
function progress(g,d,el){const q={...g,...d},w=W(),c=today(),due=R.goalDue(q,R.goalDone(q),c),paid=g.paid||0,diff=due-paid,ready=R.goalDone(q)>=R.goalTotal(q);
 quiet(patch('goals',g.id,{...d,paid:due,doneOn:ready?g.doneOn||c:null}));if(diff)quiet(put('led','g_'+uid(),{kind:'goal',day:w,amt:diff,t:g.t,goal:g.id,at:Date.now()}));
 if(diff>0){T.fly(el,'#wCoins');T.sparkle(g.plot);T.toast(ready?`${g.t} is ready${R.goalOnTime(q,c)?', on time':''}! +${diff} coins`:`${g.t}: +${diff} coins`)}}
function openGoal(p='kimchi'){if(!need())return;draft={kind:'goal',plot:p,name:'',steps:[{t:'',d:false}],count:10};if(T.here()===p)goalForm();else T.go(p)}
function goalForm(){const d=draft,cow=d.plot==='cow',P=R.PLOTS[d.plot];d.ph='A milestone';if(!cow&&!d.steps.length)d.steps.push({t:'',d:false});if(!d.dueSet)d.due=R.addDays(W(),P.days);
 shell(ic(PIC[d.plot]),'#e1def5',d.id?'Edit goal':'New goal',`Grows as ${P.n.toLowerCase()}`,`${d.id?'':`<div class="f">How long will it take?${seg('plot',Object.entries(R.PLOTS).map(([k,q])=>[k,q.term]),d.plot)}</div>`}
 <label class="f">What is the goal?<input type="text" id="fName" data-f="name" maxlength="80" value="${esc(d.name)}" placeholder="${{kimchi:'Finish the portfolio page',cheese:'Complete the SQL course',wine:'Land a new job',cow:'Go to the gym'}[d.plot]}" autocomplete="off" enterkeyhint="done"></label>
 ${cow?`<label class="f">How many times?<input type="number" id="fCount" data-f="count" inputmode="numeric" min="1" max="365" value="${esc(d.count)}"></label>`:`<div class="f">Milestones<div id="steps">${d.steps.map((s,i)=>stepRow(s,i,d.ph)).join('')}</div><button type="button" class="mini plain" id="addStep">+ Add a milestone</button></div>`}
 <label class="f">Finish by<input type="date" id="fDue" data-f="due" min="${W()}" value="${esc(d.due)}" ${d.fixed?'disabled':''}></label>${d.fixed?'<div class="sub note">The date is fixed once the first milestone is done.</div>':''}
 <div class="sub note" id="why"></div>`,foot(d.id?'Save':'Plant it'));
 const made=()=>({plot:d.plot,steps:cow?[]:d.steps.filter(s=>s.t.trim()).map(s=>({t:s.t.trim(),d:!!s.d})),count:cow?Math.min(365,Math.max(1,Math.round(+d.count)||1)):0,due:d.due||null}),upd=el=>{if(el?.id==='fDue')d.dueSet=true;const g=made(),T0=R.goalPay(g),n=R.goalTotal(g);$('#why').textContent=`Pays ${T0} coins${n>1?`, ${Math.floor(T0/n)} for each ${cow?'time':'milestone'}`:''}. Finish by ${toDay(R.goalBy(g))} and you get another ${T0}.`};
 formEvents((k,v)=>{if(k==='plot'&&v!==d.plot){d.plot=v;T.go(v)}},upd,()=>{const t=d.name.trim();if(!t)return bad('#fName');const g=made();if(!d.fixed&&!(g.due>=W()))return bad('#fDue');if(!cow&&!g.steps.length)g.steps=[{t:'Done',d:false}];draft=null;
  if(d.id){const o=X.goals[d.id];if(o){const n=R.goalDone({...o,...g})>=R.goalTotal({...o,...g});if(n!==!!o.doneOn)progress({...o,t,...g},{t,...g});else quiet(patch('goals',d.id,{t,...g}))}}else quiet(put('goals',uid(),{t,...g,n:0,paid:0,doneOn:null,made:Date.now()}));refresh();T.toast(d.id?'Saved':'Planted. Tick a milestone to help it grow.')});upd()}

/* ---------- shops ---------- */
const stock=id=>[...SHOPS[id].items.map(([m,t,c,s],i)=>({m,t,c,s,k:id+i})),...Object.values(X.treats).filter(t=>t.shop===id).sort((a,b)=>a.made-b.made).map(t=>({m:picture(t.pic),t:t.t,c:t.c,s:'Your own treat',k:t.id,own:t.id,fresh:R.treatOpen(t)}))];
function renderShop(id){if(id==='bank')return renderBank();if(!live())return waiting();if(draft)return draft.kind==='gift'?giftForm():treatForm(id);const s=SHOPS[id],b=bal(),open=R.shopOpen(X),w=W(),last=lastBuy&&X.led[lastBuy];const count=k=>Object.values(X.led).filter(l=>l.kind==='buy'&&l.item===k&&R.monthOf(l.day)===M()).length;
 shell(ic(s.em),s.col+'33',s.name,s.tag,`${last&&last.shop===id?`<div class="card served"><h4><span>${esc(last.t)}</span><button class="mini plain" data-a="undo">Undo</button></h4><div class="sub">${last.amt} coins. Now go and have it for real.</div></div>`:open||gift?'':`<div class="card"><h4><span>Back shortly</span></h4><div class="sub">The shops open once today's dishes are served, or at ${closeAt()}.</div></div>`}
 ${gift?'':'<div class="ownrow"><button class="mini plain" data-a="own">+ Add your own treat</button><span>Only you see it</span></div>'}
 ${stock(id).map((it,i)=>`<div class="item"><div class="em">${ic(it.m)}</div><div><b>${esc(it.t)}${count(it.k)?`<span class="owned">×${count(it.k)}</span>`:''}</b><span>${esc(it.s)}${it.own?`${it.fresh?` · <button class="link" data-a="edit" data-id="${esc(it.own)}">edit</button>`:''} · <button class="link" data-a="rm" data-id="${esc(it.own)}">remove</button>`:''}</span></div>${gift?`<button class="buy give" data-a="give" data-i="${i}">Treat</button>`:`<button class="buy ${!open||b.wallet-it.c< -R.DEBT?'poor':''}" data-a="buy" data-i="${i}" aria-label="Buy ${esc(it.t)} for ${it.c} coins"><span class="coin"></span>${fmt(it.c)}</button>`}</div>`).join('')}
 <button class="link" data-a="ask">Ask for an item in every town</button>`,`<label class="gift"><input type="checkbox" id="gift" ${gift?'checked':''}>${ic('gift','sm')}<span>Treat a friend from the friends pot</span></label>`,'‹ Back<i> to the street</i>');
 $('#gift').onchange=e=>{gift=e.target.checked;rerender()};
 act({buy:e=>{const it=stock(id)[+e.dataset.i],no=t=>{e.classList.remove('shake');void e.offsetWidth;e.classList.add('shake');T.toast(t)};if(!R.shopOpen(X))return no('Back shortly. Serve today\'s dishes first.');const have=bal().wallet;if(have-it.c< -R.DEBT)return no(`${fmt(it.c-have)} coins to go`);
   lastBuy=uid();T.fly('#wCoins',e);quiet(put('led',lastBuy,{kind:'buy',day:w,amt:it.c,t:it.t,item:it.k,shop:id,at:Date.now()}));T.bought(id,it.m);T.toast(have<it.c?`${it.t}, on credit. You owe ${fmt(it.c-have)} coins.`:`Enjoy: ${it.t.toLowerCase()}!`)},
  undo:()=>{quiet(del('led',lastBuy));lastBuy=null},give:e=>{const it=stock(id)[+e.dataset.i];draft={kind:'gift',t:it.t,m:it.m,shop:id,who:'',amt:'',steps:[]};giftForm()},ask:()=>feedback('item',id),own:()=>{draft={kind:'treat',t:'',c:'',pic:'gift',steps:[]};treatForm(id)},edit:e=>{const t=X.treats[e.dataset.id];if(t&&!R.treatOpen(t)){T.toast(SETTLED);rerender()}else if(t){draft={kind:'treat',id:t.id,t:t.t,c:t.c,pic:picture(t.pic),mine:true,made:t.made,steps:[]};treatForm(id)}},rm:e=>quiet(del('treats',e.dataset.id))})}
const SETTLED='This treat is settled now. You can remove it and add a new one.';
/* the shop's own drawings come first in the picker, then all the others */
const shelf=id=>[...new Set(['gift',...SHOPS[id].items.map(i=>i[0]),...Object.keys(PICTURES)])].filter(k=>PICTURES[k]);
function treatForm(id){const d=draft;shell(ic(d.pic),SHOPS[id].col+'33','Your own treat',SHOPS[id].name,`<label class="f">What is it?<input type="text" id="fName" data-f="t" maxlength="50" value="${esc(d.t)}" placeholder="Something you would enjoy" autocomplete="off"></label><label class="f">Price in coins<input type="number" id="fCoins" data-f="c" inputmode="numeric" min="5" max="50000" value="${esc(d.c)}" placeholder="120"></label><div class="sub note">A full day of work is about 80 coins. You can change a treat for ${R.TREAT_MIN} minutes after adding it, then it stays as it is.</div><div class="f">Picture</div><div class="pics" data-seg="pic" role="group" aria-label="Picture">${shelf(id).map(k=>`<button type="button" data-v="${k}" aria-pressed="${k===d.pic}" aria-label="${PICTURES[k][0]}" title="${PICTURES[k][0]}">${ic(k)}</button>`).join('')}</div>`,foot(d.id?'Save':'Put it on the shelf'));
 const show=k=>{d.pic=k;$('#panel .logo').innerHTML=ic(k);document.querySelectorAll('.pics button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===k))};
 /* the picture follows the name until one is picked by hand */
 formEvents((_,k)=>{d.mine=true;show(k)},e=>{if(e.id==='fName'&&!d.mine){const k=suggest(d.t)||'gift';if(k!==d.pic)show(k)}},()=>{const t=d.t.trim(),c=Math.round(+d.c);if(!t)return bad('#fName');if(!(c>=5&&c<=50000))return bad('#fCoins');if(d.id&&!R.treatOpen(d,1)){draft=null;T.toast(SETTLED);return refresh()}draft=null;quiet(put('treats',d.id||uid(),{shop:id,t,c,pic:d.pic,made:d.made||Date.now()}));refresh()})}
function giftForm(){const d=draft;shell(ic('gift'),'#f9d3dc','Treat a friend',`${fmt(bal().owed)} in the friends pot`,`<label class="f">What did you buy?<input type="text" id="fName" data-f="t" maxlength="60" value="${esc(d.t)}" placeholder="Dinner" autocomplete="off"></label>${F.whoField(d)}<label class="f">Real cost<input type="number" id="fAmt" data-f="amt" inputmode="decimal" min="1" value="${esc(d.amt)}"></label><div class="sub note">This is real money from the pool. It costs no coins.</div>`,foot('Log it'));
 F.whoPicked(d);formEvents((_,v)=>{d.fid=v;F.whoPicked(d)},()=>{},()=>{const t=d.t.trim(),a=Math.round(+d.amt*100)/100,f=F.byId(d.fid),who=f?f.name:d.who.trim();if(!t)return bad('#fName');if(F.any()&&!d.fid)return bad('#fWhoFor');if(!(a>0&&a<1e8))return bad('#fAmt');draft=null;quiet(put('led',uid(),{kind:'gift',day:W(),amt:a,t,who,...(f?{fid:f.id}:{}),at:Date.now()}));if(d.shop)T.bought(d.shop,'gift');T.toast(who?`Logged for ${who}`:'Logged');refresh()})}

/* ---------- the chef's quarters ---------- */
function renderQuarters(){if(!live())return waiting();const now=R.clock.now(),d=today(),h=now.getHours(),off=R.chefOff(X,T.tod()===2),early=h<R.hoursFor(X.set,d).open,up=R.hourName(R.hoursFor(X.set,early?d:R.addDays(d,1)).open),left=R.needed(X,W()).filter(t=>!t.servedOn).length,nap=!shut()&&!early&&h<R.NIGHT;
 shell(ic('cloche'),'#dfe4f7',"Chef's quarters",!off?'Nobody in, the chef is downstairs':nap?'Having a nap':`Asleep until ${up}`,off?empty(shut()?'The kitchen is closed':early&&left?'Too early to cook':'Everything is served',shut()?'Good night. A new day starts at midnight.':early&&left?`Serve a ticket before ${up} and the chef gets up to help.`:'A new ticket for today gets the chef out of bed.')
  :empty(left?`${pl(left,'ticket')} to go`:'All served',"At night, once today's tickets are served or you close the day, the chef comes up here to sleep."));act({})}

/* ---------- coin jar ---------- */
function renderJar(){if(!live())return waiting();const b=bal(),t=R.tally(X,W()),mo=X.months[M()],log=Object.values(X.led).filter(l=>['buy','goal','off','save'].includes(l.kind)&&l.amt).sort((a,q)=>q.at-a.at).slice(0,12),rate=R.saveRate(mo.run);
 shell(ic('jar'),'#fdeeb8','Coin jar',b.wallet<0?'You are in debt':`${fmt(b.wallet)} coins to spend`,`<div class="card"><h4><span>In the jar</span><em class="${b.wallet<0?'debt':''}">${fmt(b.wallet)}</em></h4><div class="sub">${b.wallet<0?'New coins pay this back first. It costs 3% on the 1st.':t.pay?`${t.pay} more land tonight at ${closeAt()}.`:shut()?'Today is closed and its coins are in.':'Serve a dish and its coins land at closing time.'} You get ${R.ALLOW} coins on the 1st of each month.</div></div>
 <div class="card"><h4><span>Savings</span><em>${fmt(b.save)}</em></h4><div class="sub">Earns ${rate}% on the 1st. The rate grows by half a point for every month you keep something in, up to 6%.</div><div class="row"><button class="mini" data-a="in" data-n="50" ${b.wallet<50?'disabled':''}>Save 50</button><button class="mini" data-a="in" data-n="${Math.max(0,b.wallet)}" ${b.wallet<1?'disabled':''}>Save all</button><button class="mini plain" data-a="out" data-n="${Math.min(50,b.save)}" ${b.save<1?'disabled':''}>Take ${Math.min(50,b.save)||50}</button></div></div>
 ${log.length?'<h5>Lately</h5>'+log.map(l=>`<div class="line"><span>${esc(l.kind==='save'?l.amt>0?'To savings':'From savings':l.kind==='off'?'Extra day off':l.t)}</span><span>${l.kind==='goal'?(l.amt>0?'+':''):l.amt>0?'−':'+'}${fmt(l.kind==='goal'?l.amt:Math.abs(l.amt))}</span></div>`).join(''):''}`);
 const mv=n=>{if(n)quiet(put('led',uid(),{kind:'save',day:W(),amt:n,at:Date.now()}))};act({in:e=>mv(Math.min(+e.dataset.n,Math.max(0,bal().wallet))),out:e=>mv(-Math.min(+e.dataset.n,bal().save))})}

/* ---------- bank ---------- */
function renderBank(){if(!live())return waiting();if(draft)return giftForm();const b=bal(),m=M(),t=R.tally(X,W()),gifts=Object.values(X.led).filter(l=>l.kind==='gift').sort((a,q)=>q.at-a.at).slice(0,8),part=X.months[m].from>m+'-01',p=v=>Math.max(0,v/b.total*100);
 shell(ic('bank'),'#f2d27a55','Cash Pool Bank',`${R.monthName(m)}, your real money`,`<div class="big">${fmt(b.total)}</div><div class="sub" style="margin-bottom:12px">${part?`for the days left in ${R.monthName(m)} when you started (${fmt(b.pool)} for a full month)`:`in the pool for ${R.monthName(m)}`}</div>
 <div class="split three"><i style="width:${p(b.saved)}%"></i><i style="width:${p(b.friends)}%"></i></div>
 <div class="legend"><span><u style="background:#5fbf6c"></u>Saved <b>${fmt(b.saved)}</b></span><span><u style="background:#e98a78"></u>Friends <b>${fmt(b.friends)}</b></span><span><u style="background:#fff9ef"></u>Open <b>${fmt(b.left)}</b></span></div>
 <div class="item"><div class="em">${ic('check')}</div><div><b>${pl(b.dishes+t.served.length,'ticket')} served</b><span>Each day holds ${fmt(b.pool/R.dim(m))}. What you serve is saved.</span></div><div></div></div>
 <div class="item"><div class="em">${ic('flame')}</div><div><b>${pl(b.worked+(t.worked?1:0),'working day')}</b><span>${b.perfect?pl(b.perfect,'day')+' with every dish served':'Serve every dish to save the whole day'}</span></div><div></div></div>
 <div class="item"><div class="em">${ic('sun')}</div><div><b>${t.off?'Today is safe':`Today: ${fmt(t.saved)} saved`}</b><span>${t.off?'A day off keeps its full share':`${fmt(t.friends)} goes to friends if you stop here`}</span></div><div></div></div>
 ${F.potCard(b)}
 ${gifts.map(l=>`<div class="line"><span>${esc(l.t)}${l.who?' for '+esc(l.who):''}</span><span>${fmt(l.amt)} ${R.monthOf(l.day)===m?`<button class="link" data-a="rm" data-id="${esc(l.id)}" data-sure="sure?">remove</button>`:''}</span></div>`).join('')}
 <button class="mini plain" data-a="set">Change the amount</button>`,'','‹ Back to the plaza');
 $('#items').onchange=e=>{if(e.target.dataset.split)F.split(e.target.dataset.split,e.target.checked)};
 act({gift:e=>{F.stopChoosing();draft={kind:'gift',t:'',who:'',amt:'',fid:e.dataset.id,steps:[]};giftForm()},split:()=>{F.choose();rerender()},pals:()=>F.show(),rm:e=>quiet(del('led',e.dataset.id)),set:settings})}

/* ---------- cards over the town: first visit, sign in, last night's bill ---------- */
function sheet(kind,html,wire){if(sheetOn===kind)return;sheetOn=kind;const s=$('#sheet');
 if(kind==='nosetup')html='<h3>Nearly there</h3><p>This town has no database yet. Fill in config.js with the address and public key of your Supabase project.</p>';
 if(kind==='setup'){html=`<h3>Open your kitchen</h3><p>The cash pool is real money you set aside each month. The more you finish, the more of it you keep. The rest goes on treats for friends.</p><p class="sub">Your days start counting from here. Hours can change any day, the amount from next month.</p><label class="f">Real money in the pool each month<input type="number" id="uPool" inputmode="numeric" min="1" max="10000000" value="3000"></label><p class="sub" id="uNote"></p><div class="row two"><label class="f">Opens<select id="uOpen">${Array.from({length:13},(_,h)=>`<option value="${h}" ${h===6?'selected':''}>${R.hourName(h)}</option>`).join('')}</select></label><label class="f">Closes<select id="uClose">${Array.from({length:10},(_,i)=>i+15).map(h=>`<option value="${h}" ${h===23?'selected':''}>${R.hourName(h)}</option>`).join('')}</select></label></div><button class="back go" id="uGo">Open the kitchen</button>`;
  wire=()=>{const g=()=>({pool:Math.round(+$('#uPool').value),hours:[{from:'2000-01-01',open:+$('#uOpen').value,close:+$('#uClose').value}]}),n=()=>{const q=g(),w=R.workday(q),m=R.monthOf(w),k=R.dim(m)-Number(w.slice(8))+1;$('#uNote').textContent=q.pool>0?`${R.monthName(m)} counts ${k===R.dim(m)?'in full':`only the ${pl(k,'day')} left, so ${fmt(q.pool/R.dim(m)*k)} is in play`}.`:''};n();$('#uPool').oninput=n;$('#uClose').onchange=n;
   $('#uGo').onclick=async()=>{const q=g();if(!(q.pool>0))return bad('#uPool');const w=R.workday(q),m=R.monthOf(w);$('#uGo').disabled=true;try{await put('months',m,{month:m,from:w,pool:q.pool,wallet:R.ALLOW,save:0,run:0,owed:0});await put('set','main',{...q,start:w,thru:R.addDays(w,-1),seen:R.addDays(w,-1)});fresh=true;refresh();T.open().then(()=>{fresh=false;T.welcome();refresh()})}catch(e){$('#uGo').disabled=false}}}}
 s.innerHTML=`<div class="chip box">${html}</div>`;s.classList.add('on');wire&&wire()}
function closeSheet(){sheetOn=false;$('#sheet').classList.remove('on')}
/* cards that stand in front of the town; they stay up until the clouds have covered them */
const uncard=()=>{if(sheetOn==='setup'||DOORS[sheetOn])closeSheet()},asking=()=>/^(signedout|recovery|nosetup)$/.test(store.state)||sheetOn==='setup';
/* the front door: sign in, open a new town, forgotten password */
/* someone who has never signed in here is shown the way in for new people first */
const known=()=>{try{return !!localStorage.getItem('township-been')}catch(e){return true}},been=()=>{try{localStorage.setItem('township-been','1')}catch(e){}};
const DOORS={
 signin:{h:'Sign in to your town',p:'Your tasks, coins and cash pool are waiting.',f:['email','pass'],go:'Open the door',alt:[['signup','New here? Start a town'],['forgot','Forgot your password?']],run:v=>auth.signIn(v.email,v.pass)},
 signup:{h:'Start a town',p:'Township is a to-do list that runs a little town. Your tasks become kitchen tickets, serving them earns coins, and coins pay for treats you give yourself. Your town is private: a friend you add sees your totals, never your tasks.',hint:'Keep this password safe. Not everyone can be sent a new one by email yet.',f:['email','new'],go:'Start my town',alt:[['signin','I already have a town']],run:async v=>{if(!await auth.signUp(v.email,v.pass))door('sent','',v.email)}},
 forgot:{h:'Forgot your password?',p:'I will email you a link to choose a new one.',f:['email'],go:'Send the link',alt:[['signin','Back to sign in']],run:async v=>{await auth.forgot(v.email);door('sent','',v.email)}},
 newpass:{h:'Choose a new password',p:'Then you go straight to your town.',f:['new'],go:'Save and open',alt:[],run:v=>auth.newPassword(v.pass)},
 sent:{h:'Check your email',f:[],alt:[['signin','Back to sign in']]}};
let mail='';
function door(kind,note='',to=''){const D=DOORS[kind];if(sheetOn===kind&&!note)return;sheetOn=false;const pass=D.f.includes('new')?'new-password':'current-password';
 sheet(kind,`<form id="door" novalidate><h3>${D.h}</h3><p>${to?`I sent a link to ${esc(to)}. Open it on this device to go on.`:`${kind==='signup'&&F.pending()?'A friend invited you. ':''}${D.p}`}</p>
 ${D.f.includes('email')?`<label class="f">Email<input type="email" id="uMail" name="email" autocomplete="username" autocapitalize="none" spellcheck="false" inputmode="email" value="${esc(mail)}"></label>`:''}${D.f.length>1||D.f[0]==='new'?`<label class="f">Password${pass==='new-password'?' (8 characters or more)':''}<input type="password" id="uPass" name="password" autocomplete="${pass}"></label>`:''}
 ${D.hint?`<p class="sub">${D.hint}</p>`:''}<p class="err" id="uErr" role="alert">${esc(note)}</p>${D.go?`<button class="back go" id="uDoor">${D.go}</button>`:''}<div class="row small">${D.alt.map(([k,t])=>`<button type="button" data-door="${k}">${t}</button>`).join('')}</div></form>`,()=>{
  const F=$('#door'),err=t=>{$('#uErr')&&($('#uErr').textContent=t)};F.querySelectorAll('[data-door]').forEach(b=>b.onclick=()=>{mail=$('#uMail')?.value.trim()||mail;door(b.dataset.door)});if(T.keyboard)F.querySelector('input:placeholder-shown,input')?.focus();
  F.onsubmit=async e=>{e.preventDefault();const v={email:$('#uMail')?.value.trim()||'',pass:$('#uPass')?.value||''},b=$('#uDoor');if(!b||b.disabled)return;err('');
   if($('#uMail')){mail=v.email;if(!/^\S+@\S+\.\S+$/.test(v.email)){err('Type your email address.');return bad('#uMail')}}if($('#uPass')&&v.pass.length<(pass==='new-password'?8:1)){err(pass==='new-password'?'Use at least 8 characters.':'Type your password.');return bad('#uPass')}
   b.disabled=true;b.textContent='One moment';try{await D.run(v)}catch(x){if(b.isConnected){b.disabled=false;b.textContent=D.go;err(x.message)}}}})}
/* the bill: every day that closed since you last looked */
function news(){if(stale())return;const seen=X.set.seen||X.set.thru;if(seen>=X.set.thru||T.busy()||draft)return;const days=Object.values(X.days).filter(d=>d.day>seen&&d.day<=X.set.thru).sort((a,b)=>a.day<b.day?-1:1),done=()=>quiet(patch('set','main',{seen:X.set.thru}));
 const mo=Object.values(X.months).filter(m=>m.last&&m.from>seen&&m.from<=W()).sort((a,b)=>a.month<b.month?1:-1)[0];if(!days.length&&!mo)return done();const sum=days.reduce((s,d)=>s+d.pay,0),one=days.length===1?days[0]:null,sv=days.reduce((s,d)=>s+d.saved,0),fr=days.reduce((s,d)=>s+d.friends,0),gone=days.flatMap(d=>d.gone),blank=R.diffDays(seen,X.set.thru)-days.length,L=days[days.length-1];
 sheet('news',`<h3>${one?`${toDay(one.day)}, closed`:days.length?`${days.length} days closed`:'A new month'}</h3>${one?(one.pay?`<div class="tally">${tallyRows(one)}</div>`:`<p>${one.off?'A day off. Your streak is safe.':'Nothing was served, so the streak starts again.'}</p>`):days.length?`<div class="tally">${days.slice(-6).map(d=>`<div><span>${toDay(d.day)}</span><b>+${d.pay}</b></div>`).join('')}<div class="sum"><span>Total</span><b>+${fmt(sum)}</b></div></div>`:''}
 ${days.length?`<p class="sub">Cash pool: ${fmt(sv)} saved, ${fmt(fr)} to friends.${L.missed.length&&L.day===X.set.thru&&L.missed.length>L.gone.length?` ${pl(L.missed.length-L.gone.length,'ticket')} carried over.`:''}${blank>0&&days.length?` ${pl(blank,'more day')} closed with nothing served.`:''}${gone.length?` Expired after two weeks: ${gone.map(esc).join(', ')}.`:''}</p>`:''}
 ${mo?`<div class="card"><h4><span>${R.monthName(R.prevMonth(mo.month))} is done</span></h4><div class="sub">You saved ${fmt(mo.last.saved)}. ${fmt(mo.last.friends)} goes to friends, and the pot now holds ${fmt(mo.owed)}. Your allowance of ${mo.allow} coins is in the jar${mo.interest?`, with ${mo.interest} in interest on your savings`:''}${mo.debt?`, less ${mo.debt} for your debt`:''}.</div></div>`:''}<button class="back go" id="ok">${shut()?'See you tomorrow':'Start the day'}</button>`,()=>{$('#ok').onclick=()=>{if(sum)T.fly('#ok','#wCoins');closeSheet();done();refresh()}})}

/* ---------- start ---------- */
let closing=null;const close=()=>closing||=settle().finally(()=>{closing=null});
async function tick(){if(live()){await close();refresh()}}
/* sync normally arrives on its own; reading again every few minutes covers a dropped connection */
const sync=()=>{if(live()&&!document.hidden)reload()};
async function start(){connect(()=>{refresh();if(live())close().then(r=>r&&refresh())},()=>T.toast('That did not save. Check your connection.')).catch(e=>{console.error(e);store.state='lost';refresh()});
 setInterval(tick,30000);setInterval(sync,180000);document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}if(hid&&Date.now()-hid>AWAY)greeted=false;turn();tick()});for(const e of ['pointermove','pointerdown','keydown'])addEventListener(e,turn,{capture:true,passive:true})}
return {start,refresh,openTicket,openTask,openGoal,home,isForm:()=>!!draft,cancel,chat:()=>chat(),partyDue:()=>live()&&partyDue(),ready:live,closeAt,tick,uncard,asking,
 render:id=>{look=null;current=null;if($('#items'))$('#items').scrollTop=0;
  if(id==='rail')show(renderRail);else if(id==='new')show(()=>draft?taskForm():renderBook());else if(id==='book')show(renderBook);else if(id==='jar')show(renderJar);else if(id==='quarters')show(renderQuarters);else if(R.PLOTS[id])show(()=>renderPlot(id));else show(()=>renderShop(id))},
 closed:()=>{current=null;openId=null;look=null;draft=null;gift=false;lastBuy=null;$('#panel').classList.remove('form');refresh()}}}
