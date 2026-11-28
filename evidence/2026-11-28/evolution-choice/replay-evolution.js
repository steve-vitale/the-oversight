async(page)=>{
 const browser=page.context().browser(),base='http://127.0.0.1:8776',results=[];
 for(const height of [736,844])for(const choice of ['system_utility__sovereign','system_utility__hearth']){
  const contexts=[],trace=[],touches=[],errors=[],consoleMessages=[];let p;
  const check=(ok,m)=>{if(!ok)throw Error(m);};
  const fresh=async capsule=>{const c=await browser.newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});contexts.push(c);p=await c.newPage();p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(['warning','error'].includes(m.type()))consoleMessages.push({type:m.type(),text:m.text(),location:m.location()});});
   await p.addInitScript(()=>{window.evolutionTouches=[];document.addEventListener('pointerdown',e=>window.evolutionTouches.push({trusted:e.isTrusted,type:e.pointerType,data:{...(e.target.closest('button')?.dataset||{})}}),true);});
   await p.goto(base+'/?proof=evolution-'+height+'-'+choice);
   if(!capsule)capsule=await p.evaluate(async()=>{const cap=await(await fetch('/evidence/2026-11-28/food-recovery/run-a-0036.capture.json')).json();const bytes=Uint8Array.from(atob(cap.gzipBase64),c=>c.charCodeAt(0));const saved=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());return{key:saved.key,raw:saved.rawCommitted};});
   await p.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
  };
  const snap=async label=>{const v=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,z=JSON.parse(localStorage.getItem(G.state.runKey));return {day:s.day,ticks:s.dayTicks,kcal:s.kcal,health:s.health,pending:s.pendingEvolution,deferred:s.evolutionDeferred,choices:s.evolutionChoices,abilities:s.abilities,plan:G.gardenMagicPlan(),yield:G.modTarget('forage.yield',1),foodEfficiency:G.modTarget('food.eat_target_mult',1),saved:{pending:z.scholar.pendingEvolution,deferred:z.scholar.evolutionDeferred,abilities:z.scholar.abilities,kcal:z.scholar.kcal,ticks:z.scholar.dayTicks},body:document.body.innerText};});trace.push({label,...v});return v;};
  const save=()=>p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));
  const collect=async()=>touches.push(...await p.evaluate(()=>window.evolutionTouches));
  try{
   await fresh();const before=await snap('unmodified actual earned pending evolution in separate context');check(before.pending==='green_thumb'&&before.choices.length===2,'Original earned offer missing');
   check(await p.getByRole('button',{name:'You: choose an evolution',exact:true}).isVisible(),'Ordinary navigation does not expose earned choice');await p.locator('[data-lm="character"]').tap();
   const options=await p.locator('[data-evolution-choice]').count();check(options===3,'Actual two choices and Not yet missing');
   await p.locator('[data-evolution-choice="defer"]').tap();const deferred=await snap('native Not yet, immediately committed without cost');check(deferred.deferred===true&&deferred.saved.deferred===true&&deferred.pending==='green_thumb'&&deferred.kcal===before.kcal&&deferred.ticks===before.ticks,'Deferral lost choice, paid or failed to commit');
   const deferredSave=await save();await collect();await fresh(deferredSave);await p.locator('[data-lm="character"]').tap();const recovered=await snap('fresh-context Continue keeps actual deferred choices');check(recovered.pending===before.pending&&JSON.stringify(recovered.choices)===JSON.stringify(before.choices),'Deferred choice changed during Continue');
   await p.locator('[data-evolution-choice="'+choice+'"]').scrollIntoViewIfNeeded();await p.screenshot({path:'evolution-r3-review-'+choice+'-'+height+'.png'});await p.locator('[data-evolution-choice="'+choice+'"]').tap();const picked=await snap('native named choice, real held effect and immediate committed identity');
   const evolved=picked.abilities.find(a=>a.id===choice);check(evolved?.evolvedFrom==='green_thumb'&&evolved.level===3&&picked.pending===null,'Choice failed to evolve actual mastered root');
   check(JSON.stringify(picked.abilities)===JSON.stringify(picked.saved.abilities)&&picked.saved.pending===null,'Evolution not immediately committed');
   check(picked.kcal===before.kcal&&picked.ticks===before.ticks&&picked.saved.kcal===before.kcal,'Choice invented a cost');check(JSON.stringify(picked.plan)===JSON.stringify(before.plan),'Evolution removed actual mastered cultivation plan');
   check(choice.endsWith('sovereign')?picked.yield>before.yield:picked.foodEfficiency>before.foodEfficiency,'Chosen actual held modifier did not apply');
   check(await p.locator('[data-evolution-choice]').count()===0,'Spent choice remains active');
   await p.locator('summary').filter({hasText:'Abilities (3/5)'}).tap();await p.locator('summary').filter({hasText:(choice.endsWith('sovereign')?'Green Sovereign':'Hearth King')+' ACTIVE'}).tap();await p.screenshot({path:'evolution-r3-result-'+choice+'-'+height+'.png'});
   const body=await p.locator('body').innerText();check(body.includes('Cultivate the beds')&&body.includes('Evolution:'),'Evolved ability card hides inherited action or actual evolution');
   const pickedSave=await save();await collect();await fresh(pickedSave);const cold=await snap('fresh-context Continue retains chosen identity, root action and effect');check(JSON.stringify(cold.abilities)===JSON.stringify(picked.abilities)&&cold.pending===null&&JSON.stringify(cold.plan)===JSON.stringify(before.plan)&&cold.yield===picked.yield&&cold.foodEfficiency===picked.foodEfficiency,'Chosen evolution changed during Continue');await collect();
   check(touches.length>0&&touches.every(t=>t.trusted&&t.type==='touch'),'Non-touch/untrusted input');check(errors.length===0,'Browser runtime errors');results.push({height,choice,ok:true,trace,touches,errors,consoleMessages});
  }catch(e){results.push({height,choice,ok:false,error:String(e.stack||e),trace,touches,errors,consoleMessages});}finally{for(const c of contexts)await c.close();}
 }
 return {scope:'Prepared separate-context copies of unmodified committed natural capsule0036: earned L3 and actual offered choices, no mastery/food/RNG grants. Trusted native Not yet/choice, committed-before-unload and fresh contexts. Same Chromium process. Held modifiers and retained cultivation plan are effect reads; actual paid post-evolution cultivation is separately exercised through the shared Game/UI contract.',results};
}
