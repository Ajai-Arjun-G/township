/* Township rules: every number in the game comes from here. Pure functions, no page and no storage.
   Days are 'YYYY-MM-DD' strings in the player's own time zone. A day D closes at its closing hour;
   from then on, new work counts for the next day. */
export const clock={off:0,now(){return new Date(Date.now()+clock.off)}};
const p2=n=>String(n).padStart(2,'0');
export const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`;
export const toDate=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
export const addDays=(s,n)=>{const d=toDate(s);d.setDate(d.getDate()+n);return iso(d)};
export const diffDays=(a,b)=>Math.round((toDate(b)-toDate(a))/864e5);
export const monthOf=s=>s.slice(0,7);
export const dim=m=>{const [y,k]=m.split('-').map(Number);return new Date(y,k,0).getDate()};
export const nextMonth=m=>monthOf(addDays(m+'-28',5));
export const prevMonth=m=>monthOf(addDays(m+'-01',-1));
export const isWeekend=s=>[0,6].includes(toDate(s).getDay());
export const monthName=m=>toDate(m+'-01').toLocaleDateString('en-GB',{month:'long'});
export const dayName=s=>toDate(s).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
export const hourName=h=>`${p2(h%24)}:00`;

/* ---------- sizes, stations and the automatic guess ---------- */
export const SIZES={habit:{n:'Habit',c:5,cap:2},small:{n:'Small',c:10,cap:4},regular:{n:'Regular',c:20,cap:7},big:{n:'Big',c:35,cap:10}};
const ORDER=['habit','small','regular','big'];
export const STATIONS={
 career:{n:'Career',d:['Filter coffee','Aloo tikki','Masala dosa','Potato gratin'],w:/\b(interview|resume|cv|cover letter|job|appl(y|ication)|recruit|linkedin|leetcode|dsa|practice question|portfolio|referral|career|internship)/i},
 cooking:{n:'Cooking',d:['Papad','Garlic bread','Lasagne','Sunday roast'],w:/\b(cook|bake|meal prep|breakfast|lunch|dinner|recipe|grocer|marinate|batter|curry|biryani)/i},
 admin:{n:'Admin',d:['Cookie','Salad','Sandwich','Layer cake'],w:/\b(e-?mail|reply|bill|pay|rent|bank|tax|appointment|paperwork|form|renew|insurance|call|passport|visa|document|invoice|landlord|book (a|an|the)?\s*(ticket|flight|appointment|doctor|dentist))/i},
 house:{n:'House',d:['Bread','Fries','Stew','Family banquet'],w:/\b(iron|laundry|clothes|dish|utensil|bottle|water (the )?plants?|fill|sweep|mop|vacuum|clean|tidy|trash|garbage|bin|bed|dust|bathroom|kitchen|room|fix|repair|organi[sz]e|declutter)/i},
 body:{n:'Body',d:['Fresh juice','Smoothie bowl','Grilled chicken plate','Roast'],w:/\b(gym|run|jog|walk|exercise|workout|yoga|stretch|sleep|doctor|dentist|swim|cycle|push-?ups?|steps|skincare|vitamins?|medicine|drink water|meditat|shower|brush|floss|physio)/i},
 learning:{n:'Learning',d:['Tea','Soup of the day','Pasta','Thali'],w:/\b(course|lesson|learn|study|read|book|chapter|topic|language|duolingo|tutorial|lecture|class|exam|assignment|homework|revise|revision|notes?|practi[cs]e|draw|sketch|write|code|coding|project)/i},
 house_special:{n:'House special',d:['Lemonade','Toast','Pizza','Feast platter'],w:/$^/}};
const HABIT=/\b(drink (some )?water|make (the|my) bed|brush|floss|vitamins?|medicine|skincare|stretch|meditat|journal|read (\d|a few|some)\d* ?(pages?|minutes?|mins?)?|duolingo|gratitude|wake up|sleep (by|before|early)|no phone)/i;
const BIG=/\b(mock|deep clean|interview prep|full|project|assignment|exam|thesis|presentation|report|move house|paint|biryani|meal prep|taxes|spring clean|marathon|long run|declutter|whole|entire|all day|build)/i;
const SMALL=/\b(reply|e-?mail|text|call|wash (the )?bottles?|bottles?|fill|water (the )?plants?|trash|garbage|bin|send|order|print|book|schedule|sketch|drawing|draw|check|tidy|buy|pick up|renew|walk)/i;
export function gauge(name,steps=[]){const s=String(name||''),n=steps.length;let k=BIG.test(s)?3:HABIT.test(s)&&n<3?0:SMALL.test(s)?1:2;if(k<3&&k>0&&n>=5)k++;if(n>=9)k=3;return ORDER[k]}
export function station(name){for(const k in STATIONS)if(STATIONS[k].w.test(name||''))return k;return 'house_special'}
export function dishOf(t,day){const k=isWeekend(day)&&!t.goal?'house_special':station(t.t);return {station:STATIONS[k].n,dish:STATIONS[k].d[ORDER.indexOf(t.size)]}}

/* ---------- what one ticket is worth ---------- */
export const isDish=t=>t.size!=='habit';
export const baseCoins=t=>{const z=SIZES[t.size]||SIZES.regular;return z.c+Math.min(z.cap,Math.max(0,(t.steps||[]).length-2))};
export const EXPIRE=14;
export const lateDays=(t,day)=>t.hid?0:Math.max(0,diffDays(t.first||t.plan,t.servedOn||day));
export const lateFactor=(t,day)=>Math.max(.5,1-lateDays(t,day)*(t.size==='big'?.08:.1));
export const signature=streak=>Math.min(3,Math.floor((streak||0)/7));
export const taskCoins=(t,day)=>Math.max(1,Math.round(baseCoins(t)*lateFactor(t,day)))+signature(t.sig);

/* ---------- the calendar ---------- */
export function hoursFor(set,day){let h={open:6,close:23};for(const q of [...(set.hours||[])].sort((a,b)=>a.from<b.from?-1:1))if(q.from<=day)h=q;return h}
/* the day new work counts for: today, or tomorrow once today is closed, by the clock or by hand (closed through today) */
export function workday(set,now=clock.now()){const d=iso(now);return now.getHours()>=hoursFor(set,d).close||set.thru===d?addDays(d,1):d}
/* closed for today: tomorrow can be planned, but nothing can be served before it starts at midnight */
export const shut=(set,now=clock.now())=>workday(set,now)>iso(now);
/* tickets that were served for a day that had already closed, on a device that did not know yet */
export const strays=X=>Object.values(X.tasks).some(t=>t.servedOn&&t.servedOn<=X.set.thru);
/* a week runs from Monday to Sunday; it is known by its Monday */
export const weekOf=day=>addDays(day,-(toDate(day).getDay()+6)%7);
/* a weekly ticket can be served on any day of its week: it stays on the rail until then, and Sunday is its last day */
export const weekly=t=>t.repeat==='weekly';
const doneBefore=(h,day)=>!!h.last&&h.last<day&&weekOf(h.last)===weekOf(day);
/* does this ticket have to be served on this day? an open weekly one can wait until Sunday */
export const dueOn=(t,day)=>!t.hid||!weekly(t)||day===addDays(weekOf(day),6);
export function scheduled(h,day){if(day<h.start||(h.end&&day>=h.end))return false;const w=toDate(day).getDay();return h.repeat==='daily'||(h.repeat==='weekdays'&&w>0&&w<6)||(weekly(h)&&!doneBefore(h,day))}
export const instId=(h,day)=>`h_${h.id}_${weekly(h)?weekOf(day):day}`;
export const instance=(h,day,isOff)=>({id:instId(h,day),hid:h.id,t:h.t,size:h.size,steps:h.steps.map(t=>({t,d:false})),plan:day,first:day,made:h.made||0,repeat:h.repeat,sig:runNow(h,day,isOff),virtual:true});
export function prevSched(h,day,isOff){for(let i=1;i<=40;i++){const d=addDays(day,-i);if(d<h.start)return null;if(scheduled(h,d)&&!(isOff&&isOff(d)))return d}return null}
/* streak a repeating ticket will have once it is served on this day */
export const runNow=(h,day,isOff)=>h.last===day?h.streak:weekly(h)?h.last&&weekOf(h.last)===addDays(weekOf(day),-7)?(h.streak||0)+1:1:h.last&&h.last===prevSched(h,day,isOff)?(h.streak||0)+1:1;

/* every ticket on the rail for one day: planned, carried over and repeating */
export function dayTickets(X,day){const isOff=d=>!!X.led['off_'+d],out=[],here=new Set();
 for(const t of Object.values(X.tasks)){if(t.hid&&weekly(t)){if(weekOf(t.servedOn||t.plan)===weekOf(day)){here.add(t.hid);if(t.servedOn?t.servedOn===day:t.plan<=day)out.push(t)}}else if(t.hid){if(t.plan===day)out.push(t)}else if(t.servedOn?t.servedOn===day:t.plan<=day)out.push(t)}
 for(const h of Object.values(X.habits))if(scheduled(h,day)&&!here.has(h.id)&&!X.tasks[instId(h,day)])out.push(instance(h,day,isOff));
 return out.sort((a,b)=>(dueOn(b,day)-dueOn(a,day))||(isDish(b)-isDish(a))||(a.made||0)-(b.made||0)||(a.id<b.id?-1:1))}
/* the tickets that make up this day's work: a weekly one only counts on the day it is served, or on Sunday */
export const needed=(X,day)=>dayTickets(X,day).filter(t=>t.servedOn||dueOn(t,day));
export const shopOpen=(X,now=clock.now())=>{const d=iso(now),h=hoursFor(X.set,d),w=workday(X.set,now);if(w>d||now.getHours()<h.open||X.led['off_'+w])return true;const q=needed(X,w).filter(isDish);return q.length>0&&q.every(t=>t.servedOn)};

/* is the chef off to bed? Yes once the kitchen is closed, or at night when nothing is left to serve. In the small hours the
   chef sleeps until the kitchen opens, unless somebody is already up and serving. dark: the town's sky is set to night */
export const NIGHT=19;
export function chefOff(X,dark,now=clock.now()){if(shut(X.set,now))return true;const d=iso(now),h=now.getHours(),early=h<hoursFor(X.set,d).open,q=needed(X,d);
 return early&&!q.some(t=>t.servedOn)||(dark||early||h>=NIGHT)&&q.every(t=>t.servedOn)}

/* ---------- the tally of one day ---------- */
export function streakBefore(X,day){for(let i=1;i<=62;i++){const d=addDays(day,-i);if(d<X.set.start)return 0;const r=X.days[d];if(!r){if(X.led['off_'+d])continue;return 0}if(r.off&&!r.worked)continue;return r.worked?r.streak:0}return 0}
export function tally(X,day){const list=needed(X,day),off=!!X.led['off_'+day],served=list.filter(t=>t.servedOn===day),open=list.filter(t=>!t.servedOn),dishes=served.filter(isDish),before=streakBefore(X,day);
 const worked=dishes.length>0,perfect=worked&&!open.some(isDish),streak=worked?before+1:off?before:0,wk=isWeekend(day),h=hoursFor(X.set,day);
 const take=served.reduce((s,t)=>s+taskCoins(t,day),0),cut=toDate(day);cut.setHours(h.close-3,0,0,0);
 const early=perfect&&dishes.every(t=>(t.at||0)<=+cut),pct=perfect?Math.min(15,3+streak)*(early?2:1):0;
 const boosted=Math.round(take*(perfect&&wk?1.5:1)),wage=worked?Math.min(40,10+before):0,bonus=Math.round(boosted*pct/100),pay=boosted+wage+bonus;
 const m=X.months[monthOf(day)],share=(m?m.pool:X.set.pool)/dim(monthOf(day)),all=list.reduce((s,t)=>s+baseCoins(t),0),done=served.reduce((s,t)=>s+baseCoins(t),0);
 const k=off?1:worked&&all?done/all:0,saved=Math.round(share*k*100)/100;
 return {day,off,worked,perfect,early,weekend:perfect&&wk,streak,take,extra:boosted-take,wage,pct,bonus,pay,saved,friends:Math.round((share-saved)*100)/100,planned:list.filter(isDish).length,
  served:served.map(t=>({id:t.id,t:t.t,size:t.size,coins:taskCoins(t,day),dish:dishOf(t,day).dish})),missed:open.filter(isDish).map(t=>t.t),
  gone:open.filter(t=>!t.hid&&diffDays(t.first||t.plan,day)>=EXPIRE-1).map(t=>t.t)}}

/* ---------- wallet, savings, month end ---------- */
export const DEBT=200,ALLOW=300;
export function balance(X,m){const M=X.months[m];if(!M)return {wallet:0,save:0,saved:0,friends:0,owed:0,left:0,pool:0,gifts:0,worked:0,perfect:0,dishes:0};
 let w=M.wallet,s=M.save,saved=0,fr=0,gifts=0,worked=0,perfect=0,dishes=0,counted=0;
 for(const d of Object.values(X.days))if(monthOf(d.day)===m){w+=d.pay;saved+=d.saved;fr+=d.friends;worked+=d.worked?1:0;perfect+=d.perfect?1:0;dishes+=d.served.length;counted++}
 const share=M.pool/dim(m),from=M.from>m+'-01'?M.from:m+'-01',total=share*(dim(m)-Number(from.slice(8))+1);
 // days that closed with nothing on them have no record: their share goes to friends
 const last=X.set.thru<m+'-01'?null:X.set.thru<nextMonth(m)+'-01'?X.set.thru:addDays(nextMonth(m)+'-01',-1);const closed=last&&last>=from?diffDays(from,last)+1:0;fr+=Math.max(0,closed-counted)*share;
 for(const l of Object.values(X.led))if(monthOf(l.day)===m){if(l.kind==='buy'||l.kind==='off')w-=l.amt;else if(l.kind==='goal')w+=l.amt;else if(l.kind==='save'){w-=l.amt;s+=l.amt}else if(l.kind==='gift')gifts+=l.amt}
 return {wallet:Math.round(w),save:Math.round(s),pool:M.pool,total,saved,friends:fr,gifts,owed:(M.owed||0)+fr-gifts,carried:M.owed||0,left:Math.max(0,total-saved-fr),worked,perfect,dishes}}
/* the friends pot, split evenly between the friends in ids. What was bought for one of them this month comes out of their own part;
   what was bought for anyone else comes out of everyone's. Left-over money is split afresh each month. */
export function potShares(owed,gifts,ids){const given=Object.fromEntries(ids.map(i=>[i,0]));for(const g of gifts)if(g.fid in given)given[g.fid]+=g.amt;const each=(owed+Object.values(given).reduce((s,v)=>s+v,0))/(ids.length||1);
 return Object.fromEntries(ids.map(i=>[i,{given:given[i],left:each-given[i]}]))}
export const saveRate=run=>Math.min(6,2+.5*(run||0));
export function openMonth(X,m){const p=prevMonth(m),b=balance(X,p),P=X.months[p],rate=b.save>0?saveRate(P.run):0,interest=Math.round(b.save*rate/100),debt=b.wallet<0?Math.ceil(-b.wallet*.03):0;
 return {month:m,from:m+'-01',pool:X.set.pool,wallet:b.wallet+ALLOW-debt,save:b.save+interest,run:b.save>0?(P.run||0)+1:0,owed:Math.round(b.owed*100)/100,allow:ALLOW,interest,rate,debt,last:{saved:Math.round(b.saved),friends:Math.round(b.friends),dishes:b.dishes,worked:b.worked,perfect:b.perfect}}}
export const FREE_OFF=4;
export function offPrice(X,day){const n=Object.values(X.led).filter(l=>l.kind==='off'&&monthOf(l.day)===monthOf(day)&&l.day!==day).length;return n<FREE_OFF?0:400+100*(n-FREE_OFF)}

/* Close every finished day. Returns the writes in the order they must happen; X is updated as it goes. */
export function closeDays(X,upto){const W=[];let d=addDays(X.set.thru,1),guard=0;
 while(d<=upto&&guard++<1500){const m=monthOf(d);if(!X.months[m]){X.months[m]=openMonth(X,m);W.push(['set','months',m,X.months[m]])}
  if(!X.days[d]){const r=tally(X,d);if(r.served.length||r.missed.length||r.gone.length||r.off){X.days[d]=r;W.push(['set','days',d,r])}
   for(const t of Object.values(X.tasks))if(!t.servedOn&&!t.hid&&t.plan<=d&&diffDays(t.first||t.plan,d)>=EXPIRE-1){delete X.tasks[t.id];W.push(['del','tasks',t.id])}}
  X.set={...X.set,thru:d};d=addDays(d,1)}
 const m=monthOf(d);if(!X.months[m]){X.months[m]=openMonth(X,m);W.push(['set','months',m,X.months[m]])}
 W.push(['patch','set','main',{thru:X.set.thru}]);
 for(const t of Object.values(X.tasks)){if(t.servedOn&&t.servedOn<=X.set.thru){const r=X.days[t.servedOn];if(r&&r.served.some(s=>s.id===t.id)){W.push(['del','tasks',t.id]);delete X.tasks[t.id]}
    // served on another device while it was offline, after this day was tallied: it counts today instead
    else {W.push(['patch','tasks',t.id,{servedOn:d,...(t.hid?{plan:d}:{})}]);X.tasks[t.id]={...t,servedOn:d,...(t.hid?{plan:d}:{})}}}
  else if(t.hid&&!t.servedOn&&(weekly(t)?addDays(weekOf(t.plan),6):t.plan)<=X.set.thru){W.push(['del','tasks',t.id]);delete X.tasks[t.id]}}
 return W}

/* ---------- goals: four plots, slow dishes ---------- */
export const PLOTS={kimchi:{n:'Kimchi',term:'A week or so',mult:2,days:7},cheese:{n:'Cheese',term:'About a month',mult:4,days:30},wine:{n:'Wine',term:'Months',mult:6,days:90},cow:{n:'Cow milk',term:'Again and again',mult:0,days:30}};
export const goalTotal=g=>g.plot==='cow'?Math.max(1,g.count||1):Math.max(1,(g.steps||[]).length);
export const goalDone=g=>g.plot==='cow'?Math.min(goalTotal(g),g.n||0):(g.steps||[]).filter(s=>s.d).length;
export function goalPay(g){const n=goalTotal(g),mult=g.plot==='cow'?(n<=12?2:n<=30?4:6):PLOTS[g.plot].mult;return mult*(100+Math.min(50,5*n))}
/* the date to finish by; a goal without one gets the usual time for its plot */
export const goalBy=g=>g.due||addDays(iso(new Date(g.made||clock.now())),PLOTS[g.plot].days);
export const goalOnTime=(g,day)=>(g.doneOn||day)<=goalBy(g);
/* the amount is split evenly over the milestones, and finishing by the date pays all of it once more */
export function goalDue(g,k,day){const n=goalTotal(g),T=goalPay(g);return Math.floor(T*Math.min(k,n)/n)+(k>=n&&goalOnTime(g,day)?T:0)}

/* ---------- shops: prices from the approved list ---------- */
/* a treat people add can be changed for a few minutes, then it is settled; the database holds the same rule (treat_settles) */
export const TREAT_MIN=10,treatOpen=(t,extra=0)=>clock.now()-t.made<(TREAT_MIN+extra)*60000;
export const SHOPS={
 diner:{name:'Patty & Pop Diner',tag:'Burgers, dinners out and a slice of pie.',em:'cheeseburger',col:'#e0685a',items:[['fries','Quick bite',60,'Fries, or a small Taco Bell run'],['pie','Coffee and pie',80,'A sit-down treat'],['cheeseburger','Burger',100,'The classic'],['pancakes','Brunch',200,'A proper late breakfast'],['dine','Dining out',300,'A nice dinner'],['cloche','Fine dining',600,'Book a table, dress up']]},
 burger:{name:'Bun Rush Burgers',tag:'Fast, hot and loud. Order at the counter.',em:'fries',col:'#f2c14e',items:[['softserve','Soft serve',30,'Vanilla swirl'],['nuggets','Nuggets',60,'Dip included'],['wrap','Taco Bell run',120,'Medium, with extras'],['combo','Burger feast',300,'Burger, sides, drink'],['toybox','Order for the table',500,'The biggest burger night']]},
 bakery:{name:'Crumb & Kettle',tag:'Fresh bread, tarts and tea.',em:'croissant',col:'#f4b6c2',items:[['chai','Coffee or chai',30,'One good cup'],['croissant','Butter croissant',30,'Still warm'],['bun','Cinnamon bun',30,'Sticky glaze'],['tart','Coffee and cake',80,'Take your time'],['cake','Whole cake',200,'No reason needed']]},
 books:{name:'Pages & Co.',tag:'Books, and films for the evening.',em:'novel',col:'#7fa9c2',out:1,items:[['film','Cinema ticket',100,'One film'],['novel','Paperback',120,'Something new to read'],['film','Movie night with snacks',250,'Popcorn counts'],['hardback','Hardcover',250,'One for the shelf'],['boxset','Boxed set',500,'The whole series']]},
 florist:{name:'Petal Florist',tag:'Flowers, and good things for the home.',em:'tulip',col:'#a8cf9a',out:1,items:[['tulip','Fresh flowers',60,'For the table'],['mitt','Oven gloves',100,'Before you burn yourself'],['bowl','Baking set',300,'Tins, whisk, scale'],['oven','Convection oven',1500,'The big kitchen upgrade']]},
 toys:{name:'Toy Chest',tag:'Games and gadgets worth saving for.',em:'pad',col:'#b9a8e4',out:1,items:[['gem','Magic Chess diamonds',50,'Small pack'],['gem','Magic Chess diamonds, big pack',150,'Medium pack'],['cart','Indie game',300,'Short and sweet'],['cart','Full-price game',1000,'The one on your wishlist'],['pad','Controller',1200,'A month of saving'],['handheld','Nintendo Switch',3500,'A long-term goal'],['console','PS5',5000,'The big one']]}};
