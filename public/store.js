/* Saved data: Supabase, one set of rows per signed-in person (see tables.js and supabase/migrations).
   X is what the town shows. A tap changes X at once and is saved right after; other devices are told to read again. */
import {createClient} from './lib/supabase.js';
import {SUPABASE_URL,SUPABASE_KEY} from './config.js';
import {prevMonth,closeDays,workday,addDays,monthOf,shut,strays} from './rules.js';
import {LISTS,fromRow,toRow,hourRows,parcel} from './tables.js';
const ALL=Object.keys(LISTS),none=()=>({set:null,months:{},tasks:{},habits:{},goals:{},treats:{},days:{},led:{}});
export const X=none();
/* state: loading, ready, slow (taking long), lost (cannot be reached), signedout, recovery (choosing a new password), nosetup */
export const store={ready:false,state:'loading',email:''};
let sb=null,me=null,since=null,changed=()=>{},failed=()=>{},q=null,slow=0,live=null;
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const later=()=>{if(q)return;q=setTimeout(()=>{q=null;changed()},30)},wait=t=>new Promise(r=>setTimeout(r,t));
/* a request that hangs on a bad connection counts as failed after 15 seconds */
const timed=(u,o={})=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);o.signal?.addEventListener('abort',()=>c.abort());return fetch(u,{...o,signal:c.signal}).finally(()=>clearTimeout(t))};

/* ---------- reading ---------- */
const PAGE=1000;
async function rows(l){const L=LISTS[l],out=[];for(let at=0;;at+=PAGE){let r=sb.from(L.table).select(L.select||'*').range(at,at+PAGE-1);if(L.key)r=r.order(L.key);if(L.recent)r=r.gte('day',since);const {data,error}=await r;if(error)throw error;out.push(...data);if(data.length<PAGE)return out}}
const shape=(l,rs)=>l==='set'?rs[0]?fromRow(l,rs[0]):null:Object.fromEntries(rs.map(r=>{const o=fromRow(l,r);return [o.id,o]}));
/* a list that changed here while it was being read is read again, so a tap is never undone by an older answer */
const gen=Object.fromEntries(ALL.map(l=>[l,0])),busyW={...gen},want=new Set();let reading=null;
export function reload(ls=ALL){if(!me)return Promise.resolve();ls.forEach(l=>want.add(l));return reading||=(async()=>{const who=me;try{while(want.size){await wait(40);
   if(since===null){const m=shape('months',await rows('months')),k=Object.keys(m).sort().pop();since=k?prevMonth(k)+'-01':'2000-01-01'}
   const now=[...want].filter(l=>!busyW[l]);if(!now.length){await wait(120);continue}now.forEach(l=>want.delete(l));const g=now.map(l=>gen[l]);
   let got;try{got=await Promise.all(now.map(rows))}catch(e){now.forEach(l=>want.add(l));throw e}if(who!==me)return;
   now.forEach((l,i)=>{if(gen[l]!==g[i])want.add(l);else X[l]=shape(l,got[i])})}
  store.ready=true;if(store.state!=='recovery')store.state='ready';clearTimeout(slow);clearTimeout(again);tries=0}
 catch(e){console.error('read failed',e);if(who===me){if((!store.ready||!navigator.onLine)&&store.state!=='recovery')store.state='lost';clearTimeout(again);again=setTimeout(()=>reload(),Math.min(30000,2000*2**tries++))}}
 finally{reading=null;later();if(me&&who!==me)reload()}})()}
let again=0,tries=0;

/* ---------- sign-in ---------- */
const problem=e=>({invalid_credentials:'That email and password do not match.',email_not_confirmed:'Open the link in your confirmation email first.',user_already_exists:'There is already a town with this email. Sign in instead.',email_exists:'There is already a town with this email. Sign in instead.',weak_password:'That password is too easy to guess. Try a longer one.',same_password:'That is your current password. Choose a new one.',signup_disabled:'New towns are closed at the moment.',over_email_send_rate_limit:'Too many emails were sent. Try again in an hour.',over_request_rate_limit:'Too many tries. Wait a few minutes.',email_address_not_authorized:'Township cannot send email to that address yet. Ask the person who showed you Township for help.',email_address_invalid:'That email address does not look right.',validation_failed:'That email address does not look right.'}[e.code]||(/fetch|abort|network|load failed/i.test(`${e.name} ${e.message}`)?'Could not reach the town. Check your connection.':e.message));
const ask=async p=>{let r;try{r=await p}catch(e){r={error:e}}if(r.error)throw new Error(problem(r.error));return r.data};
const home=()=>location.origin+location.pathname;
export const auth={
 signIn:(email,password)=>ask(sb.auth.signInWithPassword({email,password})),
 /* true: straight in; false: a confirmation email is on its way */
 signUp:async(email,password)=>{const d=await ask(sb.auth.signUp({email,password,options:{emailRedirectTo:home()}}));if(d.user&&!d.session&&!d.user.identities?.length)throw new Error(problem({code:'user_already_exists'}));return !!d.session},
 forgot:email=>ask(sb.auth.resetPasswordForEmail(email,{redirectTo:home()})),
 newPassword:async password=>{await ask(sb.auth.updateUser({password}));store.state='loading';enter(me,true)},
 signOut:async()=>{await Promise.allSettled(Object.values(chain));await sb.auth.signOut({scope:'local'}).catch(()=>{});leave()}};
/* a town that was open is cleared by loading the page afresh, so nothing of it stays on screen */
function leave(){if(store.ready){store.ready=false;return location.reload()}me=null;since=null;want.clear();clearTimeout(slow);clearTimeout(again);if(live){sb.removeChannel(live);live=null}Object.assign(X,none());Object.assign(store,{ready:false,state:'signedout',email:''});later()}
function enter(id,force){if(me===id&&!force)return;if(me&&me!==id)leave();me=id;store.state='loading';clearTimeout(slow);slow=setTimeout(()=>{if(!store.ready&&store.state==='loading'){store.state='slow';later()}},12000);reload();listen();later()}
/* the database says which table changed; being told twice, or late, only means one more read */
async function listen(){const id=me;if(live)sb.removeChannel(live);live=null;try{await sb.realtime.setAuth()}catch(e){}if(id!==me)return;
 const of=Object.fromEntries(ALL.map(l=>[LISTS[l].table,l]));of.opening_hours='set';
 live=sb.channel('town:'+id,{config:{private:true}}).on('broadcast',{event:'changed'},m=>{const l=of[m.payload?.table];if(m.payload?.table==='friendships')store.friendsChanged?.();else if(l)reload([l])}).subscribe()}
export async function connect(onChange,onFail){changed=onChange;failed=onFail;
 if(!SUPABASE_URL||!SUPABASE_KEY){store.state='nosetup';return later()}
 const back=new URLSearchParams(location.hash.slice(1));if(back.get('error_code'))store.note=back.get('error_code')==='otp_expired'?'That link has expired or was already used.':'That link did not work.';if(back.has('error'))history.replaceState(null,'',location.pathname+location.search);
 sb=createClient(SUPABASE_URL,SUPABASE_KEY,{global:{fetch:timed},auth:{storageKey:'township-session'}});
 sb.auth.onAuthStateChange((ev,s)=>{ // no Supabase calls in here: they would wait for this to finish
  setTimeout(()=>{store.email=s?.user?.email||'';if(ev==='PASSWORD_RECOVERY'){me=s.user.id;store.state='recovery';later()}else if(!s)leave();else if(store.state!=='recovery')enter(s.user.id)},0)});
 addEventListener('online',()=>reload());document.addEventListener('visibilitychange',()=>document.hidden||reload())}

/* ---------- writing: one at a time for each item, tried again when the connection drops ---------- */
const chain={},offline=e=>e&&!e.code&&(/fetch|abort|network|load failed|timeout/i.test(`${e.name||''} ${e.message||''} ${e.details||''}`))||e?.status>=500;
const ok=async p=>{const {error,status}=await p;if(error)throw Object.assign(new Error(error.message),{code:error.code,details:error.details,status})};
function write(l,id,fn,first){const k=l+'/'+id;gen[l]++;busyW[l]++;
 const run=async()=>{if(first)await first;for(let n=0;;n++)try{return await fn()}catch(e){if(n>=4||!offline(e))throw e;await wait(600*2**n+Math.random()*400)}};
 const p=(chain[k]||Promise.resolve()).then(run),end=p.catch(()=>{}).then(()=>{gen[l]++;busyW[l]--;if(chain[k]===end)delete chain[k]});chain[k]=end;
 return p.catch(e=>{console.error('save failed',k,e);failed(e);reload([l]);throw e})}
/* settles once everything on its way has been saved, or given up on */
export const saved=()=>Promise.allSettled(Object.values(chain));
const clean=d=>{const o=JSON.parse(JSON.stringify(d));delete o.id;delete o.virtual;return o};
const keyOf=(l,id)=>LISTS[l].keyOf?LISTS[l].keyOf(id):id;
/* set = the town itself and its opening hours */
const hours=d=>d.hours?ok(sb.from('opening_hours').upsert(hourRows(d.hours))):null;
export function put(l,id,d){d=clean(d);if(l==='set')X.set={...d,id};else X[l]={...X[l],[id]:{...d,id}};later();
 if(l==='set')return write(l,id,async()=>{await ok(sb.from('towns').upsert({user_id:me,...toRow(l,d)}));await hours(d)});
 const row={...toRow(l,d),[LISTS[l].key]:keyOf(l,id)};return write(l,id,()=>ok(sb.from(LISTS[l].table).upsert(row)),d.hid&&chain['habits/'+d.hid])}
export function patch(l,id,d){d=clean(d);const o=l==='set'?X.set:X[l][id];if(l==='set')X.set={...o,...d};else if(o)X[l]={...X[l],[id]:{...o,...d}};later();const row=toRow(l,d);
 if(l==='set')return write(l,id,async()=>{await hours(d);if(Object.keys(row).length)await ok(sb.from('towns').update(row).eq('user_id',me))});
 return write(l,id,()=>ok(sb.from(LISTS[l].table).update(row).eq(LISTS[l].key,keyOf(l,id))))}
export function del(l,id){const m={...X[l]};delete m[id];X[l]=m;later();return write(l,id,()=>ok(sb.from(LISTS[l].table).delete().eq(LISTS[l].key,keyOf(l,id))))}

/* a request, an idea or a problem, for the person who runs Township. about: the shop it was sent from */
export const sendFeedback=(kind,message,about=null)=>ok(sb.from('feedback').insert({kind,message,about}));

/* friends live behind functions in the database; the board counts what is saved, so it waits for what is on its way */
const fn=async(name,args)=>{const {data,error}=await sb.rpc(name,args);if(error)throw Object.assign(new Error(error.message),{code:error.code});return data};
export const friends={board:async today=>{await Promise.allSettled(Object.values(chain));return fn('friends_board',{p_today:today})},save:(n,p)=>fn('save_profile',{p_name:n,p_picture:p}),find:c=>fn('find_friend',{p_code:c}),ask:c=>fn('ask_friend',{p_code:c}),
 answer:(id,yes)=>fn('answer_friend',{p_id:id,p_yes:yes}),end:id=>fn('end_friend',{p_id:id}),treat:(id,on)=>fn('treat_friend',{p_id:id,p_on:on})};

/* Close finished days and months: work it out from a fresh read, then save it in one go.
   The database refuses the parcel if another device closed the same days first. */
let busy=null;
const books=job=>busy||=job().finally(()=>{busy=null});
/* fresh: everything read again. Writes the days up to and including upto; false when there was nothing left to close */
const fresh=async()=>{await Promise.all(Object.values(chain));const Y={};await Promise.all(ALL.map(async l=>{Y[l]=shape(l,await rows(l))}));return Y};
async function shutBooks(Y,upto){const from=Y.set.thru;if(from>=upto&&Y.months[monthOf(addDays(from,1))]&&!strays(Y))return false;const {data,error}=await sb.rpc('close_days',parcel(closeDays(Y,upto>from?upto:from),from));if(error)throw error;return data}
export async function settle(){if(busy||!store.ready||!X.set)return null;if(X.set.thru>=addDays(workday(X.set),-1)&&X.months[monthOf(workday(X.set))]&&!strays(X))return null;
 return books(async()=>{try{const Y=await fresh();if(!Y.set)return null;await shutBooks(Y,addDays(workday(Y.set),-1));await reload();return true}catch(e){console.error('close failed',e);return null}})}
/* Close today by hand. True when this call closed it, false when it was closed already, here or on another device. */
export async function closeNow(day){while(busy)await busy;return books(async()=>{const Y=await fresh();const did=!shut(Y.set)&&workday(Y.set)===day&&await shutBooks(Y,day);await reload();return !!did})}
