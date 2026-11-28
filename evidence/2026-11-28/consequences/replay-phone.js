async(page)=>{
 const results=[],base='http://127.0.0.1:8776';
 for(const height of [736,844])for(const variant of ['night','raid']){
  const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await context.newPage(),trace=[];
  p.setDefaultTimeout(7000);const check=(c,m)=>{if(!c)throw Error(m);};
  const snap=async label=>{const v=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,z=JSON.parse(localStorage.getItem(G.state.runKey));return {day:s.day,ticks:s.dayTicks,health:s.health,kcal:s.kcal,hydration:s.hydration,plots:G.tileAt(4,4).plots,saved:{day:z.scholar.day,ticks:z.scholar.dayTicks,kcal:z.scholar.kcal,plots:z.run.map.tiles[4][4].plots},report:document.querySelector('.ord-narration')?.innerText,raw:G.log.slice(-100).map(String)};});trace.push({label,...v});return v;};
  try{
   await p.goto(base+'/?proof=consequence-'+variant+'-'+height);await p.evaluate(async variant=>{const f=await(await fetch('/evidence/2026-11-28/consequences/prepared-'+variant+'.json')).json();localStorage.setItem(f.key,f.raw);},variant);await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
   await p.evaluate(variant=>{window.consequenceTouches=[];document.addEventListener('pointerdown',e=>window.consequenceTouches.push({trusted:e.isTrusted,type:e.pointerType,control:{...(e.target.closest('button')?.dataset||{})}}),true);
    if(variant==='raid'){const G=Scattering.Game,original=G.commonsTick;G.commonsTick=function(){const random=Math.random;try{Math.random=()=>0.01;return original.apply(this,arguments);}finally{Math.random=random;G.commonsTick=original;}};}
   },variant);
   const before=await snap('declared pre-Sleep checkpoint');await p.locator('[data-field-panel="menu"]').tap();await p.locator('[data-lm="sleep"]:visible').tap();await p.waitForTimeout(400);const dawn=await snap('native Sleep completed and committed');
   check(dawn.day===before.day+1&&dawn.saved.day===dawn.day&&dawn.saved.kcal===dawn.kcal,'Dawn or food not committed');
   check(dawn.report.includes('Now: '+Math.round(dawn.kcal).toLocaleString()+' kcal')&&dawn.report.includes('Health '+Math.round(dawn.health)),'Current condition does not describe real dawn');
   if(dawn.raw.some(t=>/STARVING:/.test(t)))check(dawn.report.includes('Food ran short overnight')&&!dawn.report.includes('STARVING:'),'Present-tense night warning survived the summary');
   await p.waitForTimeout(3500);await p.screenshot({path:'consequence-r5-'+variant+'-'+height+'.png'});
   if(variant==='raid'){
    check(dawn.plots.filter(p=>p.dead).length===2&&dawn.raw.some(t=>/trampled 2 garden plots/.test(t)),'Eligible actual controlled raid did not destroy both crops');
    check(dawn.report.includes('Garden: 2 crop beds died.'),'Actual crop loss missing from report');const shortcut=p.locator('[data-field-recover-garden]');check(await shortcut.isVisible(),'Recovery entry hidden');
    const visible=await p.locator('.ord-narration .dlg-line').evaluate(el=>({scroll:el.scrollTop,button:!!el.querySelector('button'),text:el.innerText}));check(!visible.scroll&&!visible.button&&visible.text.includes('Garden: 2 crop beds died.'),'Recovery control obscures the actual report');
    await shortcut.tap();const garden=await p.locator('body').innerText();check(/Garden|garden/.test(garden),'Shortcut failed to open actual Garden');
    const outside=p.locator('[data-garden="outside"]');if(await outside.isVisible())await outside.tap();
    const ready=await snap('actual garden entry before work');await p.locator('[data-garden="reclaim"]').tap();const paid=await snap('native clear-bed result before unload');
    check(paid.plots.filter(p=>p.dead).length===1&&paid.saved.plots.filter(p=>p.dead).length===1,'Actual cleared bed not committed');
    check(paid.kcal===ready.kcal-40&&paid.ticks>ready.ticks&&paid.saved.ticks===paid.ticks,'Recovery did not pay actual40kcal and time');
    check(paid.report.includes('You clear a dead bed.')&&!paid.report.includes('heads out for water'),'Garden result buried in ambient narration');await p.screenshot({path:'consequence-r5-recovery-'+height+'.png'});
   }
   const capsule=await p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));const latest=trace.at(-1);
   const cold=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),q=await cold.newPage();await q.goto(base+'/?proof=consequence-cold');await q.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await q.reload();await q.getByRole('button',{name:'Continue',exact:true}).tap();
   const recovered=await q.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar;return {day:s.day,ticks:s.dayTicks,kcal:s.kcal,plots:G.tileAt(4,4).plots};});check(recovered.day===latest.day&&recovered.ticks===latest.ticks&&recovered.kcal===latest.kcal&&JSON.stringify(recovered.plots)===JSON.stringify(latest.plots),'Fresh-context Continue changed dawn/recovery');trace.push({label:'fresh-context native Continue',...recovered});await cold.close();
   const touches=await p.evaluate(()=>window.consequenceTouches);check(touches.every(t=>t.trusted&&t.type==='touch')&&touches.some(t=>t.control.lm==='sleep')&&(variant!=='raid'||touches.some(t=>'fieldRecoverGarden'in t.control)&&touches.some(t=>t.control.garden==='reclaim')),'Named journey controls lack trusted touch');
   results.push({height,variant,ok:true,trace,touches});
  }catch(e){results.push({height,variant,ok:false,error:String(e.stack||e),trace});}finally{await context.close();}
 }
 return {scope:'Prepared pre-Sleep checkpoint; raid variant explicitly controls only real commonsTick RNG and eligibility. Native Sleep/recovery/Continue; not a naturally occurring new raid or independent OS-process recovery.',results};
}
