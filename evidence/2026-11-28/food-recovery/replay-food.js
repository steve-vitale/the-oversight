async(page)=>{
 const browser=page.context().browser(),base='http://127.0.0.1:8776',results=[];
 for(const height of [736,844])for(const variant of ['cook','smoke']){
  const contexts=[],trace=[],touches=[],errors=[];let p;
  const check=(ok,message)=>{if(!ok)throw Error(message);};
  const fresh=async(label,capsule)=>{
   const c=await browser.newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});contexts.push(c);p=await c.newPage();p.setDefaultTimeout(7000);
   p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript(()=>{window.foodTouches=[];document.addEventListener('pointerdown',e=>window.foodTouches.push({trusted:e.isTrusted,type:e.pointerType,control:{...(e.target.closest('button')?.dataset||{})}}),true);});
   await p.goto(base+'/?proof=food-'+variant+'-'+height+'-'+label);
   if(!capsule)capsule=await p.evaluate(async()=>await(await fetch('/evidence/2026-11-28/food-recovery/prepared-unknown-food.json')).json());
   await p.evaluate(f=>localStorage.setItem(f.key,f.raw),capsule);await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
  };
  const snap=async label=>{const state=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,z=JSON.parse(localStorage.getItem(G.state.runKey));return {day:s.day,ticks:s.dayTicks,kcal:s.kcal,health:s.health,stash:s.prepStash,inventory:s.inventory,knowledge:G.state.codex.monsters.nevermore,saved:{day:z.scholar.day,ticks:z.scholar.dayTicks,kcal:z.scholar.kcal,stash:z.scholar.prepStash,inventory:z.scholar.inventory},body:document.body.innerText,log:G.log.slice(-25).map(String)};});trace.push({label,...state});return state;};
  const capsule=()=>p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));
  const collect=async()=>touches.push(...await p.evaluate(()=>window.foodTouches));
  try{
   await fresh('start');await p.locator('[data-lm="pack"]').tap();const before=await snap('declared prepared source; unknown actual carcass');
   check(!before.knowledge.foodSafe&&before.kcal===1000,'Prepared knowledge/body mismatch');
   check(!/0\/portion|~182 kcal/.test(before.body),'Unknown butcher preview leaks or promises zero nutrition');
   const soup=before.inventory.findIndex(i=>i.name==='Canned soup');
   await p.locator('[data-eatone="'+soup+'"]').tap();await p.locator('[data-meal-cancel]').tap();const cancelled=await snap('native meal review cancelled without payment');
   check(cancelled.kcal===before.kcal&&cancelled.ticks===before.ticks&&JSON.stringify(cancelled.inventory)===JSON.stringify(before.inventory),'Meal cancellation changed resources');
   await p.locator('[data-stash-askclean="0"]').tap();const cleaned=await snap('native specialist cleaning');
   check(cleaned.ticks-before.ticks===8&&cleaned.stash[0].unrevealedMeat.kcalEach===182,'Actual Hannah cleaning yield/time mismatch');
   check(!/0\/portion| · safe ·/.test(cleaned.body),'Unknown preparation promises safe food');
   if(variant==='cook')await p.evaluate(()=>{const G=Scattering.Game,f=G.cookOutcome;G.cookOutcome=function(...args){const r=Math.random;try{Math.random=()=>.01;return f.apply(this,args);}finally{Math.random=r;G.cookOutcome=f;}};});
   await p.locator(variant==='cook'?'[data-stash-cook="0"]':'[data-stash-smoke="0"]').tap();const prepared=await snap('native preparation; still unknown; immediate committed bytes');
   const yieldKcal=variant==='cook'?182:173;
   check(prepared.ticks-cleaned.ticks===(variant==='cook'?40:16),'Actual preparation time mismatch');
   check(prepared.kcal===1000&&prepared.stash[0].kcalEach===0&&prepared.stash[0].edible===false&&prepared.stash[0].unrevealedMeat.kcalEach===yieldKcal,'Preparation reveals nutrition early or loses physical yield');
   check(JSON.stringify(prepared.stash)===JSON.stringify(prepared.saved.stash)&&prepared.ticks===prepared.saved.ticks,'Preparation not immediately committed');
   await p.locator('[data-stash-meattest="0"]').scrollIntoViewIfNeeded();await p.screenshot({path:'food-r3-'+variant+'-unknown-'+height+'.png'});const unknownSave=await capsule();await collect();
   await fresh('unknown-continue',unknownSave);await p.locator('[data-lm="pack"]').tap();const recovered=await snap('fresh-context Continue before identification');
   check(recovered.kcal===prepared.kcal&&recovered.ticks===prepared.ticks&&JSON.stringify(recovered.stash)===JSON.stringify(prepared.stash),'Unknown preparation changed on Continue');
   await p.locator('[data-stash-meattest="0"]').tap();const tested=await snap('native cautious test; actual physical result revealed');
   check(tested.ticks-recovered.ticks===32&&tested.stash[0].kcalEach===yieldKcal&&tested.stash[0].edible===true&&!tested.stash[0].unrevealedMeat,'Test lost actual yield or left it unavailable');
   check(tested.stash[0].foodState===(variant==='cook'?'cooked':'preserved')&&!/Risky: raw meat/.test(tested.stash[0].prep),'Test replaced actual preparation with raw description');
   await p.locator('[data-stash-food="0"]').scrollIntoViewIfNeeded();await p.screenshot({path:'food-r3-'+variant+'-tested-'+height+'.png'});
   await p.locator('[data-stash-food="0"]').tap();const packed=await snap('native Pack food');
   const index=packed.inventory.findIndex(i=>i.plantId==='meat_nevermore');check(index>=0&&packed.inventory[index].kcalEach===yieldKcal,'Actual prepared food missing in pack');
   await p.locator('[data-eatone="'+index+'"]').tap();const eaten=await snap('native Eat; body and consumed portion immediately committed');
   check(eaten.kcal===1000+yieldKcal&&eaten.saved.kcal===eaten.kcal&&!eaten.inventory.some(i=>i.plantId==='meat_nevermore'),'Meal not physically consumed/committed');
   const mealSave=await capsule();await collect();await fresh('meal-continue',mealSave);const final=await snap('fresh-context Continue after meal');
   check(final.kcal===eaten.kcal&&final.ticks===eaten.ticks&&!final.inventory.some(i=>i.plantId==='meat_nevermore'),'Meal changed/duplicated on Continue');await collect();
   check(touches.length>0&&touches.every(t=>t.trusted&&t.type==='touch'),'Untrusted/non-touch input');check(errors.length===0,'Runtime browser errors');
   results.push({height,variant,ok:true,yieldKcal,trace,touches,errors});
  }catch(e){results.push({height,variant,ok:false,error:String(e.stack||e),trace,touches,errors});}finally{for(const c of contexts)await c.close();}
 }
 return {scope:'Separate prepared copies of actual day14 save and actual Nevermore corpse. Explicit1000kcal/knowledge reset; cookOutcome-only RNG0.01 gives declared perfect cook; smoke uses actual learned skill. Native trusted touch, immediate committed saves and fresh contexts; not independent OS-process or natural attainment evidence.',results};
}
