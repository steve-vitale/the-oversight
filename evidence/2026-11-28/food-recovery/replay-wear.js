async(page)=>{
 const browser=page.context().browser(),base='http://127.0.0.1:8776',results=[];
 for(const height of [736,844]){
  const contexts=[],trace=[];let p;
  const check=(c,m)=>{if(!c)throw Error(m);};
  const fresh=async capsule=>{const c=await browser.newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});contexts.push(c);p=await c.newPage();await p.goto(base+'/?proof=food-wear-'+height);if(!capsule)capsule=await p.evaluate(async()=>await(await fetch('/evidence/2026-11-28/food-recovery/prepared-unknown-food.json')).json());await p.evaluate(f=>localStorage.setItem(f.key,f.raw),capsule);await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();};
  const snap=async label=>{const s=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,z=JSON.parse(localStorage.getItem(G.state.runKey));return {armor:G.armorBonus(),torso:s.equipped.torso||null,savedTorso:z.scholar.equipped.torso||null,kcal:s.kcal,ticks:s.dayTicks,inventory:s.inventory};});trace.push({label,...s});return s;};
  try{
   await fresh();await p.evaluate(()=>{window.wearTouches=[];document.addEventListener('pointerdown',e=>window.wearTouches.push({trusted:e.isTrusted,type:e.pointerType,data:{...(e.target.closest('button')?.dataset||{})}}),true);});
   const before=await snap('prepared separate save with naturally earned enhanced flannel');
   await p.locator('[data-lm="character"]').tap();await p.locator('[data-unequip-slot="torso"]').tap();const removed=await snap('native Take off');
   await p.locator('[data-x]').tap();await p.locator('[data-lm="pack"]').tap();const index=removed.inventory.findIndex(i=>i.itemId==='flannel_shirt');check(index>=0,'Removed flannel missing');await p.locator('[data-equip-a="'+index+'"]').tap();
   const worn=await snap('native Wear; actual armor and immediate committed metadata');
   check(worn.armor===before.armor&&worn.armor>removed.armor,'Worn armor effect not restored');check(JSON.stringify(worn.torso)===JSON.stringify(before.torso)&&JSON.stringify(worn.torso)===JSON.stringify(worn.savedTorso),'Wear changed or failed to commit bond/enhancement metadata');
   check(worn.kcal===before.kcal&&worn.ticks===before.ticks,'Wear invented payment');
   await p.screenshot({path:'food-wear-'+height+'.png'});const touches=await p.evaluate(()=>window.wearTouches);check(touches.every(t=>t.trusted&&t.type==='touch'),'Untrusted wear input');
   const capsule=await p.evaluate(()=>({key:Scattering.Game.state.runKey,raw:localStorage.getItem(Scattering.Game.state.runKey)}));await fresh(capsule);const cold=await snap('fresh-context Continue retains actual worn effect');check(cold.armor===worn.armor&&JSON.stringify(cold.torso)===JSON.stringify(worn.torso),'Continue lost worn effect/identity');results.push({height,ok:true,trace,touches});
  }catch(e){results.push({height,ok:false,error:String(e.stack||e),trace});}finally{for(const c of contexts)await c.close();}
 }
 return {scope:'Separate prepared copy, no new gear grant; native Take off/Wear of naturally earned flannel. ArmorBonus is an actual effect read, not a claim that a new combat hit was mitigated. Fresh contexts, same browser process.',results};
}
