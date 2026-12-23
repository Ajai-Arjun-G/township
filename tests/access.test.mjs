/* Against dev/stack.mjs: who can reach what, closing days, live messages. */
import {createClient} from '@supabase/supabase-js';import assert from 'node:assert/strict';import {parcel} from '../public/tables.js';
const URL_='http://localhost:8123',KEY=(await (await fetch(URL_+'/config.js')).text()).match(/KEY='(.*?)'/)[1],mk=()=>createClient(URL_,KEY,{auth:{persistSession:false}});
const T=['towns','opening_hours','months','habits','tasks','goals','treats','days','day_tickets','ledger'],n=Date.now();
const a=mk(),b=mk(),no=mk(),good=async q=>{const r=await q;assert.equal(r.error,null,JSON.stringify(r.error));return r.data};
const A=(await good(a.auth.signUp({email:`a${n}@example.com`,password:'long enough 1'}))).user.id,B=(await good(b.auth.signUp({email:`b${n}@example.com`,password:'long enough 2'}))).user.id;
const seed={towns:{monthly_pool:3000,opened_on:'2026-12-20',closed_through:'2026-12-19',seen_through:'2026-12-19'},opening_hours:{from_day:'2000-01-01',opens:6,closes:23},months:{month:'2026-12-01',counts_from:'2026-12-20',pool:3000},habits:{id:'h1',title:'Water',size:'habit',repeats:'daily',start_day:'2026-12-20'},tasks:{id:'t1',title:'Pay bill',size:'small',plan_day:'2026-12-20',habit_id:'h1'},goals:{id:'g1',title:'Job',plot:'wine'},treats:{id:'x1',shop:'diner',title:'Pie',price:50},days:{day:'2026-12-18'},day_tickets:{day:'2026-12-18',position:0,outcome:'served',title:'Old'},ledger:{id:'l1',kind:'buy',day:'2026-12-20',amount:60}};
for(const t of T)await good(a.from(t).insert(seed[t]));
for(const t of T){assert.equal((await good(a.from(t).select())).length,1,t);
 assert.equal((await good(b.from(t).select())).length,0,'other person reads '+t);
 assert.equal((await good(b.from(t).delete().eq('user_id',A).select())).length,0,'other person deletes '+t);
 assert.equal((await b.from(t).insert({...seed[t],user_id:A})).error?.code,'42501','other person writes '+t);
 assert.equal((await a.from(t).update({user_id:B}).eq('user_id',A)).error?.code,'42501','give away '+t);
 assert.equal((await no.from(t).select()).error?.code,'42501','visitor reads '+t);assert.equal((await no.from(t).insert(seed[t])).error?.code,'42501','visitor writes '+t)}
// feedback: send and see your own, nobody else's; no changing it, no picking a sender or a status; 20 a day
const say=(c,o)=>c.from('feedback').insert({kind:'idea',message:'More pies',...o});
await good(say(a,{about:'diner'}));assert.equal((await good(a.from('feedback').select()))[0].status,'new');assert.equal((await good(b.from('feedback').select())).length,0);
for(const r of [say(no,{}),say(b,{user_id:A}),say(b,{status:'done'}),a.from('feedback').update({status:'done'}).eq('user_id',A),a.from('feedback').delete().eq('user_id',A),no.from('feedback').select()])assert.equal((await r).error?.code,'42501');
assert.ok((await say(a,{message:'  '})).error);assert.ok((await say(a,{kind:'nonsense'})).error);for(let i=1;i<20;i++)await good(say(a,{}));assert.match((await say(a,{})).error.message,/Too many/);await good(say(b,{}));
// a treat of your own: changed at first, settled after ten minutes, removed whenever; its time cannot be faked
const {default:pg}=await import('pg'),db=new pg.Client('postgres://postgres@localhost:54329/postgres');await db.connect();
const tr=(o={})=>a.from('treats').upsert({id:'own',shop:'bakery',title:'Lemon tart',price:70,picture:'tart',created_at:'2099-01-01T00:00:00Z',...o}),age=m=>db.query(`begin;set local session_replication_role=replica;update public.treats set created_at=now()-interval '${m} minutes' where user_id='${A}' and id='own';commit`);
await good(tr());await age(9);await good(tr({price:80}));const [own]=await good(a.from('treats').select().eq('id','own'));assert.equal(own.price,80);assert.ok(Date.parse(own.created_at)<Date.now()-5e5);
await age(12);for(const o of [{price:5},{price:80,title:'Yacht'},{price:80,picture:'cake'}])assert.match((await tr(o)).error.message,/no longer/);await good(tr({price:80}));await good(a.from('treats').delete().eq('id','own'));await db.end();
// live messages: own town yes, someone else's no
const heard=[],join=(c,who)=>new Promise(r=>c.channel('town:'+who,{config:{private:true}}).on('broadcast',{event:'changed'},m=>heard.push(m.payload.table)).subscribe(s=>s!=='CLOSED'&&r(s)));
await a.realtime.setAuth();await b.realtime.setAuth();assert.equal(await join(a,A),'SUBSCRIBED');assert.equal(await join(b,A),'CHANNEL_ERROR');b.realtime.disconnect();
await good(a.from('goals').update({progress:1}).eq('id','g1'));await new Promise(r=>setTimeout(r,300));assert.deepEqual(heard,['goals']);
// closing: once, whole, and never for someone else
const day={day:'2026-12-20',off:false,worked:true,perfect:true,early:false,weekend:true,streak:1,take:10,extra:5,wage:10,pct:4,bonus:1,pay:26,saved:96.77,friends:0,planned:1,served:[{id:'t1',t:'Pay bill',size:'small',coins:10,dish:'Salad'}],missed:['Gym'],gone:['Old thing']};
const p=()=>parcel([['set','days','2026-12-20',day],['del','tasks','t1'],['patch','set','main',{thru:'2026-12-20'}]],'2026-12-19');
assert.equal(await good(b.rpc('close_days',p())),false);assert.equal((await no.rpc('close_days',p())).error?.code,'42501');
const bad=p();bad.p_tickets[0].outcome='nonsense';assert.ok((await a.rpc('close_days',bad)).error);assert.equal((await good(a.from('days').select())).length,1,'half a parcel must not stay');
assert.deepEqual((await Promise.all([1,2,3,4].map(()=>good(a.rpc('close_days',p()))))).sort(),[false,false,false,true]);
assert.equal((await good(a.from('days').select('day,day_tickets(*)').eq('day','2026-12-20')))[0].day_tickets.length,3);assert.equal((await good(a.from('tasks').select())).length,0);assert.equal((await good(a.from('towns').select()))[0].closed_through,'2026-12-20');
console.log('access ok');process.exit(0);
