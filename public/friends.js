/* Friends: who you are to them, inviting and answering, how everyone is doing, and who the friends pot is split between.
   What friends see of each other comes from the database as totals (friends_board in supabase/migrations); this file never gets more.
   U is handed over by ui.js: ic, esc, fmt, pl, toast, seg, bad, card (put a card over the town), close, bal (this month's balance), gifts, live, visit (go to a friend's town). */
import * as R from './rules.js';
import {store,friends as db} from './store.js';
const $=s=>document.querySelector(s);
/* the pictures people can hang on their door: models in models.js */
export const SIGNS={softserve:'Ice cream',cow:'Cow',tulip:'Tulip',croissant:'Croissant',cheeseburger:'Burger',grapes:'Grapes',pad:'Controller',novel:'Book',chai:'Hot drink',onggi:'Jar',gem:'Diamond',sun:'Sun'};
const sign=k=>SIGNS[k]?k:'sun',pretty=c=>c.slice(0,4)+'-'+c.slice(4);
const KEY='township-invite',kept={get:()=>{try{return localStorage.getItem(KEY)||''}catch(e){return ''}},set:v=>{try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch(e){}}};
/* an invite link is kept until its owner has a town, however long signing up takes */
{const u=new URL(location.href),c=u.searchParams.get('friend');if(c!==null){if(/^[A-Za-z0-9-]{8,12}$/.test(c))kept.set(c);u.searchParams.delete('friend');history.replaceState(null,'',u)}}

export function makeFriends(U){const {ic,esc,fmt,pl,toast,seg,bad}=U,btn=$('#pals');
let B=null,view='list',span='month',found=null,code='',err='',busy=false,choosing=false,loading=null,failed=false,again=false,openId=null;
const open=()=>U.on()==='friends',name=f=>esc(f.name);
/* the database is asked when the town opens, when the card opens, and whenever it says something changed */
function load(){if(loading){again=true;return loading}return loading=(async()=>{do{again=false;try{B=await db.board(R.iso(R.clock.now()));failed=false}catch(e){console.error('friends',e);failed=true}}while(again);loading=null;
 const n=B?.asking.length||0;btn.classList.toggle('new',n>0);btn.setAttribute('aria-label',n?`Friends, ${pl(n,'person','people')} waiting for your answer`:'Friends');
 if(open())draw();U.changed()})()}
store.friendsChanged=load;
setInterval(()=>{if(open()&&!document.hidden)load()},60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&B)load()});

/* ---------- the card ---------- */
function show(v='list'){if(!U.need())return;view=v;err='';if(v==='list')openId=null;if(!open())U.card('friends','<div class="palsbox"></div>',()=>{});draw(true);load()}
const bar=(t,back)=>`<header class="bar"><h3>${t}</h3><button class="x" data-p="${back?'list':'close'}" aria-label="${back?'Back to friends':'Close friends'}">${back?'‹':'×'}</button></header>`;
/* a card someone is typing in is left alone when news comes in */
function draw(force){const el=$('.palsbox');if(!el)return;if(!force&&(view!=='list'||busy))return;
 if(!B)el.innerHTML=bar('Friends')+`<p class="sub">${failed?'Friends cannot be reached right now. Check your connection and open this again.':'One moment.'}</p>`;
 else if(!B.me||view==='me')el.innerHTML=meForm();else if(view==='add')el.innerHTML=addForm();
 else{const at=el.querySelector('.palslist')?.scrollTop||0,had=el.contains(document.activeElement)&&document.activeElement.dataset;el.innerHTML=list();el.querySelector('.palslist').scrollTop=force?0:at;
  if(had&&had.p)[...el.querySelectorAll(`[data-p="${had.p}"]`)].find(b=>b.dataset.id===had.id)?.focus({preventScroll:true})}
 if(force)(U.keyboard&&el.querySelector('input')||el.querySelector('.bar .x')).focus({preventScroll:true})}

/* seven days as seven windows: gold when every dish was served, green when some were */
const week=f=>`<div class="week" role="img" aria-label="Last seven days: ${f.week.map(d=>`${R.toDate(d.day).toLocaleDateString('en-GB',{weekday:'long'})} ${d.perfect?'perfect, ':''}${d.off&&!d.n?'day off':d.n}`).join('; ')}">${f.week.map((d,i)=>`<div class="${d.perfect?'gold':d.n?'on':d.off?'off':''} ${i===6?'now':''}"><i>${d.n||(d.off?'–':'')}</i><small>${R.toDate(d.day).toLocaleDateString('en-GB',{weekday:'narrow'})}</small></div>`).join('')}</div>`;
function person(f,me){const s=f[span],t=f.week[6].n,on=openId===f.id;
 return `<div class="card pal ${me?'me':''}"><div class="who">${ic(sign(f.picture))}<div><h4><span>${name(f)}</span>${f.streak>1?`<em>${f.streak} in a row</em>`:''}</h4><div class="sub">${me?'What your friends see':t?`${t} done today`:'Nothing done yet today'}</div></div></div>${week(f)}
 <dl><div><dd>${fmt(s.tasks)}</dd><dt>${s.tasks===1?'task':'tasks'} done</dt></div><div><dd>${fmt(s.days)}</dd><dt><u class="on"></u>${s.days===1?'day':'days'} worked</dt></div><div><dd>${fmt(s.perfect)}</dd><dt><u class="gold"></u>perfect ${s.perfect===1?'day':'days'}</dt></div></dl>
 <div class="row ${me?'small':'go'}">${me?'<button data-p="me">Change name or picture</button>':`<button class="mini" data-p="visit" data-id="${f.id}">Visit town</button><button class="link"  data-p="more" data-id="${f.id}" aria-expanded="${on}">${on?'Less':'More'}</button>`}</div>
 ${on?`<div class="sub">In Township since ${R.toDate(f.since).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})}.</div><button class="mini plain" data-p="end" data-id="${f.id}" data-sure="Tap again to remove">Remove friend</button>`:''}</div>`}
const list=()=>`${bar('Friends')}<div class="palslist">
 ${B.asking.map(f=>`<div class="card ask"><div class="who">${ic(sign(f.picture))}<div><h4><span>${name(f)}</span></h4><div class="sub">wants to be friends. You would see each other's numbers.</div></div></div><div class="row"><button class="mini" data-p="yes" data-id="${f.id}">Say yes</button><button class="mini plain" data-p="no" data-id="${f.id}">No, thanks</button></div></div>`).join('')}
 ${seg('span',[['month','This month'],['all','All time']],span)}
 ${B.friends.map(f=>person(f)).join('')||`<div class="card"><h4><span>Nobody here yet</span></h4><div class="sub">Send a friend your link. Once you have both said yes, you see how each other is doing.</div></div>`}
 ${B.waiting.map(f=>`<div class="line"><span>${name(f)} has not answered yet</span><button class="mini plain" data-p="end" data-id="${f.id}">Take back</button></div>`).join('')}
 ${person(B.me,true)}<p class="sub">Friends see these numbers and nothing else: not the names of your tasks, your coins, your purchases or your cash pool.</p></div>
 <p class="err" id="pErr" role="alert"></p><button class="back go" data-p="add">+ Add a friend</button>`;

/* ---------- who you are ---------- */
let pick='';
const meForm=()=>{pick=pick||(B.me?sign(B.me.picture):'softserve');return `${bar(B.me?'Your name':'Friends',!!B.me)}<div class="palslist">${B.me?'':'<p>Add friends and see how each other is doing: tasks done, days worked and perfect days. Nothing else is shared.</p>'}
 <label class="f">What should friends call you?<input type="text" id="pName" maxlength="24" value="${esc(B.me?.name||'')}" autocomplete="nickname" enterkeyhint="done"></label>
 <div class="f">Your picture<div class="pics" data-seg="sign" role="group" aria-label="Your picture">${Object.entries(SIGNS).map(([k,n])=>`<button type="button" data-v="${k}" aria-pressed="${k===pick}" aria-label="${n}">${ic(k)}</button>`).join('')}</div></div></div><p class="err" id="pErr" role="alert">${err}</p><button class="back go" data-p="save">${B.me?'Save':'Continue'}</button>`};

/* ---------- inviting ---------- */
const SHARE=()=>navigator.share&&!U.keyboard?'Send your invite link':'Copy your invite link';
const link=()=>`${location.origin}${location.pathname.replace(/index\.html$/,'')}?friend=${pretty(B.me.code)}`;
const STATE={you:'That is your own code.',friends:'You are friends already.',waiting:'You have asked. They only need to say yes.'};
const addForm=()=>`${bar('Add a friend',true)}<div class="palslist">${found?`<div class="card ask"><div class="who">${ic(sign(found.picture))}<div><h4><span>${name(found)}</span></h4><div class="sub">${STATE[found.state]||'Once they say yes, you see each other\'s numbers.'}</div></div></div>${found.state?'':'<div class="row"><button class="mini" data-p="ask">Ask to be friends</button></div>'}</div>`:`
 <div class="card code"><div class="sub">Your code</div><b>${pretty(B.me.code)}</b><button class="mini" data-p="share">${SHARE()}</button><div class="sub">Whoever opens the link can ask you. You still get to say yes or no.</div></div>
 <label class="f">Have a friend's code?<input type="text" id="pCode" maxlength="12" value="${esc(code)}" placeholder="ABCD-2345" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go"></label><p class="err" id="pErr" role="alert">${err}</p><button class="mini plain wide" data-p="find">Find them</button>`}${found?'<p class="err" id="pErr" role="alert"></p>':''}</div>`;
const say=t=>{err=t;const e=$('#pErr');if(e)e.textContent=t};
const words=e=>/Nobody/.test(e.message)?'Nobody has that code. Check it with your friend.':/Too many/.test(e.message)?'That is a lot of people for one day. Try again tomorrow.':'That did not work. Check your connection and try again.';
/* one thing at a time; the button waits until the database has answered */
async function run(b,fn,after){if(busy)return;busy=true;if(b)b.disabled=true;let ok=false;try{await fn();ok=true}catch(e){console.error('friends',e);if($('#pErr'))say(words(e));else toast(words(e))}finally{busy=false;if(b?.isConnected)b.disabled=false}if(ok)await after?.()}
async function look(){const c=code.replace(/[^a-z0-9]/gi,'');if(c.length!==8){say('A code has eight letters and numbers.');return bad('#pCode')}
 await run($('[data-p=find]'),async()=>{found=await db.find(c);if(!found)throw new Error('Nobody')},()=>{err='';if(open())draw(true)})}
/* an invite link that was opened: shown once there is nothing else in front of the town */
async function invited(){const c=kept.get();if(!c||!B||busy||open())return;kept.set('');code=c.toUpperCase();try{found=await db.find(c)}catch(e){return kept.set(c)}if(!found){code='';return toast('That invite link is not right. Ask your friend for a new one.')}
 if(U.on()||!U.free()){found=null;code='';return kept.set(c)}show(B.me?'add':'me')}
const byId=id=>B.friends.find(f=>f.id===id);
const DO={close:()=>U.close(),list:()=>{found=null;code='';show()},add:()=>show('add'),me:()=>{pick='';show('me')},more:b=>{openId=openId===b.dataset.id?null:b.dataset.id;draw()},
 save:b=>{const n=$('#pName').value.trim(),first=!B.me;if(!n)return bad('#pName');run(b,async()=>{await db.save(n,pick);await load()},()=>{if(open())show(first&&(found||!B.friends.length&&!B.asking.length)?'add':'list')})},
 visit:b=>U.visit(b.dataset.id),
 yes:b=>{const f=B.asking.find(q=>q.id===b.dataset.id);run(b,async()=>{await db.answer(f.id,true);await load()},()=>{toast(`You and ${f.name} are friends`);draw()})},
 no:b=>run(b,async()=>{await db.answer(b.dataset.id,false);await load()},()=>draw()),
 end:b=>run(b,async()=>{await db.end(b.dataset.id);openId=null;await load()},()=>draw()),
 find:()=>{code=$('#pCode').value;look()},
 ask:b=>run(b,async()=>{const s=await db.ask(code),n=found.name;await load();found=null;code='';toast(s==='friends'?`You and ${n} are friends`:`Asked. ${n} only needs to say yes.`)},()=>open()&&show()),
 share:async b=>{const url=link(),text=`Join me in Township. My code is ${pretty(B.me.code)}.`;if(navigator.share&&!U.keyboard)try{return await navigator.share({title:'Township',text,url})}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(url);b.textContent='Link copied ✓';setTimeout(()=>{if(b.isConnected)b.textContent=SHARE()},2500)}catch(e){say('Copying is blocked here. Read out your code instead.')}}};
$('#sheet').addEventListener('click',e=>{if(!open())return;const s=e.target.closest('[data-seg]'),v=e.target.closest('[data-v]');if(s&&v){if(s.dataset.seg==='span'){span=v.dataset.v;return draw()}pick=v.dataset.v;return s.querySelectorAll('button').forEach(q=>q.setAttribute('aria-pressed',q===v))}
 const b=e.target.closest('[data-p]');if(!b||b.disabled)return;if(b.dataset.sure&&!b.classList.contains('sure')){b.classList.add('sure');b.textContent=b.dataset.sure;return}DO[b.dataset.p]?.(b)});
$('#sheet').addEventListener('keydown',e=>{if(!open()||e.key!=='Enter'||e.isComposing||e.target.tagName!=='INPUT')return;e.preventDefault();$(e.target.id==='pCode'?'[data-p=find]':'[data-p=save]').click()});
btn.onclick=()=>{found=null;code='';show()};

/* ---------- the friends pot, split evenly between the friends you picked ---------- */
const treated=()=>B?B.friends.filter(f=>f.treats):[];
const parts=()=>R.potShares(U.bal().owed,U.gifts(),treated().map(f=>f.id));
function potCard(b){const l=treated(),P=parts(),all=B?.friends||[],head=`<h4><span>Friends pot</span><em>${fmt(b.owed)}</em></h4>`;
 const note=`${b.owed>0?l.length?`Split evenly between ${l.length===1?`${name(l[0])} for now`:pl(l.length,'friend')}.`:all.length?'Pick the friends it is for, and it is split between them.':'Spend this on friends, however they like.':b.owed<0?'You have spent a little more than the pot holds.':'Empty so far.'}${b.carried?` Includes ${fmt(b.carried)} from earlier months.`:''}`;
 if(choosing&&all.length)return `<div class="card pot">${head}<div class="sub">Who is it for? It is split evenly, and only you see this.</div>${all.map(f=>`<div class="stepbox"><label><input type="checkbox" data-split="${f.id}" ${f.treats?'checked':''}>${ic(sign(f.picture),'sm')}<span>${name(f)}</span></label></div>`).join('')}<div class="row"><button class="mini" data-a="split">Done</button></div></div>`;
 return `<div class="card pot">${head}<div class="sub">${note}</div>${l.map(f=>{const p=P[f.id];return `<div class="part">${ic(sign(f.picture),'sm')}<div><b>${name(f)}</b><span>${p.left<-.5?`${fmt(-p.left)} over`:`${fmt(p.left)} to spend`}${p.given?`, ${fmt(p.given)} spent`:''}</span></div><button class="buy give" data-a="gift" data-id="${f.id}" aria-label="Log something for ${name(f)}">Treat</button></div>`}).join('')}
 <div class="row">${all.length?`<button class="mini ${l.length?'plain':''}" data-a="split">${l.length?'Change friends':'Pick friends'}</button>`:'<button class="mini" data-a="pals">Add friends</button>'}<button class="mini plain" data-a="gift">Log something${l.length?' else':' you bought'}</button></div></div>`}
/* ticks show at once; if one cannot be saved the next answer from the database puts it back */
async function split(id,on){const f=byId(id);if(!f)return;f.treats=on;try{await db.treat(id,on)}catch(e){console.error('friends',e);toast('That did not save. Check your connection.')}load()}
/* the "who for?" part of the gift form */
const whoField=d=>{const l=[...(B?.friends||[])].sort((a,b)=>b.treats-a.treats);return l.length?`<div class="f">Who for?<div id="fWhoFor" tabindex="-1">${seg('who',[...l.map(f=>[f.id,name(f)]),['other','Someone else']],d.fid)}</div><div class="sub" id="fPart"></div><input type="text" id="fWho" data-f="who" maxlength="40" value="${esc(d.who)}" placeholder="Their name" aria-label="Their name" autocomplete="off" ${d.fid==='other'?'':'hidden'}></div>`:`<label class="f">Who for?<input type="text" id="fWho" data-f="who" maxlength="40" value="${esc(d.who)}" autocomplete="off"></label>`};
const whoPicked=d=>{const f=B&&byId(d.fid),p=f&&f.treats&&parts()[f.id];$('#fWho').hidden=!!$('#fWhoFor')&&d.fid!=='other';if($('#fPart'))$('#fPart').textContent=!f?'':p?`${f.name}'s part of the pot has ${fmt(Math.max(0,p.left))} left.`:`${f.name} is not in the split, so this comes out of everyone's part.`};
return {week,sign:f=>ic(sign(f.picture),'sm'),load,show,invited,potCard,split,whoField,whoPicked,byId,choose:()=>{choosing=!choosing},stopChoosing:()=>{choosing=false},pending:()=>!!kept.get(),loaded:()=>!!B||failed,any:()=>!!B?.friends.length}}
