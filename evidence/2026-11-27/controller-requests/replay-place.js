async(page)=>{
 const p=page.context().browser().contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('journey=errand-prepared-active'));
 p.setDefaultTimeout(2500);
 const height=p.viewportSize().height,trace=[];
 const track=()=>{window.placeTouches=[];document.addEventListener('pointerdown',e=>window.placeTouches.push({trusted:e.isTrusted,type:e.pointerType,label:e.target.closest('button,summary')?.textContent}),true);};
 await p.addInitScript(track);await p.evaluate(track);
 await p.goto(new URL(p.url()).origin+'/?journey=errand-prepared-active');
 await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-27/worth-playing/errand-prepared-checkpoint.json')).json();localStorage.setItem(f.key,f.raw);});
 await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(350);
 await p.locator('[data-field-panel="place"]').tap();await p.locator('[data-feast]').scrollIntoViewIfNeeded();await p.locator('[data-feast]').tap();
 const snap=label=>p.evaluate(async label=>{
   const g=Scattering.Game,s=g.state.scholar,raw=localStorage.getItem(g.state.runKey);
   const hash=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(x=>x.toString(16).padStart(2,'0')).join('');
   return{label,day:s.day,ticks:s.dayTicks,kcal:s.kcal,pantry:g.pantryKcal(),inventory:JSON.stringify(s.inventory),stateHash:await hash(JSON.stringify(g.state)),committedHash:raw&&await hash(raw),text:document.body.innerText,bodyHeight:document.documentElement.scrollHeight,viewport:[innerWidth,innerHeight],touches:window.placeTouches};
 },label);
 const tap=async locator=>{const r=await locator.boundingBox();if(!r||r.y<0||r.y+r.height>height)throw Error('Offscreen prepared control');const hit=await locator.evaluate(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===at||e.contains(at);});if(!hit)throw Error('Covered prepared control');await locator.tap();};
 // Prepared replay restores only this owned scene. Management rows may
 // explicitly scroll; core controls may not.
 trace.push(await snap('feast quote'));
 await tap(p.getByRole('button',{name:'Close',exact:true}));trace.push(await snap('cancel feast'));
 await tap(p.locator('[data-field-panel="place"]'));
 trace.push(await snap('first Place view'));
 await p.waitForTimeout(700);await p.screenshot({path:`.playwright-mcp/place-decisions-${height}-r2.png`});
 await tap(p.locator('[data-stage-choice="ladderVillage|downriver"]'));
 trace.push(await snap('paid stage choice'));
 await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(350);
 trace.push(await snap('Continue stage choice'));
 await tap(p.locator('[data-field-panel="place"]'));
 await p.locator('[data-feast]').scrollIntoViewIfNeeded();await tap(p.locator('[data-feast]'));
 trace.push(await snap('priced feast after stage choice'));
 await p.waitForTimeout(700);await p.screenshot({path:`.playwright-mcp/feast-plan-${height}-r2.png`});
 await tap(p.locator('[data-ffeast-go]'));
 trace.push(await snap('paid feast'));
 await p.waitForTimeout(700);await p.screenshot({path:`.playwright-mcp/feast-result-${height}-r2.png`});
 await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(350);
 trace.push(await snap('Continue feast'));
 return{scope:'Prepared replay of actual dawn3 save. UI, payment and recovery only; not another natural journey.',height,trace};
}
