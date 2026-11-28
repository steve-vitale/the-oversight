async(page)=>{
 const results=[],base='http://127.0.0.1:8773';
 for(const height of [736,844])for(const variant of ['ready','poor']){
  const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await context.newPage(),errors=[];
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));const trace=[];
  const snap=async label=>{const row=await p.evaluate(()=>{
   const G=Scattering.Game,s=G.state.scholar,v=G.state.otherVillages.find(v=>v.id==='village_0'),raw=localStorage.getItem(G.state.runKey),saved=raw&&JSON.parse(raw),sv=saved?.otherVillages.find(v=>v.id==='village_0');
   return {day:s.day,ticks:s.dayTicks,food:s.kcal,health:s.health,pantry:G.pantryKcalLive(G.state.village),trust:v.trust,tension:v.commons.tension,deal:v.commons.deal,mult:v.commons.depleteMult,open:!!v.commonsTalkOpen,lastTalkDay:v.lastTalkDay,saveSeq:saved?.saveSeq,
    saved:sv&&{trust:sv.trust,tension:sv.commons.tension,deal:sv.commons.deal,mult:sv.commons.depleteMult,open:!!sv.commonsTalkOpen,pantry:G.pantryKcalLive(saved.village),day:saved.scholar.day,ticks:saved.scholar.dayTicks},message:document.querySelector('.ord-narration')?.innerText,body:document.body.innerText};
  });trace.push({label,...row});return row;};
  const check=(cond,msg)=>{if(!cond)throw Error(msg);};
  const place=async()=>{if(!await p.locator('[data-field-close]').isVisible())await p.locator('[data-field-panel="place"]').tap();};
  try{
   await p.goto(base+'/?proof=diplomacy-'+variant+'-'+height);
   await p.evaluate(async variant=>{const f=await(await fetch('/evidence/2026-11-28/diplomacy/prepared-diplomacy-'+variant+'.json')).json();localStorage.setItem(f.key,f.raw);},variant);
   await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
   await p.evaluate(()=>{window.proofTouches=[];document.addEventListener('pointerdown',e=>window.proofTouches.push({trusted:e.isTrusted,type:e.pointerType}),true);});
   const first=await snap('declared prepared scene');await place();
   check(await p.getByRole('heading',{name:'Emberhold',exact:true}).isVisible(),'Visited village missing from Place');
   await p.screenshot({path:'diplomacy-place-'+variant+'-'+height+'.png'});
   await p.locator('[data-field-close]').tap();const cancelled=await snap('close unpaid village card');
   for(const key of ['day','ticks','food','health','pantry','trust','tension','deal','open'])check(cancelled[key]===first[key],'Closing card changed '+key);
   if(variant==='poor'){
    await place();await p.getByRole('button',{name:/Sit & talk/}).tap();const talk=await snap('native paid talk');
    // This prepared 27->91 tick conversation stays before the part boundary;
    // time is paid now, while the existing metabolism settles at its boundary.
    check(talk.ticks-first.ticks===64&&talk.food===first.food&&talk.lastTalkDay===talk.day,'Talk time/use or pre-boundary food did not settle');
    check(talk.saved.ticks===talk.ticks&&talk.saved.trust===talk.trust,'Talk not immediately committed');
    await place();await p.getByRole('button',{name:/Sit & talk/}).tap();const repeated=await snap('same day refusal');
    check(repeated.ticks===talk.ticks&&repeated.food===talk.food&&repeated.trust===talk.trust,'Repeat talk silently charged or rewarded');
   }
   await place();await p.getByRole('button',{name:/Talk about the shared ground/}).tap();const opened=await snap('native commons opening');
   check(opened.open&&opened.saved.open,'Village-only decision not committed before unload');
   if(variant==='poor'){
    await place();await p.getByRole('button',{name:'Propose a split of the ground',exact:true}).tap();const refused=await snap('insufficient trust refusal with actual penalty');
    check(!refused.deal&&refused.tension===opened.tension+10&&refused.saved.tension===refused.tension,'Trust refusal lost its real consequence');
    await place();await p.getByRole('button',{name:/Talk about the shared ground/}).tap();await place();
    const before=await snap('before underfunded food offer');await p.getByRole('button',{name:/Offer food for them to back off/}).tap();const empty=await snap('underfunded food refusal');
    check(!empty.deal&&empty.pantry===0&&empty.food===before.food&&empty.ticks===before.ticks&&empty.open,'Underfunded offer changed resources or hid refusal');
    await place();await p.getByRole('button',{name:'Leave it alone',exact:true}).tap();const left=await snap('leave with stated consequence');
    check(!left.open&&left.tension===empty.tension+5&&left.saved.tension===left.tension,'Leaving did not commit its actual consequence');
   }else{
    await place();await p.getByRole('button',{name:/Offer food for them to back off/}).tap();const paid=await snap('native paid agreement before unload');
    check(paid.pantry===1000&&paid.deal==='tribute'&&paid.mult===0.5&&paid.trust===33&&paid.tension===55,'Agreement did not pay/change the actual commons');
    check(paid.saved.pantry===paid.pantry&&paid.saved.deal===paid.deal&&paid.saved.trust===paid.trust&&paid.saved.mult===paid.mult,'Agreement not already durable');
    await place();await p.screenshot({path:'diplomacy-paid-'+height+'.png'});
    const capsule=await p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));
    const cold=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),q=await cold.newPage();
    await q.goto(base+'/?proof=diplomacy-cold-'+height);await q.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await q.reload();await q.getByRole('button',{name:'Continue',exact:true}).tap();
    const recovered=await q.evaluate(()=>{const G=Scattering.Game,v=G.state.otherVillages.find(v=>v.id==='village_0');return {deal:v.commons.deal,mult:v.commons.depleteMult,trust:v.trust,tension:v.commons.tension,pantry:G.pantryKcalLive(G.state.village)};});
    check(recovered.deal==='tribute'&&recovered.mult===0.5&&recovered.pantry===1000&&recovered.trust===33&&recovered.tension===55,'Fresh-context Continue lost the actual agreement');
    trace.push({label:'fresh-context native Continue',...recovered});await cold.close();
   }
   const touches=await p.evaluate(()=>window.proofTouches);check(touches.length>5&&touches.every(t=>t.trusted&&t.type==='touch'),'Untrusted or non-touch input');
   check(!errors.length,'Browser runtime errors: '+errors.join(';'));results.push({height,variant,ok:true,trace,touches,errors});
  }catch(e){results.push({height,variant,ok:false,error:String(e.stack||e),trace,errors});}
  finally{await context.close();}
 }
 return {scope:'Prepared UI and immediate-save controls, actual current Game; not natural attainment, balance or human comprehension.',results};
}
