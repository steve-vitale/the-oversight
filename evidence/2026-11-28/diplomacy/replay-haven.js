async(page)=>{
 const results=[],base='http://127.0.0.1:8773';
 for(const height of [736,844])for(const decision of ['accept','refuse']){
  const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await context.newPage(),trace=[];
  p.setDefaultTimeout(6000);const check=(cond,msg)=>{if(!cond)throw Error(msg);};
  const snap=async label=>{const r=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,saved=JSON.parse(localStorage.getItem(G.state.runKey));return {day:s.day,ticks:s.dayTicks,food:s.kcal,inventory:s.inventory,gate:G.state.stageBeats.stages.arc2,gateEffects:G.state.stageBeats.effects.filter(e=>e.stage==='arc2'),applications:G.mshipState().applications.map(a=>a.id),arrival:G.mshipState().arrivals.find(a=>a.id==='jesse_cortez')||null,saved:{day:saved.scholar.day,ticks:saved.scholar.dayTicks,food:saved.scholar.kcal,inventory:saved.scholar.inventory,gate:saved.stageBeats.stages.arc2,gateEffects:saved.stageBeats.effects.filter(e=>e.stage==='arc2'),applications:saved.village.mship.applications.map(a=>a.id),arrival:saved.village.mship.arrivals.find(a=>a.id==='jesse_cortez')||null},message:document.querySelector('.ord-narration')?.innerText};});trace.push({label,...r});return r;};
  const place=async()=>{if(!await p.locator('[data-field-close]').isVisible())await p.locator('[data-field-panel="place"]').tap();};
  try{
   await p.goto(base+'/?proof=haven-'+decision+'-'+height);await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-28/diplomacy/prepared-haven.json')).json();localStorage.setItem(f.key,f.raw);});await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
   await p.evaluate(()=>{window.havenTouches=[];document.addEventListener('pointerdown',e=>window.havenTouches.push({trusted:e.isTrusted,type:e.pointerType,control:{...(e.target.closest('button')?.dataset||{})}}),true);});
   const before=await snap('declared prepared Haven, actual applicant and reopened gate');
   await place();await p.locator('[data-stage-choice="arc2|keepgate"]').tap();const gate=await snap('native free gate choice before unload');
   check(gate.gate.choice==='keepgate'&&gate.saved.gate.choice==='keepgate'&&gate.gateEffects.some(e=>e.delta===-1)&&JSON.stringify(gate.gateEffects)===JSON.stringify(gate.saved.gateEffects),'Gate answer/effect not committed together');
   check(gate.food===before.food&&gate.ticks===before.ticks,'Free gate choice invented a body/time cost');
   await place();
   const b=p.locator('[data-mship-'+decision+'="jesse_cortez"]');await b.scrollIntoViewIfNeeded();await p.screenshot({path:'haven-'+decision+'-'+height+'.png'});await b.tap();const answer=await snap('native applicant '+decision+' before unload');
   check(!answer.applications.includes('jesse_cortez')&&!answer.saved.applications.includes('jesse_cortez'),'Answered applicant returned in the committed inbox');
   if(decision==='accept')check(answer.arrival?.status==='accepted'&&answer.arrival.arriveDay>answer.day&&JSON.stringify(answer.arrival)===JSON.stringify(answer.saved.arrival),'Accepted application or future arrival lost');
   else check(!answer.arrival&&!answer.saved.arrival,'Refusal invented a future arrival');
   const capsule=await p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));
   const cold=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),q=await cold.newPage();await q.goto(base+'/?proof=haven-cold');await q.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await q.reload();await q.getByRole('button',{name:'Continue',exact:true}).tap();
   const recovered=await q.evaluate(()=>{const G=Scattering.Game;return {gate:G.state.stageBeats.stages.arc2.choice,applications:G.mshipState().applications.map(a=>a.id),arrival:G.mshipState().arrivals.find(a=>a.id==='jesse_cortez')||null,inventory:G.state.scholar.inventory,ticks:G.state.scholar.dayTicks};});
   check(recovered.gate==='keepgate'&&!recovered.applications.includes('jesse_cortez')&&JSON.stringify(recovered.arrival)===JSON.stringify(answer.arrival)&&JSON.stringify(recovered.inventory)===JSON.stringify(answer.inventory)&&recovered.ticks===answer.ticks,'Fresh-context Continue changed the completed decisions or Forage');
   trace.push({label:'fresh-context native Continue',...recovered});await cold.close();
   const touches=await p.evaluate(()=>window.havenTouches);
   check(touches.every(t=>t.trusted&&t.type==='touch')&&touches.some(t=>t.control.stageChoice==='arc2|keepgate')&&touches.some(t=>t.control['mship'+(decision==='accept'?'Accept':'Refuse')]==='jesse_cortez')&&touches.some(t=>t.control.fieldPanel==='place'),'Named Haven decisions not covered by trusted touch');
   results.push({height,decision,ok:true,trace,touches});
  }catch(e){results.push({height,decision,ok:false,error:String(e.stack||e),trace});}finally{await context.close();}
 }
 return {scope:'Prepared actual applicant and explicit reopened gate; immediate bytes and independent-context recovery. Primary Forage is a separate scene. No natural arrival or succession claim.',results};
}
