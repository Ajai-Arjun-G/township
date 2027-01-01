/* What the chef says when you open your town, or come back to it after serving something.
   mood() looks at the day and names the situation, LINES holds what fits it, line() picks one you have not heard lately.
   Pure functions, no page. {n} done, {left} to go, {all} in total, {streak} working days in a row, {year}.
   The chef talks to everybody who has a town, so no line says he or she. None of them scolds: an empty day gets a small first step. */
import * as R from './rules.js';
export const LINES={
 /* nothing done yet */
 morning:['Morning! {left} on the rail. Pick the easy one first.','Stove is hot, {left} tickets are up. Which one first?','Good morning! Today has no mistakes in it yet.','Apron on. {left} things today, and you have done harder.','Start ugly, start small, just start.','Coffee first. Then we cook.'],
 afternoon:['{left} on the rail and plenty of day left. You can do this.','Lunch rush! Give me one ticket, any ticket.','The day is not gone. One ticket and we are moving.','Ten minutes on one of these. That is all I ask.','Nobody has to know we started late.'],
 evening:['Still time. One ticket and today counts.','Late shift, just you and me. Pick the smallest one.','One small win before bed? I will keep the stove on.','Evening cooking is still cooking.','Do one. Future you is already saying thanks.'],
 single:['Just 1 ticket today. Blink and it is done.','One thing. That is the whole list. You can do this.','A menu with 1 item. Very fancy. Go get it.'],
 /* under way */
 some:['{n} done, {left} to go. Look at you!','{n} served already. Somebody has been productive today.','Look at that. {n} down, {left} left.','You are cooking! {n} of {all} out the door.','{n} done. Keep that pan moving.','Ooh, {n} already? Do not stop now.'],
 half:['{n} of {all}. More than halfway, all downhill from here.','Only {left} left out of {all}. Who is this machine?','{n} done! The rail is getting lonely.','Look, look, that is somebody who has been productive today.','{left} more and I am out of things to cook.'],
 last:['{n} done, only 1 more to go!','One. More. Ticket.','So close I can smell it. Just 1 left.','Last one on the rail. Finish it and strut.','1 left! Do not leave me hanging.'],
 lastPerfect:['1 ticket between you and a perfect day.','Only 1 more, and today is a perfect day. No pressure. Some pressure.'],
 /* everything served */
 all:['Ooh, everything is already done? You are so good.','Rail is empty. Who even are you?','{all} out of {all}. I am telling everybody.','Nothing left to cook. Go and enjoy yourself!','Chef\'s kiss. That is the whole list.','Everything done. Walk around like you own the place. You do.','That was every single one. I need to sit down.','Done, done and done. Go get your treat.'],
 allOne:['The one thing on the list, done. Clean sweep!','1 for 1. Perfect record.'],
 perfect:['A perfect day! Somebody frame this.','Every dish served. This is what a perfect day looks like.'],
 wait:['Today is all done. The weekly one can wait until Sunday.'],
 /* quiet days */
 empty:['Empty rail. What shall we cook today?','Nothing on the rail yet. Give me one small thing.','My pans are bored. Print me a ticket?','A blank day. What would make it a good one?'],
 weekly:['Nothing due today. The weekly one is there if you feel like it.'],
 off:['Day off! Feet up, your streak is safe.','Rest day. That is part of the recipe.','Nothing to do today, and that is the plan.'],
 /* a few days without a working day */
 back:['You came back. That is the hard part done.','There you are! I kept the stove warm.','Fresh start. One small ticket and we are rolling again.','Missed you! No catching up needed, just one for today.'],
 /* working days in a row */
 streak:['{streak} days in a row! Shall we make it {next}?','A {streak}-day streak. One dish keeps it alive.'],
 streakOn:['That is {streak} days in a row now. You are on fire!','Day {streak} of the streak, in the bag.'],
 /* the chef is in bed and talks in their sleep */
 sleepAll:['Zzz... all done... so good... zzz...','Zzz... not one ticket left... legend... zzz...','Mmm... everything served... sleep well, champ... zzz...'],
 sleepPerfect:['Zzz... a perfect day... mmm... perfect... zzz...'],
 sleepClosed:['Zzz... kitchen is closed... see you tomorrow... zzz...','Zzz... good work today... go to bed too... zzz...'],
 sleepRest:['Zzz... new day tomorrow... clean rail... zzz...','Zzz... sleep now... cook tomorrow... zzz...'],
 sleepEarly:['Zzz... five more minutes... zzz...','Zzz... is it morning already?... zzz...'],
 /* the first days of January */
 year:['Happy New Year! New year, new you, same chef.','{year}! Clean apron, clean rail, clean slate.','Happy {year}! This is the year you run this kitchen.','New year, new you. I got a new hat.']};
/* the first greeting after the fireworks is always the same */
export const FIRST=LINES.year[0];
export const isNewYear=day=>day.slice(5)<='01-07';
/* the situation and its numbers. asleep: is the chef in bed */
export function mood(X,asleep,now=R.clock.now()){const d=R.iso(now),w=R.workday(X.set,now),h=now.getHours(),list=R.needed(X,w),n=list.filter(t=>t.servedOn).length,left=list.length-n,dishes=list.filter(R.isDish),worked=dishes.some(t=>t.servedOn),run=R.streakBefore(X,w)+(worked?1:0);
 const f={n,left,all:list.length,streak:run,next:run+1,year:d.slice(0,4)},is=(...pools)=>({pools,f}),rec=X.days[d],waits=R.dayTickets(X,w).length>list.length;
 if(R.shut(X.set,now))return is(rec?.perfect?'sleepPerfect':rec?.worked?'sleepClosed':'sleepRest');
 if(asleep)return list.length&&!left?is('sleepAll',...(worked?['sleepPerfect']:[])):is(h<12?'sleepEarly':'sleepRest');
 if(!left&&n)return is(...(waits?['wait']:[]),n===1?'allOne':'all',...(worked?['perfect']:[]),...(worked&&run>=3?['streakOn']:[]));
 if(X.led['off_'+w]&&!n)return is('off');
 if(!list.length)return is(waits?'weekly':'empty');
 if(!n){const last=Object.values(X.days).filter(r=>r.worked&&r.day<w).map(r=>r.day).sort().pop();if(last&&R.diffDays(last,w)>=4)return is('back');
  return is(left===1?'single':h<12?'morning':h<17?'afternoon':'evening',...(run>=2&&dishes.length?['streak']:[]))}
 if(left===1)return is('last',...(dishes.length?['lastPerfect']:[]));
 return is(n>=left?'half':'some',...(worked&&run>=3?['streakOn']:[]))}
/* heard: lines said lately, newest last. Gives the text and the line to remember. */
export function line({pools,f},heard=[],rand=Math.random){const all=pools.flatMap(p=>LINES[p]),news=all.filter(l=>!heard.includes(l)),from=news.length?news:all.filter(l=>l!==heard.at(-1)),key=(from.length?from:all)[rand()*(from.length||all.length)|0];
 return {key,text:fill(key,f)}}
export const fill=(s,f)=>s.replace(/\{(\w+)\}/g,(_,k)=>f[k]);
