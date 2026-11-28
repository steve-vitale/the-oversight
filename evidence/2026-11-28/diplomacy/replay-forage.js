async(page)=>{
 const results=[];
 for(const height of [736,844]){
  const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await context.newPage(),trace=[];
  p.setDefaultTimeout(6000);const check=(c,m)=>{if(!c)throw Error(m);};
  const snap=async label=>{const r=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,saved=JSON.parse(localStorage.getItem(G.state.runKey));return {day:s.day,ticks:s.dayTicks,food:s.kcal,inventory:s.inventory,saved:{day:saved.scholar.day,ticks:saved.scholar.dayTicks,food:saved.scholar.kcal,inventory:saved.scholar.inventory},message:document.querySelector('.ord-narration')?.innerText};});trace.push({label,...r});return r;};
  try{
   await p.goto('http://127.0.0.1:8773/?proof=forage-'+height);await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-28/diplomacy/prepared-forage.json')).json();localStorage.setItem(f.key,f.raw);});await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
   await p.evaluate(()=>{window.forageTouches=[];document.addEventListener('pointerdown',e=>{const b=e.target.closest('button');window.forageTouches.push({trusted:e.isTrusted,type:e.pointerType,label:b?.textContent,control:{...(b?.dataset||{})}});},true);});
   const before=await snap('declared eligible berry patch');await p.getByRole('button',{name:/^Forage/}).tap();let paid=await snap('first native attempt');
   if(paid.ticks===before.ticks&&await p.locator('[data-contest-choice]:visible').count()){
    await p.locator('[data-all-replies]').tap();await p.getByRole('button',{name:/^Double the watch/}).tap();const watch=await snap('actual queued Breach choice before unload');
    check(watch.food===before.food-150&&watch.saved.food===watch.food,'Actual Breach cost not committed');await p.getByRole('button',{name:/^Forage/}).tap();paid=await snap('actual native primary Forage');
   }
   check(paid.ticks>before.ticks&&paid.saved.ticks===paid.ticks&&paid.saved.food===paid.food&&JSON.stringify(paid.inventory)===JSON.stringify(paid.saved.inventory),'Actual primary Forage cost/reward not immediately durable');
   check(JSON.stringify(paid.inventory)!==JSON.stringify(before.inventory),'No actual harvest occurred in the declared eligible scene');await p.screenshot({path:'haven-forage-'+height+'.png'});
   const capsule=await p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));
   const cold=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),q=await cold.newPage();await q.goto('http://127.0.0.1:8773/?proof=forage-cold');await q.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await q.reload();await q.getByRole('button',{name:'Continue',exact:true}).tap();
   const recovered=await q.evaluate(()=>({ticks:Scattering.Game.state.scholar.dayTicks,food:Scattering.Game.state.scholar.kcal,inventory:Scattering.Game.state.scholar.inventory}));
   check(recovered.ticks===paid.ticks&&recovered.food===paid.food&&JSON.stringify(recovered.inventory)===JSON.stringify(paid.inventory),'Cold Continue lost the actual harvest or costs');trace.push({label:'fresh-context native Continue',...recovered});await cold.close();
   const touches=await p.evaluate(()=>window.forageTouches);check(touches.every(t=>t.trusted&&t.type==='touch')&&touches.some(t=>t.control.ctx!==undefined&&/^Forage/.test(t.label)),'Native primary Forage input not covered');results.push({height,ok:true,trace,touches});
  }catch(e){results.push({height,ok:false,error:String(e.stack||e),trace});}finally{await context.close();}
 }
 return {scope:'Prepared available known berry patch. Actual touch inputs, required story choice, paid harvest, immediate original bytes and fresh-context Continue. Not a natural harvest claim.',results};
}
