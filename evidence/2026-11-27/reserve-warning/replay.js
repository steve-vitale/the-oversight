async(page)=>{
 const base=new URL(page.url()).origin,browser=page.context().browser(),results=[];
 for(const height of [736,844]){
  const ctx=await browser.newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});
  const p=await ctx.newPage(),consoleMessages=[],trace=[];
  await p.addInitScript(()=>{window.reserveTouches=[];document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')window.reserveTouches.push({trusted:e.isTrusted,x:e.clientX,y:e.clientY,text:e.target.closest('button')?.textContent});},true);});
  p.on('console',m=>{if(['warning','error'].includes(m.type()))consoleMessages.push({type:m.type(),text:m.text()});});
  p.on('pageerror',e=>consoleMessages.push({type:'pageerror',text:e.message}));
  const snap=label=>p.evaluate(label=>{const G=Scattering.Game,s=G.state.scholar;return{label,day:s.day,ticks:s.dayTicks,kcal:s.kcal,hp:s.health,inventory:JSON.parse(JSON.stringify(s.inventory)),risk:G.pantryReserveStatus(),over:G.over,lost:!!G.villageLost,ending:G.state.runEnd,state:JSON.stringify(G.state),committed:localStorage.getItem(G.state.runKey),text:document.body.innerText,viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY,document.documentElement.scrollHeight],rects:Object.fromEntries(['.detail','.ord-narration','.ord-controls','.ord-lowermenu'].map(sel=>{const r=document.querySelector(sel)?.getBoundingClientRect();return[sel,r&&{y:r.y,bottom:r.bottom,height:r.height}]}))};},label);
  async function record(label){const r=await snap(label);r.touch=await p.evaluate(()=>({points:navigator.maxTouchPoints,coarse:matchMedia('(pointer: coarse)').matches,events:window.reserveTouches.slice()}));trace.push(r);if(r.scroll[0]||r.scroll[1]||r.scroll[2]>height+1||Object.values(r.rects).some(b=>!b||b.y<0||b.bottom>height+1))throw Error('Core frame escaped viewport at '+label);if(!r.touch.coarse||!r.touch.points||!r.touch.events.length||r.touch.events.some(e=>!e.trusted))throw Error('Trusted touch missing');return r;}
  async function load(){await p.goto(base+'/?reserve-proof='+height);await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-27/reserve-warning/prepared-scene-r2.json')).json();localStorage.setItem(f.key,f.raw);localStorage.removeItem('scattering-saves-index');});await p.reload();await p.getByRole('button',{name:/^Continue/}).first().tap();await p.getByRole('button',{name:/^Night Eyes/}).tap();}
  try{
   await load();const initial=await record('prepared scene; chose offered Night Eyes through normal UI');
   await p.locator('.field-reserve').tap();await record('warning opens Place');
   const give=p.getByRole('button',{name:'Choose food to donate',exact:true}),box=await give.boundingBox();
   if(!box||box.y<0||box.y+box.height>height)throw Error('Donation route not initially visible');
   await p.screenshot({path:'.playwright-mcp/reserve-'+height+'-place.png'});
   await give.tap();const before=await record('Pack opened');
   await p.locator('[data-donate="0"]').tap();await record('donation quote');
   await p.locator('[data-donation-cancel]').tap();const cancelled=await record('cancel');
   const a=JSON.parse(before.state),b=JSON.parse(cancelled.state),diffs=[];
   function diff(x,y,path=''){if(JSON.stringify(x)===JSON.stringify(y))return;if(x&&y&&typeof x==='object'&&typeof y==='object'){for(const k of new Set([...Object.keys(x),...Object.keys(y)]))diff(x[k],y[k],path+'.'+k);}else diffs.push({path,before:x,after:y});}diff(a,b);
   if(cancelled.day!==before.day||cancelled.ticks!==before.ticks||cancelled.kcal!==before.kcal||JSON.stringify(cancelled.inventory)!==JSON.stringify(before.inventory)||JSON.stringify(cancelled.risk)!==JSON.stringify(before.risk)||before.committed!==cancelled.committed)throw Error('Cancel changed food, time, reserve or committed save');
   await p.locator('[data-donate="0"]').tap();await p.locator('[data-donation-units]').fill('12');await record('review 6000 kcal; four portions remain');
   await p.screenshot({path:'.playwright-mcp/reserve-'+height+'-quote.png'});
   await p.locator('[data-donation-confirm]').tap();const donated=await record('confirmed normal partial donation');
   if(donated.risk.kcal!==6000||donated.risk.nights!==4||!donated.risk.replenished||donated.inventory[0]?.units!==4||donated.kcal!==before.kcal||donated.ticks!==before.ticks)throw Error('Donation transfer or pending warning wrong');
   const committed=JSON.parse(donated.committed);
   await p.reload();await p.getByRole('button',{name:/^Continue/}).first().tap();const continued=await record('cold Continue');
   if(continued.risk.kcal!==6000||continued.risk.nights!==4||continued.inventory[0]?.units!==4||continued.day!==donated.day||continued.ticks!==donated.ticks)throw Error('Continue lost committed gift');
   await p.locator('.field-reserve').tap();await p.screenshot({path:'.playwright-mcp/reserve-'+height+'-pending.png'});await record('recovery pending in Place');
   await p.locator('[data-field-panel="menu"]').tap();await record('Menu before real Sleep');
   await p.locator('[data-lm="sleep"]').tap();await p.waitForTimeout(800);const settled=await record('actual Sleep and village meal settlement');
   if(settled.lost||settled.risk.nights!==0||settled.risk.warning||settled.risk.kcal<=0||settled.day<=donated.day||await p.locator('.field-reserve').count())throw Error('Actual fed meal did not clear warning');
   await p.screenshot({path:'.playwright-mcp/reserve-'+height+'-recovered.png'});
   results.push({height,scope:'Prepared granary scene, normal offered gift selected, trusted touch UI; not naturally earned progression or human understanding.',trace,cancelFullStateDiffs:diffs,consoleMessages,committedSaveParsed:!!committed});
  }catch(e){results.push({height,error:e.stack,trace,consoleMessages});}
 }
 return results;
}
