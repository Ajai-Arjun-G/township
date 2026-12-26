import * as R from '../public/rules.js';import assert from 'assert';
const X=()=>({set:{start:'2026-12-21',thru:'2026-12-20',pool:3000,hours:[]},months:{'2026-12':{month:'2026-12',from:'2026-12-21',pool:3000,wallet:0,save:0,run:0,owed:0}},days:{},led:{},tasks:{},habits:{},goals:{}});
const at=(d,h)=>+new Date(d+'T'+String(h).padStart(2,'0')+':00');
const T=(id,size,plan,o={})=>({id,t:id,size,steps:[],plan,first:plan,...o});const near=(a,b)=>assert(Math.abs(a-b)<.2,a+' vs '+b);
assert.equal(R.gauge('Mock interview'),'big');assert.equal(R.gauge('Drink water'),'habit');assert.equal(R.gauge('Read 10 pages'),'habit');assert.equal(R.gauge('Email landlord'),'small');assert.equal(R.gauge('Ironing'),'regular');assert.equal(R.gauge('Pay the bill'),'regular');assert.equal(R.gauge('Deep clean kitchen'),'big');
for(const n of ['Mock interview','Pay the bill','Water plants','Read 10 pages','Gym','Cook dinner','Zzz'])console.log(n,R.gauge(n),R.dishOf({t:n,size:R.gauge(n)},'2026-12-22'));
{const x=X();x.tasks={a:T('a','regular','2026-12-21',{servedOn:'2026-12-21',at:at('2026-12-21',12)}),b:T('b','big','2026-12-21',{servedOn:'2026-12-21',at:at('2026-12-21',21)})};
 let r=R.tally(x,'2026-12-21');assert.equal(r.take,55);assert.equal(r.wage,10);assert.equal(r.pct,4);assert.equal(r.pay,55+10+2);near(r.saved,3000/31);
 x.tasks.b.at=at('2026-12-21',19);assert.equal(R.tally(x,'2026-12-21').pct,8);
 x.tasks.b.servedOn=null;r=R.tally(x,'2026-12-21');assert.equal(r.pct,0);assert.equal(r.pay,30);near(r.saved,3000/31*20/55);
 const w=R.closeDays(x,'2026-12-21');assert.equal(x.set.thru,'2026-12-21');assert(!x.tasks.a&&x.tasks.b);const b=R.balance(x,'2026-12');assert.equal(b.wallet,30);near(b.total,3000/31*11);near(b.saved+b.friends+b.left,b.total);
 assert.equal(R.taskCoins(x.tasks.b,'2026-12-23'),Math.round(35*.84));assert.equal(R.taskCoins({...x.tasks.b,size:'small'},'2027-01-09'),5);
 // long absence: expiry, month end, allowance
 R.closeDays(x,'2027-02-02');assert(!x.tasks.b);assert(x.months['2027-01']&&x.months['2027-02']);assert.equal(x.months['2027-01'].wallet,330);assert.equal(x.months['2027-02'].wallet,630);near(x.months['2027-01'].owed,3000/31*11-b.saved);near(x.months['2027-02'].owed,x.months['2027-01'].owed+3000);assert.equal(Object.keys(x.days).length,14)}
{const x=X(),d='2026-12-26';x.set.start=x.set.thru='2026-12-25';x.tasks={a:T('a','regular',d,{servedOn:d,at:at(d,22)})};const r=R.tally(x,d);assert.equal(r.extra,10);assert.equal(r.bonus,1);assert.equal(r.pay,41)}
{const x=X();x.set.thru='2026-12-21';for(let i=0;i<30;i++){const d=R.addDays('2026-12-22',i);x.tasks[d]=T(d,'regular',d,{servedOn:d,at:at(d,22)});if(i===5){delete x.tasks[d];x.led['off_'+d]={id:'off_'+d,kind:'off',day:d,amt:0}}}R.closeDays(x,'2027-01-20');assert.equal(x.days['2026-12-27'].off,true);assert.equal(x.days['2026-12-28'].streak,6);assert.equal(x.days['2027-01-20'].streak,29);assert.equal(x.days['2027-01-20'].wage,38);assert.equal(x.days['2027-01-20'].pct,15);assert.equal(x.days['2026-12-27'].friends,0)}
{const x=X();x.habits={h:{id:'h',t:'Drink water',size:'habit',steps:[],repeat:'daily',start:'2026-12-21',streak:6,last:'2026-12-20'}};let l=R.dayTickets(x,'2026-12-21');assert.equal(l.length,1);assert(!R.shopOpen(x,new Date('2026-12-21T12:00')));assert(R.shopOpen(x,new Date('2026-12-21T23:10')));
 x.habits.h.start='2026-12-01';assert.equal(R.runNow(x.habits.h,'2026-12-21'),7);assert.equal(R.taskCoins({...l[0],sig:7},'2026-12-21'),6);
 x.tasks['h_h_2026-12-21']={...l[0],servedOn:'2026-12-21'};const r=R.tally(x,'2026-12-21');assert(!r.worked);assert.equal(r.streak,0);assert.equal(r.wage,0);assert.equal(r.saved,0);assert.equal(r.pay,5);
 R.closeDays(x,'2026-12-21');assert.equal(Object.keys(x.tasks).length,0)
 // late sync
 x.tasks.z=T('z','small','2026-12-21',{servedOn:'2026-12-21'});R.closeDays(x,'2026-12-21');assert.equal(x.tasks.z.servedOn,'2026-12-22')}
{const x=X();x.months['2026-12'].save=1000;x.months['2026-12'].run=8;x.months['2026-12'].wallet=-100;const m=R.openMonth(x,'2027-01');assert.equal(m.interest,60);assert.equal(m.debt,3);assert.equal(m.wallet,197)}
{const g={plot:'kimchi',due:'2026-12-30',steps:[{d:0},{},{},{}]};assert.equal(R.goalPay(g),240);assert.equal(R.goalDue(g,2,'2026-12-24'),120);assert.equal(R.goalDue(g,4,'2026-12-30'),480);assert.equal(R.goalDue(g,4,'2026-12-31'),240);assert.equal(R.goalDue({...g,doneOn:'2026-12-29'},4,'2027-01-05'),480);assert.equal(R.goalBy({plot:'cheese',made:+new Date(2026,11,1,9)}),'2026-12-31')}
assert.equal(R.workday({hours:[]},new Date('2026-12-31T23:30')),'2027-01-01');assert.equal(R.nextMonth('2026-12'),'2027-01');assert.equal(R.prevMonth('2027-01'),'2026-12');
{const x=X();for(let i=1;i<=4;i++)x.led['o'+i]={kind:'off',day:'2026-12-0'+i,amt:0};assert.equal(R.offPrice(x,'2026-12-22'),400)}
console.log('ok');
{const {suggest,PICTURES,picture}=await import('../public/pictures.js'),want={'Lemon tart':'tart','Spring rolls':null,'A ring':'gem','Sweet potato fries':'fries','Reading lamp':null,'Cheesecake slice':'tart','Steam deck':'handheld','Cold coffee':'shake','Ice-cream':'softserve','Tea':'chai','Movie tickets':'film','Pancakes':'pancakes','Spa day':null,'':null};
 for(const n in want)if(suggest(n)!==want[n])throw new Error(`picture for ${n}: ${suggest(n)}`);if(picture('nothing')!=='gift')throw new Error('unknown picture');
 const src=(await import('node:fs')).readFileSync(new URL('../public/models.js',import.meta.url),'utf8');for(const k in PICTURES)if(!new RegExp(`^ ${k}\\(p\\)`,'m').test(src))throw new Error(`no drawing called ${k}`)}

// closing early: the day ends at once, the next one can be planned but starts at midnight, and nothing is paid twice
{const x=X(),d='2026-12-21',n='2026-12-22',t=(D,h)=>new Date(at(D,h));x.tasks={a:T('a','regular',d,{servedOn:d,at:at(d,12)}),b:T('b','big',d)};
 assert.equal(R.workday(x.set,t(d,14)),d);assert(!R.shut(x.set,t(d,14)));assert(!R.shopOpen(x,t(d,14)));const w=R.closeDays(x,d);assert.equal(w.filter(q=>q[1]==='days').length,1);
 assert.equal(R.workday(x.set,t(d,14)),n);assert(R.shut(x.set,t(d,14)));assert(R.shopOpen(x,t(d,14)));assert.equal(R.workday(x.set,t(d,23)),n,'the closing hour adds nothing');
 assert.equal(R.workday(x.set,t(n,0)),n);assert(!R.shut(x.set,t(n,0)));assert(!R.shopOpen(x,t(n,9)));assert.equal(R.closeDays(x,d).filter(q=>q[1]==='days').length,0);assert.deepEqual(R.dayTickets(x,n).map(q=>q.id),['b']);assert.equal(R.lateDays(x.tasks.b,n),1);
 x.tasks.c=T('c','small',d,{servedOn:d,at:at(d,15)});assert(R.strays(x));R.closeDays(x,d);assert.equal(x.tasks.c.servedOn,n,'served late elsewhere: counts for the next day');assert(!R.strays(x))}
console.log('closing early ok')
