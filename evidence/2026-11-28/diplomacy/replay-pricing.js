async(page)=>{
 const results=[],base='http://127.0.0.1:8773';
 for(const height of [736,844])for(const variant of ['actual-pantry','shift']){
  const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await context.newPage(),trace=[];
  p.setDefaultTimeout(6000);const check=(cond,msg)=>{if(!cond)throw Error(msg);};
  const state=()=>p.evaluate(()=>{const G=Scattering.Game,v=G.state.otherVillages[0],saved=JSON.parse(localStorage.getItem(G.state.runKey));return {pantry:G.pantryKcalLive(G.state.village),pantryBytes:JSON.stringify(G.state.village.pantry),trust:v.trust,tension:v.commons.tension,deal:v.commons.deal,savedDeal:saved.otherVillages[0].commons.deal,savedPantry:G.pantryKcalLive(saved.village),ticks:G.state.scholar.dayTicks,message:document.querySelector('.ord-narration')?.innerText};});
  const place=async()=>{if(!await p.locator('[data-field-close]').isVisible())await p.locator('[data-field-panel="place"]').tap();};
  try{
   await p.goto(base+'/?proof=pricing-'+variant+'-'+height);
   await p.evaluate(async variant=>{const f=await(await fetch('/evidence/2026-11-28/diplomacy/prepared-diplomacy-'+(variant==='shift'?'ready':variant)+'.json')).json();if(variant==='shift'){
    const s=JSON.parse(f.raw);s.runKey+='-price-shift';s.village.pantry=[{name:'Expiring portions',units:5,kcalEach:100,spoilDay:s.scholar.day+1},{name:'Whole portions',units:5,kcalEach:513,spoilDay:9999}];f.key=s.runKey;f.raw=JSON.stringify(s);
   }localStorage.setItem(f.key,f.raw);},variant);
   await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
   await p.evaluate(()=>{window.priceTouches=[];document.addEventListener('pointerdown',e=>window.priceTouches.push({trusted:e.isTrusted,type:e.pointerType}),true);});
   await place();await p.getByRole('button',{name:/Talk about the shared ground/}).tap();const before=await state();await place();
   const offer=p.getByRole('button',{name:/Offer food for them to back off/});await offer.scrollIntoViewIfNeeded();
   const label=await offer.innerText(),quote=variant==='actual-pantry'?2064:2039;
   check(label.includes('('+quote+' kcal)'),'Whole-portion quote missing: '+label);
   const viewed=await state();check(viewed.pantryBytes===before.pantryBytes&&viewed.trust===before.trust&&viewed.ticks===before.ticks,'Rendering quote mutated gameplay');
   trace.push({label:'rendered whole-portion offer',quote,text:label,pantry:before.pantry});await p.screenshot({path:'diplomacy-price-'+variant+'-'+height+'.png'});
   if(variant==='shift'){
    // Declared component probe, not trusted UI coverage: another real engine
    // draw changes the terms, then a detached old handler is invoked.
    await offer.evaluate(el=>{window.oldOffer=el;Scattering.Game.pantryDraw(Scattering.Game.state.village,500,{});});
    const changed=await state();await p.evaluate(()=>window.oldOffer.click());const refused=await state();
    check(changed.pantry===2565&&refused.pantry===changed.pantry&&refused.trust===changed.trust&&!refused.deal&&/offer changed/.test(refused.message),'Stale quote charged or accepted');
    trace.push({label:'programmatic stale-handler component probe',before:changed.pantry,after:refused.pantry,message:refused.message});await place();
    check((await p.getByRole('button',{name:/Offer food for them to back off/}).innerText()).includes('(2052 kcal)'),'New price not offered for review');
   }
   const payBefore=await state();await p.getByRole('button',{name:/Offer food for them to back off/}).tap();const paid=await state();
   const price=variant==='actual-pantry'?2064:2052;
   check(payBefore.pantry-paid.pantry===price&&paid.deal==='tribute'&&paid.savedDeal==='tribute'&&paid.savedPantry===paid.pantry,'Actual committed payment differs from reviewed price');
   const touches=await p.evaluate(()=>window.priceTouches);check(touches.every(t=>t.trusted&&t.type==='touch'),'Native input trace invalid');
   trace.push({label:'native reviewed payment',price,before:payBefore.pantry,after:paid.pantry,trust:paid.trust,tension:paid.tension,savedPantry:paid.savedPantry});results.push({height,variant,ok:true,trace,touches});
  }catch(e){results.push({height,variant,ok:false,error:String(e.stack||e),trace});}finally{await context.close();}
 }
 return {scope:'Prepared actual-pantry replay plus explicitly programmatic stale-handler component controls. Original natural run unchanged.',results};
}
