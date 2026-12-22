/* A small local copy of Supabase for the tests: Postgres 16, the real sign-in server (GoTrue) and the real data API (PostgREST),
   with a stand-in for the live channel. Serves the app on http://localhost:8123. Caught emails: GET /_mail.
   POSTGREST and GOTRUE name the two binaries, GOTRUE_DIR the sign-in server's source folder (for its own migrations). */
import {spawn,execFileSync as sh} from 'node:child_process';import http from 'node:http';import net from 'node:net';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
import pg from 'pg';import {WebSocketServer} from 'ws';
const ROOT=path.resolve(import.meta.dirname,'..'),PG='/usr/lib/postgresql/16/bin',D='/tmp/township-pg',SECRET='local-test-secret-that-is-long-enough-for-hs256',{POSTGREST,GOTRUE,GOTRUE_DIR}=process.env;
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),jwt=c=>{const h=b64({alg:'HS256',typ:'JWT'})+'.'+b64(c);return h+'.'+crypto.createHmac('sha256',SECRET).update(h).digest('base64url')};
const ANON=jwt({role:'anon',exp:4e9}),run=(c,a)=>sh('runuser',['-u','postgres','--',c,...a],{stdio:['ignore','ignore','inherit'],cwd:'/tmp'});
try{run(PG+'/pg_ctl',['-D',D,'-m','immediate','stop'])}catch(e){}fs.rmSync(D,{recursive:true,force:true});
run(PG+'/initdb',['-D',D,'-A','trust','-U','postgres']);run(PG+'/pg_ctl',['-D',D,'-o','-p 54329 -k /tmp','-l','/tmp/township-pg.log','-w','start']);
const U='postgres://postgres@localhost:54329/postgres',db=new pg.Client(U);await db.connect();await db.query(fs.readFileSync(ROOT+'/dev/bootstrap.sql','utf8'));
const GE={PATH:process.env.PATH,GOTRUE_JWT_SECRET:SECRET,GOTRUE_JWT_EXP:'3600',GOTRUE_JWT_AUD:'authenticated',GOTRUE_JWT_DEFAULT_GROUP_NAME:'authenticated',GOTRUE_DB_DRIVER:'postgres',DB_NAMESPACE:'auth',DATABASE_URL:'postgres://supabase_auth_admin:local@localhost:54329/postgres',API_EXTERNAL_URL:'http://localhost:8123/auth/v1',GOTRUE_API_HOST:'localhost',PORT:'9999',GOTRUE_SITE_URL:'http://localhost:8123/',GOTRUE_URI_ALLOW_LIST:'http://localhost:8123/**',GOTRUE_EXTERNAL_EMAIL_ENABLED:'true',GOTRUE_MAILER_AUTOCONFIRM:process.env.CONFIRM?'false':'true',GOTRUE_SMTP_HOST:'127.0.0.1',GOTRUE_SMTP_PORT:'2525',GOTRUE_SMTP_ADMIN_EMAIL:'town@example.com',GOTRUE_SMTP_MAX_FREQUENCY:'1s',GOTRUE_RATE_LIMIT_EMAIL_SENT:'1000',GOTRUE_MAILER_URLPATHS_CONFIRMATION:'/auth/v1/verify',GOTRUE_MAILER_URLPATHS_RECOVERY:'/auth/v1/verify',GOTRUE_LOG_LEVEL:'warn'};
const kids=[];const kid=(c,a,env,cwd)=>{const k=spawn(c,a,{env,cwd,stdio:'inherit'});kids.push(k);return k};
sh(GOTRUE,['migrate'],{env:GE,cwd:GOTRUE_DIR,stdio:['ignore','ignore','inherit']});
for(const f of fs.readdirSync(ROOT+'/supabase/migrations').sort())await db.query(fs.readFileSync(`${ROOT}/supabase/migrations/${f}`,'utf8'));
const mails=[];net.createServer(s=>{let body=null;s.write('220 x\r\n');let buf='';s.on('data',d=>{buf+=d;let i;while((i=buf.indexOf('\r\n'))>=0){const l=buf.slice(0,i);buf=buf.slice(i+2);if(body!==null){if(l==='.'){mails.push(body);body=null;s.write('250 ok\r\n')}else body+=l+'\n'}else if(/^data/i.test(l)){body='';s.write('354 go\r\n')}else if(/^quit/i.test(l)){s.end('221 bye\r\n')}else s.write('250 ok\r\n')}});s.on('error',()=>{})}).listen(2525,'127.0.0.1');
kid(GOTRUE,['serve'],GE,GOTRUE_DIR);
kid(POSTGREST,[],{PGRST_DB_URI:'postgres://authenticator:local@localhost:54329/postgres',PGRST_DB_SCHEMAS:'public',PGRST_DB_ANON_ROLE:'anon',PGRST_JWT_SECRET:SECRET,PGRST_SERVER_PORT:'3999',PGRST_DB_MAX_ROWS:'1000',PGRST_LOG_LEVEL:'error'});
const MIME={html:'text/html',js:'text/javascript',woff2:'font/woff2',png:'image/png',webmanifest:'application/manifest+json'},csp=JSON.parse(fs.readFileSync(ROOT+'/vercel.json')).headers[0].headers;
let down=false;
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');
 if(u.pathname==='/_mail')return r.end(JSON.stringify(mails));if(u.pathname==='/_down'){down=u.searchParams.get('v')==='1';return r.end('ok')}
 const m=u.pathname.match(/^\/(auth|rest)\/v1(\/.*)$/);if(m){if(down)return q.socket.destroy();const p=http.request({host:'localhost',port:m[1]==='auth'?9999:3999,path:m[2]+u.search,method:q.method,headers:q.headers},a=>{r.writeHead(a.statusCode,a.headers);a.pipe(r)});p.on('error',()=>{r.writeHead(502);r.end()});return q.pipe(p)}
 if(u.pathname==='/config.js'){r.setHeader('content-type',MIME.js);return r.end(`export const SUPABASE_URL='http://localhost:8123',SUPABASE_KEY='${ANON}'`)}
 const f=path.join(ROOT,'public',u.pathname==='/'?'index.html':path.normalize(u.pathname));for(const h of csp)r.setHeader(h.key,h.value.replace('upgrade-insecure-requests',''));
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.setHeader('content-type',MIME[f.split('.').pop()]||'text/plain');r.end(d)})}).listen(8123);
/* the live channel: joins are checked against the real access rule on realtime.messages */
const subs=new Set(),wss=new WebSocketServer({noServer:true});srv.on('upgrade',(q,s,h)=>wss.handleUpgrade(q,s,h,ws=>{let arr=true;
 const send=(j,ref,t,e,p)=>ws.readyState===1&&ws.send(JSON.stringify(arr?[j,ref,t,e,p]:{topic:t,event:e,payload:p,ref,join_ref:j}));
 ws.on('message',async d=>{let m=JSON.parse(d);arr=Array.isArray(m);const [j,ref,t,e,p]=arr?m:[m.join_ref,m.ref,m.topic,m.event,m.payload];
  if(e==='phx_join'){const topic=t.replace(/^realtime:/,''),c=new pg.Client(U);let ok=false;try{const cl=Buffer.from(p.access_token.split('.')[1],'base64url').toString();await c.connect();await c.query('begin');await c.query("insert into realtime.messages(topic,extension) values($1,'broadcast')",[topic]);await c.query("select set_config('request.jwt.claims',$1,true),set_config('realtime.topic',$2,true)",[cl,topic]);await c.query('set local role authenticated');ok=(await c.query('select 1 from realtime.messages limit 1')).rowCount>0;await c.query('rollback')}catch(x){console.log('join',x.message)}await c.end();
   if(ok)subs.add({ws,topic,go:x=>send(j,null,t,'broadcast',{type:'broadcast',event:x.event,payload:x.payload})});console.log('join',ok?'allowed':'refused');return send(j,ref,t,'phx_reply',{status:ok?'ok':'error',response:ok?{postgres_changes:[]}:{reason:'Unauthorized'}})}
  send(j,ref,t,'phx_reply',{status:'ok',response:{}})});ws.on('close',()=>subs.forEach(s=>s.ws===ws&&subs.delete(s)))}));
const ear=new pg.Client(U);await ear.connect();await ear.query('listen realtime');ear.on('notification',n=>{const x=JSON.parse(n.payload);subs.forEach(s=>s.topic===x.topic&&s.go(x))});
const stop=()=>{kids.forEach(k=>k.kill());try{run(PG+'/pg_ctl',['-D',D,'-m','immediate','stop'])}catch(e){}process.exit()};process.on('SIGTERM',stop);process.on('SIGINT',stop);
for(let i=0;i<60;i++){try{const a=await fetch('http://localhost:9999/health'),b=await fetch('http://localhost:3999/');if(a.ok&&b.status<500)break}catch(e){}await new Promise(r=>setTimeout(r,250))}
console.log('ready');
