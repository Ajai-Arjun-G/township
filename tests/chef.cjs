/* The chef's night: cooks while tickets are open, goes to bed once they are served, gets up for a new one, and sleeps when the day is closed. node tests/chef.cjs d|m */
const assert=require('assert');(async()=>{const o=process.argv[2]||'d',m=o==='m',{p,b,go,st,shot}=await require('./helper.cjs').open(2,m?{width:390,height:844}:{width:1200,height:750},m),D='2026-12-22';
const bed=()=>p.evaluate(()=>import('./quarters.js').then(({bed})=>[bed.on,bed.k===1,bed.out()])),is=async(v,why)=>assert.deepEqual(await bed(),v,why),COOKS=[false,false,false],SLEEPS=[true,true,true];
const panel=async()=>{await p.evaluate(()=>{__town.enterItem('quarters')});await st(2);const t=await p.textContent('#panel');return t},back=async()=>{await p.evaluate(()=>{__town.leaveShop()});await st(2)};
const task=t=>p.evaluate(async([t,D])=>{const s=await import('./store.js'),id=s.uid();await s.put('tasks',id,{t,size:'small',steps:[],plan:D,first:D,made:Date.now()});return id},[t,D]),serve=id=>p.evaluate(async([id,D])=>{const s=await import('./store.js');await s.patch('tasks',id,{servedOn:D,at:Date.now()})},[id,D]);
await go(D+'T14:00');await p.waitForSelector('#door');await p.fill('#uMail',`chef${o}${Date.now()}@example.com`);await p.fill('#uPass','a good password');await p.click('#uDoor');await p.waitForSelector('#uGo');await p.click('#uGo');await st();
const at=async t=>{await go(D+t);await p.waitForFunction(()=>document.body.classList.contains('live'));await st()};
const a=await task('Ironing');await at('T20:30');await is(COOKS,'an open ticket keeps the chef up');assert.match(await panel(),/1 ticket to go/);await back();
await serve(a);await st(4);{const [on,asleep,out]=await bed();assert(on&&!asleep&&out,'on the way to bed, not there at once')}await shot(`chef_${o}0`);await st(12);await is(SLEEPS,'asleep once everything is served');await shot(`chef_${o}1`);
assert.match(await panel(),/Asleep until 06:00.*Everything is served/);await shot(`chef_${o}2`);await back();
const c=await task('Water the plants');await st(14);await is(COOKS,'a new ticket gets the chef up');await serve(c);await st(1);await at('T22:00');await is(SLEEPS,'already asleep when the town opens');
/* in daylight everything can be served and the chef stays up, until the day is closed by hand */
await p.evaluate(()=>__town.setTod(0,true));await go(D+'T15:00');await p.goto(p.url().replace('tod=2','tod=0'));await p.waitForFunction(()=>window.__town&&document.body.classList.contains('live'));await st();await is(COOKS,'awake by day');
await p.click('#tod');await p.click('#tod');await st(14);await is(SLEEPS,'the night sky brings bedtime too');await p.click('#tod');await st(14);await is(COOKS,'and the day ends it');
await p.evaluate(async D=>{const s=await import('./store.js');await s.closeNow(D);__town.ui.refresh()},D);await st(14);await is(SLEEPS,'closed for today');
/* the next day begins in bed: the chef waits for the bill to be put away, gets up, and is at the stove from then on */
await p.goto('about:blank');await p.goto('http://localhost:8123/index.html?manual&tod=0&now=2026-12-23T09:00');await p.waitForFunction(()=>window.__town&&document.body.classList.contains('live'));await st(2);await p.waitForSelector('#ok');await is(SLEEPS,'in bed while yesterday is on the table');
await p.click('#ok');await st(.5);assert.equal((await bed())[0],false,'getting up');assert((await bed())[2]);await st(14);await is(COOKS,'and back at the stove');
await p.reload();await p.waitForFunction(()=>window.__town&&document.body.classList.contains('live'));await st();await is(COOKS,'only once a day');
/* a tab left open overnight loads again when somebody comes back to it, but not in the small hours, and not over a form */
const later=t=>p.evaluate(async t=>{const {clock}=await import('./rules.js');clock.off=new Date(t)-Date.now();history.replaceState(null,'',location.href.replace(/now=[^&#]*/,'now='+t));window.__old=true},t),old=()=>p.evaluate(()=>!!window.__old),nudge=async()=>{await p.mouse.move(100+Math.random()*50,300);await p.waitForTimeout(700)};
await later('2026-12-24T01:00');await nudge();assert(await old(),'the night is not a new day yet');await p.evaluate(()=>__town.ui.tick());await st(14);await is(SLEEPS,'asleep in the small hours');
await later('2026-12-24T07:30');await p.evaluate(()=>__town.ui.tick());await st(1);await is(SLEEPS,'the chef waits for somebody to come back');assert.equal(await p.locator('#ok').count(),0,'and so does the bill');
await p.evaluate(()=>{__town.ui.openTask()});await st(2);await nudge();assert(await old(),'a form is never thrown away');await p.evaluate(()=>{__town.ui.cancel()});await st(2);
await p.route('**/index.html',r=>r.request().method()==='HEAD'?r.abort():r.continue());await nudge();assert(await old(),'no connection, no reload');await p.unroute('**/index.html');await p.waitForTimeout(5200);
await nudge();await p.waitForFunction(()=>!window.__old&&window.__town&&document.body.classList.contains('live'));await st(2);if(await p.locator('#ok').count()){await is(SLEEPS,'in bed after the reload');await p.click('#ok')}await st(14);await is(COOKS,'up and cooking');
console.log('chef',o,'ok');await b.close()})().catch(e=>{console.log(e);process.exit(1)})
