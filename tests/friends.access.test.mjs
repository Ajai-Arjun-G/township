/* Against dev/stack.mjs: who can see whom, asking and answering, what the totals say, the split. */
import {createClient} from '@supabase/supabase-js';import assert from 'node:assert/strict';import {potShares} from '../public/rules.js';
const URL_='http://localhost:8123',KEY=(await (await fetch(URL_+'/config.js')).text()).match(/KEY='(.*?)'/)[1],mk=()=>createClient(URL_,KEY,{auth:{persistSession:false}}),n=Date.now();
const good=async q=>{const r=await q;assert.equal(r.error,null,JSON.stringify(r.error));return r.data},day=k=>new Date(Date.now()+k*864e5).toISOString().slice(0,10),T=day(0);
const who=async(l,name)=>{const c=mk(),id=(await good(c.auth.signUp({email:`${l}${n}@example.com`,password:'long enough 1'}))).user.id;c.id=id;
 await good(c.from('towns').insert({monthly_pool:3000,opened_on:day(-9),closed_through:day(-1),seen_through:day(-1)}));if(name)await good(c.rpc('save_profile',{p_name:name,p_picture:'cow'}));return c};
const a=await who('a','Asha'),b=await who('b','Bo'),c=await who('c','Cy'),d=await who('d'),no=mk();
const board=async(x,t=T)=>good(x.rpc('friends_board',{p_today:t})),code=async x=>(await board(x)).me.code,ask=(x,k)=>x.rpc('ask_friend',{p_code:k}),only=async(x,l)=>(await board(x))[l][0];
// nothing directly, nothing for visitors, no helper functions
for(const t of ['profiles','friendships'])for(const x of [a,no]){assert.equal((await x.from(t).select()).error?.code,'42501');assert.equal((await x.from(t).insert(t==='profiles'?{user_id:a.id,name:'x',picture:'cow',code:'x'}:{asker:a.id,friend:b.id,status:'friends'})).error?.code,'42501')}
for(const [f,p] of [['friends_board',{p_today:T}],['save_profile',{p_name:'x',p_picture:'cow'}],['find_friend',{p_code:'x'}],['ask_friend',{p_code:'x'}],['answer_friend',{p_id:a.id,p_yes:true}],['end_friend',{p_id:a.id}],['treat_friend',{p_id:a.id,p_on:true}]])assert.equal((await no.rpc(f,p)).error?.code,'42501',f);
assert.ok((await a.rpc('town_progress',{p_user:b.id,p_today:T})).error);
// codes: eight clear letters, kept when the name changes; case and dash do not matter
const [ca,cb,cc]=[await code(a),await code(b),await code(c)];assert.match(ca,/^[A-HJKMNP-Z2-9]{8}$/);await good(a.rpc('save_profile',{p_name:' Asha K ',p_picture:'sun'}));assert.equal((await board(a)).me.name,'Asha K');assert.equal(await code(a),ca);
assert.deepEqual(await good(b.rpc('find_friend',{p_code:ca.slice(0,4).toLowerCase()+'-'+ca.slice(4)})),{name:'Asha K',picture:'sun',state:null});assert.equal(await good(b.rpc('find_friend',{p_code:'ZZZZZZZZ'})),null);assert.equal((await good(a.rpc('find_friend',{p_code:ca}))).state,'you');
assert.ok((await ask(a,ca)).error);assert.ok((await ask(a,'nope')).error);assert.match((await ask(d,ca)).error.message,/name first/);assert.ok((await a.rpc('save_profile',{p_name:'  ',p_picture:'sun'})).error);
// Asha's days: 8 perfect with 2 tickets, yesterday worked with 1 and a missed one, today 2 served (one a habit), 40 days ago an old one
await good(a.from('days').insert([[-40,true,true,1],[-2,true,true,4],[-1,true,false,5],[-3,false,false,3]].map(([k,worked,perfect,streak])=>({day:day(k),worked,perfect,streak,day_off:k===-3}))));
await good(a.from('day_tickets').insert([[-40,0,'served'],[-2,0,'served'],[-2,1,'served'],[-1,0,'served'],[-1,1,'missed']].map(([k,position,outcome])=>({day:day(k),position,outcome,title:'SECRET'}))));
await good(a.from('tasks').insert([{id:'1',title:'SECRET',size:'small',plan_day:T,served_day:T},{id:'2',title:'SECRET',size:'habit',plan_day:T,served_day:T},{id:'3',title:'SECRET',size:'big',plan_day:T}]));
// asking shows a name and no numbers until there is a yes
assert.equal(await good(ask(b,ca)),'waiting');assert.equal(await good(ask(b,ca)),'waiting');assert.deepEqual(Object.keys(await only(a,'asking')).sort(),['id','name','picture']);assert.deepEqual(Object.keys(await only(b,'waiting')).sort(),['id','name','picture']);assert.equal((await board(b)).friends.length,0);
const id=(await only(a,'asking')).id;for(const x of [b,c])await good(x.rpc('answer_friend',{p_id:id,p_yes:true}));assert.equal((await board(b)).friends.length,0,'only the one who was asked can answer');
await good(a.rpc('answer_friend',{p_id:id,p_yes:true}));const f=await only(b,'friends');
assert.deepEqual(f.all,{tasks:6,days:4,perfect:2});assert.equal(f.streak,6);assert.equal(f.week.length,7);assert.deepEqual(f.week[6],{day:T,n:2,off:false,perfect:false});assert.deepEqual(f.week[4],{day:day(-2),n:2,off:false,perfect:true});assert.equal(f.week[3].off,true);
const m=k=>day(k).slice(0,7)===T.slice(0,7);assert.equal(f.month.tasks,2+(m(-1)?1:0)+(m(-2)?2:0));
const raw=JSON.stringify(await board(b));for(const s of ['SECRET',a.id,'example.com','3000','coins'])assert.ok(!raw.includes(s),'must not be shared: '+s);assert.equal((await only(b,'friends')).code,undefined);assert.equal((await good(b.from('days').select())).length,0);
// closed by hand today: nothing is counted twice
await good(a.rpc('close_days',{p_from:day(-1),p_through:T,p_months:[],p_days:[{day:T,day_off:false,worked:true,perfect:false,early:false,weekend:false,streak:6,dish_coins:0,extra:0,wage:0,tip_pct:0,tips:0,coins:0,saved:0,to_friends:0,planned:1}],p_tickets:[0,1].map(position=>({day:T,position,outcome:'served',title:'SECRET'})),p_drop:['1','2'],p_carry:[]}));
{const g=await only(b,'friends');assert.deepEqual(g.all,{tasks:6,days:4,perfect:2});assert.equal(g.streak,6);assert.equal(g.week[6].n,2)}
// the split: private to each side
await good(b.rpc('treat_friend',{p_id:id,p_on:true}));await good(c.rpc('treat_friend',{p_id:id,p_on:true}));assert.equal((await only(b,'friends')).treats,true);assert.equal((await only(a,'friends')).treats,false);
await good(b.from('ledger').insert({id:'g',kind:'gift',day:T,amount:200,title:'Pie',friend:'Asha K',friendship_id:id}));
// live: the other side hears about an ask, not about a split
const heard=[];await a.realtime.setAuth();await new Promise(r=>a.channel('town:'+a.id,{config:{private:true}}).on('broadcast',{event:'changed'},x=>heard.push(x.payload.table)).subscribe(r));
await good(b.rpc('treat_friend',{p_id:id,p_on:false}));await new Promise(r=>setTimeout(r,250));assert.deepEqual(heard,[]);await good(ask(c,ca));await new Promise(r=>setTimeout(r,250));assert.deepEqual(heard,['friendships']);
// a no is kept, and not told; the one who said no can still ask later
const no1=(await only(a,'asking')).id;await good(a.rpc('answer_friend',{p_id:no1,p_yes:false}));assert.equal((await board(a)).asking.length,0);assert.equal((await board(c)).waiting.length,1);
await good(c.rpc('end_friend',{p_id:no1}));assert.equal((await board(c)).waiting.length,0);assert.equal(await good(ask(c,ca)),'waiting');assert.equal((await board(a)).asking.length,0);assert.equal((await board(c)).waiting.length,1);
assert.equal(await good(ask(a,cc)),'waiting');assert.equal(await good(ask(c,ca)),'friends');
// ending it: a stranger cannot, either friend can, and the gift stays in the ledger
await good(c.rpc('end_friend',{p_id:id}));assert.equal((await board(b)).friends.length,1);await good(a.rpc('end_friend',{p_id:id}));assert.equal((await board(b)).friends.length,0);{const [g]=await good(b.from('ledger').select());assert.equal(g.friendship_id,null);assert.equal(g.friend,'Asha K')}
// both asking at the same moment ends in one friendship
await Promise.all([ask(b,cc),ask(c,cb)]);await ask(b,cc);assert.equal((await board(b)).friends.length+(await board(b)).waiting.length+(await board(b)).asking.length,1);
assert.deepEqual(potShares(700,[{fid:'x',amt:200},{amt:50}],['x','y']),{x:{given:200,left:250},y:{given:0,left:450}});assert.deepEqual(potShares(0,[],[]),{});
console.log('friends access ok');process.exit(0);
