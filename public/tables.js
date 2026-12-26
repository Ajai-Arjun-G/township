/* How the app's lists map to the database tables in supabase/migrations.
   The app keeps short names and leaves empty fields out; the tables use full column names and null. */
const ms=v=>v==null?null:new Date(v).toISOString(),unms=v=>Date.parse(v),same=v=>v??null;
const F=(col,to=same,from=v=>v)=>({col,to,from});
const LAST={saved:'last_saved',friends:'last_friends',dishes:'last_dishes',worked:'last_worked',perfect:'last_perfect'};
const OUT={served:'served',missed:'missed',gone:'expired'};

export const LISTS={
 set:{table:'towns',select:'*,opening_hours(from_day,opens,closes)',id:()=>'main',cols:{pool:F('monthly_pool'),start:F('opened_on'),thru:F('closed_through'),seen:F('seen_through')},
  read:(o,r)=>{o.hours=(r.opening_hours||[]).map(h=>({from:h.from_day,open:h.opens,close:h.closes}))}},
 months:{table:'months',key:'month',id:r=>r.month.slice(0,7),keyOf:id=>id+'-01',cols:{month:F('month',v=>v+'-01',v=>v.slice(0,7)),from:F('counts_from'),pool:F('pool'),wallet:F('coins_start'),save:F('savings_start'),run:F('savings_run'),owed:F('friends_start'),allow:F('allowance'),interest:F('interest'),rate:F('interest_rate'),debt:F('debt_fee')},
  read:(o,r)=>{if(r.last_saved!=null)o.last=Object.fromEntries(Object.entries(LAST).map(([k,c])=>[k,r[c]]))},write:(r,o)=>{if(o.last)for(const k in LAST)r[LAST[k]]=o.last[k]}},
 tasks:{table:'tasks',key:'id',cols:{t:F('title'),size:F('size'),steps:F('steps'),plan:F('plan_day'),first:F('first_day'),servedOn:F('served_day'),at:F('served_at',ms,unms),hid:F('habit_id'),repeat:F('repeats'),sig:F('streak'),made:F('created_at',ms,unms)}},
 habits:{table:'habits',key:'id',cols:{t:F('title'),size:F('size'),steps:F('steps'),repeat:F('repeats'),start:F('start_day'),end:F('end_day'),streak:F('streak'),last:F('last_day'),wasLast:F('previous_day'),wasStreak:F('previous_streak'),made:F('created_at',ms,unms)}},
 goals:{table:'goals',key:'id',cols:{t:F('title'),plot:F('plot'),steps:F('steps'),count:F('target'),n:F('progress'),paid:F('coins_paid'),doneOn:F('done_day'),due:F('due_day'),made:F('created_at',ms,unms)}},
 treats:{table:'treats',key:'id',cols:{shop:F('shop'),t:F('title'),c:F('price'),pic:F('picture'),made:F('created_at',ms,unms)}},
 days:{table:'days',key:'day',recent:true,select:'*,day_tickets(position,outcome,task_id,title,size,coins,dish)',cols:{day:F('day'),off:F('day_off'),worked:F('worked'),perfect:F('perfect'),early:F('early'),weekend:F('weekend'),streak:F('streak'),take:F('dish_coins'),extra:F('extra'),wage:F('wage'),pct:F('tip_pct'),bonus:F('tips'),pay:F('coins'),saved:F('saved'),friends:F('to_friends'),planned:F('planned')},
  read:(o,r)=>{const l=[...(r.day_tickets||[])].sort((a,b)=>a.position-b.position),of=k=>l.filter(q=>q.outcome===k);o.served=of('served').map(q=>({id:q.task_id,t:q.title,size:q.size,coins:q.coins,dish:q.dish}));o.missed=of('missed').map(q=>q.title);o.gone=of('expired').map(q=>q.title)}},
 led:{table:'ledger',key:'id',recent:true,cols:{kind:F('kind'),day:F('day'),amt:F('amount'),t:F('title'),item:F('item'),shop:F('shop'),who:F('friend'),fid:F('friendship_id'),goal:F('goal_id'),at:F('happened_at',ms,unms)}}};

/* one database row -> one item, empty columns left out */
export function fromRow(l,r){const L=LISTS[l],o={};for(const k in L.cols){const c=L.cols[k],v=r[c.col];if(v!=null)o[k]=c.from(v)}L.read?.(o,r);o.id=L.id?L.id(r):r[L.key];return o}
/* the given fields of an item -> columns; fields that are not there are not touched */
export function toRow(l,d){const L=LISTS[l],r={};for(const k in L.cols)if(d[k]!==undefined)r[L.cols[k].col]=L.cols[k].to(d[k]);L.write?.(r,d);return r}
export const hourRows=h=>h.map(q=>({from_day:q.from,opens:q.open,closes:q.close}));

/* rules.closeDays() lists what must be written; the database takes it as one parcel (close_days) */
export function parcel(writes,from){const p={p_from:from,p_through:from,p_months:[],p_days:[],p_tickets:[],p_drop:[],p_carry:[]};
 for(const [op,l,id,d] of writes){if(l==='months')p.p_months.push(toRow(l,d));
  else if(l==='days'){p.p_days.push(toRow(l,d));let n=0;for(const k in OUT)for(const q of d[k])p.p_tickets.push(k==='served'?{day:d.day,position:n++,outcome:'served',task_id:q.id,title:q.t,size:q.size,coins:q.coins,dish:q.dish}:{day:d.day,position:n++,outcome:OUT[k],title:q})}
  else if(l==='tasks'&&op==='del')p.p_drop.push(id);else if(l==='tasks')p.p_carry.push({id,...toRow(l,d)});
  else if(l==='set')p.p_through=d.thru;else throw new Error(`close: unexpected write to ${l}`)}
 return p}
