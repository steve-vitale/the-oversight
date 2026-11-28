async(page)=>{
 const browser=page.context().browser(),results=[];
 for(const height of [736,844]){
  const contexts=[],errors=[],consoleMessages=[],touches=[],trace=[];let p;
  const check=(ok,m)=>{if(!ok)throw Error(m);};
  const fresh=async capsule=>{
   const ctx=await browser.newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});contexts.push(ctx);p=await ctx.newPage();
   p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(['warning','error'].includes(m.type()))consoleMessages.push({type:m.type(),text:m.text()});});
   await p.addInitScript(()=>{window.assignmentTouches=[];document.addEventListener('pointerdown',e=>window.assignmentTouches.push({trusted:e.isTrusted,type:e.pointerType,data:{...(e.target.closest('button')?.dataset||{})}}),true);});
   await p.goto('http://127.0.0.1:8776/?proof=assignment-'+height);
   if(!capsule)capsule=await p.evaluate(async()=>{const cap=await(await fetch('/evidence/2026-11-28/campaign-continuation/run-a-0040.capture.json')).json();const bytes=Uint8Array.from(atob(cap.gzipBase64),c=>c.charCodeAt(0));const saved=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());return{key:saved.key,raw:saved.rawCommitted};});
   await p.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
  };
  const snap=async label=>{const v=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,z=JSON.parse(localStorage.getItem(G.state.runKey));const fields=q=>({day:q.scholar.day,ticks:q.scholar.dayTicks,kcal:q.scholar.kcal,health:q.scholar.health,inventory:q.scholar.inventory,assignment:q.village.assignments?.zoltan_nagy,refusal:q.village.lastRefusal});return{live:fields(G.state),committed:fields(z),body:document.body.innerText};});trace.push({label,...v});return v;};
  const collect=async()=>touches.push(...await p.evaluate(()=>window.assignmentTouches));
  try{
   await fresh();
   // Prepared eligibility only: guaranteed genuine low-trust refusal. Food,
   // identity, location and every paid outcome remain the actual capsule's.
   await p.evaluate(()=>{Scattering.Game.state.village.trust.zoltan_nagy=10;});
   await p.locator('[data-ent="vil:zoltan_nagy"]').tap();await p.locator('[data-act="ask"]').tap();
   const before=await snap('prepared trust10; actual inventory and nearby resident');
   await p.locator('[data-task="wood"]').tap();const refused=await snap('real assignment refusal; follow-up controls wired');
   check(refused.live.refusal?.vid==='zoltan_nagy'&&!refused.live.assignment,'Refusal assigned work');
   check(await p.locator('[data-refuse="deal"]').isVisible(),'Paid follow-up missing');
   await p.screenshot({path:'assignment-r2-refusal-'+height+'.png'});
   await p.locator('[data-refuse="leave"]').tap();const left=await snap('Leave it returns to person without food loss');
   check(JSON.stringify(left.live.inventory)===JSON.stringify(before.live.inventory),'Leaving paid food');
   check(left.live.kcal===before.live.kcal&&left.live.ticks===before.live.ticks,'Refusal/leave changed body or time');
   await p.locator('[data-act="ask"]').tap();await p.locator('[data-task="wood"]').tap();await p.locator('[data-refuse="deal"]').tap();
   const paid=await snap('actual one-portion deal and committed assignment');
   const units=v=>v.inventory.reduce((n,i)=>n+(i.units||0),0);
   check(units(before.live)-units(paid.live)===1,'Deal did not cost exactly one actual portion');
   check(paid.live.assignment?.task==='wood'&&paid.live.assignment.via==='deal','No actual paid wood assignment');
   check(JSON.stringify(paid.live)===JSON.stringify(paid.committed),'Completed paid action not committed');
   await p.screenshot({path:'assignment-r2-paid-'+height+'.png'});
   const capsule=await p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));await collect();await fresh(capsule);
   const cold=await snap('fresh-context native Continue retains payment and assignment');
   check(JSON.stringify(cold.live)===JSON.stringify(paid.committed),'Continue changed paid assignment/body/inventory');
   await collect();await fresh();
   await p.evaluate(()=>{Scattering.Game.state.village.trust.zoltan_nagy=10;});
   await p.locator('[data-ent="vil:zoltan_nagy"]').tap();await p.locator('[data-act="ask"]').tap();
   const appealBefore=await snap('separate original copy for actual known-goal appeal');
   await p.locator('[data-task="wood"]').tap();
   check(await p.locator('[data-refuse="appeal"]').isVisible(),'Actual known-goal appeal missing');
   await p.locator('[data-refuse="appeal"]').tap();const appealed=await snap('actual goal-aligned appeal assigns work without paying food');
   check(appealed.live.assignment?.task==='wood'&&appealed.live.assignment.via==='appeal','Goal-aligned appeal did not assign');
   check(JSON.stringify(appealed.live.inventory)===JSON.stringify(appealBefore.live.inventory),'Appeal paid food');
   check(JSON.stringify(appealed.live)===JSON.stringify(appealed.committed),'Appeal assignment not committed');
   await p.screenshot({path:'assignment-r2-appeal-'+height+'.png'});
   check(errors.length===0,'Page error: '+errors.join('; '));await collect();
   check(touches.length>0&&touches.every(t=>t.trusted&&t.type==='touch'),'Native trusted touches required');
   results.push({height,ok:true,trace,touches,errors,consoleMessages});
  }catch(e){results.push({height,ok:false,error:String(e.stack||e),trace,touches,errors,consoleMessages});}
  finally{for(const ctx of contexts)await ctx.close();}
 }
 return{scope:'Prepared separate copies of actual campaign0040; only Zoltan trust set24→10 to guarantee refusal. Actual normal UI, carried food payment, saved assignment and fresh-context Continue. Same Chromium process; not natural trust or installed lifecycle proof.',results};
}
