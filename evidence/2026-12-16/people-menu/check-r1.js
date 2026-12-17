// Day-1 People menu, play loop, 390x844 trusted touch (CDP touch events). Writes screenshots to PF_SHOTS or the OS temp dir, never the repo.
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'../../..'),OUT=process.env.PF_SHOTS||require('os').tmpdir();
const { chromium } = require(process.env.PLAYWRIGHT);
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
const srv=http.createServer((req,res)=>{let u=decodeURIComponent(req.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
const browser=await chromium.launch({headless:true});const out={};
try{const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e.message||e)));
const c=await ctx.newCDPSession(page);await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
const tap=async sel=>{const el=page.locator(sel).first();const r=await el.boundingBox();if(!r)throw Error('missing '+sel);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(500);};
await page.goto(base+'/');await page.waitForFunction(()=>globalThis.Scattering&&Scattering.Game&&Scattering.Game.data&&Scattering.Game.data.monsters,null,{timeout:60000});
const key=await page.evaluate(()=>{const G=Scattering.Game;localStorage.setItem('oversight.playloop','on');G.genRoster('Columbus, Ohio');G.newGame('Columbus, Ohio',null,G.generatedRoster[0].id);G.depart();G.save();return G.state.runKey;});
await page.reload();await page.waitForFunction(()=>document.querySelector('[data-load]'),null,{timeout:60000});await tap('button[data-load="'+key+'"]');await page.waitForTimeout(1200);
for(let i=0;i<4;i++){if(!await page.evaluate(()=>[...document.querySelectorAll('[data-sheetbtn]')].some(b=>b.offsetParent)))break;await tap('[data-sheetbtn]');}
await tap('[data-pl="menu"]');
out.day1=await page.evaluate(()=>({day:Scattering.Game.state.scholar.day,system:!!Scattering.Game.state.systemArrived,rows:[...document.querySelectorAll('[data-pl-menu]')].map(b=>b.dataset.plMenu)}));
await page.screenshot({path:OUT+'/day1-menu-844.png'});
await tap('[data-pl="menu-x"]');
// The System arrives (labelled preparation), then the menu again.
await page.evaluate(()=>{const G=Scattering.Game;G.state.systemArrived=true;G.state.systemAnimationShown=true;});
await tap('[data-pl="menu"]');
out.after=await page.evaluate(()=>[...document.querySelectorAll('[data-pl-menu]')].map(b=>b.dataset.plMenu));
await tap('[data-pl-menu="people"]');
out.card=await page.evaluate(()=>{const c=document.querySelector('#inlineslot .roster-card .inline-body');return c?c.innerText.trim().slice(0,160):null;});
await page.screenshot({path:OUT+'/after-system-people-844.png'});
out.errors=errs;}catch(e){out.failure=String(e.stack||e);}finally{await browser.close();srv.close();}
console.log(JSON.stringify(out,null,1));})();
