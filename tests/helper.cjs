const {chromium}=require(process.env.PLAYWRIGHT||'/opt/node22/lib/node_modules/playwright');
/* january: let the New Year fireworks play; otherwise this browser has seen them, whatever the date */
exports.open=async(url,vp,mob,january)=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:vp,hasTouch:!!mob,isMobile:!!mob,locale:'en-GB'});if(!january)await c.addInitScript(()=>{if(location.protocol==='http:')localStorage.setItem('township-year',String(new Date((location.search.match(/now=([^&]+)/)||[])[1]||Date.now()).getFullYear()))});const p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>m.type()==='error'&&!/Failed to load resource/.test(m.text())&&console.log('C',m.text()));
const go=async(now,h='')=>{await p.goto('about:blank');await p.goto(`http://localhost:8123/index.html?manual&tod=${url||0}&now=${now}${h}`);await p.waitForFunction(()=>window.__town,null,{timeout:120000});await p.waitForTimeout(400)};
const st=async(s=1)=>{for(let i=0;i<4;i++){await p.evaluate(s=>__town.step(s),s/2);await p.waitForTimeout(130)}};
const shot=async n=>{await p.evaluate(()=>{__town.step(.1);__town.render()});await p.waitForTimeout(500);await p.screenshot({path:(process.env.SHOTS||'/tmp/')+n+'.png'})};
return {b,p,go,st,shot}}
