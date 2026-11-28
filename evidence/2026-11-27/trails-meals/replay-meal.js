async(page)=>{
 const height=page.viewportSize().height,base=new URL(page.url()).origin;
 const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});
 const p=await context.newPage(),trace=[];p.setDefaultTimeout(3500);
 await p.addInitScript(()=>{window.mealTouches=[];document.addEventListener('pointerdown',e=>window.mealTouches.push({trusted:e.isTrusted,type:e.pointerType,label:e.target.closest('button')?.textContent}),true);});
 const snap=label=>p.evaluate(async label=>{
   const g=Scattering.Game,s=g.state.scholar,raw=localStorage.getItem(g.state.runKey);
   const hash=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).map(n=>n.toString(16).padStart(2,'0')).join('');
   return{label,day:s.day,ticks:s.dayTicks,kcal:s.kcal,hp:s.health,inventory:s.inventory,equipped:s.equipped,armor:Scattering.equipment.armorOf(s,g.data.items),stateHash:await hash(JSON.stringify(g.state)),committedHash:raw&&await hash(raw),text:document.body.innerText,touches:window.mealTouches,viewport:[innerWidth,innerHeight],bodyHeight:document.documentElement.scrollHeight};
 },label);
 const tap=async locator=>{const b=await locator.boundingBox();if(!b||b.y<0||b.y+b.height>height)throw Error('Offscreen control');await locator.tap();};
 try{
  await p.goto(base+'/?journey=meal-prepared-'+height);
  await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-27/trails-meals/prepared-scene.json')).json();localStorage.setItem(f.key,f.raw);});await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(500);
  await tap(p.getByRole('button',{name:'🎒 Pack',exact:true}));trace.push(await snap('before review'));
  await p.locator('[data-eatone="1"]').scrollIntoViewIfNeeded();await p.locator('[data-eatone="1"]').tap();await p.waitForTimeout(700);trace.push(await snap('meal review'));
  await p.screenshot({path:`.playwright-mcp/meal-review-${height}-r1.png`});
  await tap(p.locator('[data-meal-cancel]'));trace.push(await snap('cancel meal'));
  await p.locator('[data-eatone="1"]').scrollIntoViewIfNeeded();await p.locator('[data-eatone="1"]').tap();await p.locator('[data-meal-units]').fill('3');await tap(p.locator('[data-meal-confirm]'));await p.waitForTimeout(700);trace.push(await snap('three paid portions'));
  await p.screenshot({path:`.playwright-mcp/meal-result-${height}-r1.png`});
  await p.locator('[data-equip-a="0"]').scrollIntoViewIfNeeded();await p.locator('[data-equip-a="0"]').tap();trace.push(await snap('worn jacket'));
  // Unknown food remains a testable lump, with no Eat/Donate action.
  const unknown=await p.locator('[data-test]').locator('..').innerText();
  await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(500);trace.push(await snap('continued paid food and armor'));
  await tap(p.getByRole('button',{name:/^Actions/}));
  const disabled=await p.getByRole('button',{name:/Follow fleeing prey/}).isDisabled();
  await p.getByRole('button',{name:/Read Sign/}).tap();await p.waitForTimeout(500);trace.push(await snap('historic sightings are not local sign'));
  await p.screenshot({path:`.playwright-mcp/trail-result-${height}-r1.png`});
  await tap(p.getByRole('button',{name:'Menu',exact:true}));await tap(p.getByRole('button',{name:'😴 Sleep',exact:true}));await p.waitForTimeout(800);trace.push(await snap('summarized actual dawn'));
  await p.screenshot({path:`.playwright-mcp/dawn-result-${height}-r1.png`});
  await tap(p.getByRole('button',{name:'🧬 You',exact:true}));trace.push(await snap('dawn receipt survives opening You'));
  return{scope:'Prepared supplemental UI proof; not natural gear/food attainment, combat efficacy or human evidence.',height,trace,unknown,followDisabled:disabled};
 }finally{await context.close();}
}
