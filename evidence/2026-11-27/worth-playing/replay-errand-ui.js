async(page)=>{
 const p=page.context().browser().contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('journey=errand-prepared-active'));
 const height=p.viewportSize().height,trace=[];
 await p.evaluate(()=>{window.errandTouches=[];document.addEventListener('pointerdown',e=>window.errandTouches.push({trusted:e.isTrusted,type:e.pointerType,label:e.target.closest('button')?.textContent}),true);});
 const snap=label=>p.evaluate(async label=>{
  const G=Scattering.Game,s=G.state.scholar,raw=localStorage.getItem(G.state.runKey);
  const hash=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).map(b=>b.toString(16).padStart(2,'0')).join('');
  return{label,day:s.day,ticks:s.dayTicks,kcal:s.kcal,quest:s.activeQuest,berries:s.inventory.filter(i=>i.plantId==='blackberry').reduce((n,i)=>n+i.units,0),live:await hash(JSON.stringify(G.state)),committed:raw&&await hash(raw),body:document.body.innerText,scroll:[scrollX,scrollY,document.documentElement.scrollHeight,innerHeight],touches:window.errandTouches};
 },label);
 async function tap(selector){const b=p.locator(selector).first(),r=await b.boundingBox();if(!r||r.y<0||r.y+r.height>height)throw Error('Control outside phone '+selector);await b.tap({timeout:2500});await p.waitForTimeout(500);}
 await tap('[data-ent="vil:ella_johnson"]');await p.waitForTimeout(900);
 trace.push(await snap('person before review'));
 await tap('[data-act="errand"]');trace.push(await snap('review'));
 await p.screenshot({path:'.playwright-mcp/errand-review-'+height+'.png'});
 await tap('[data-errand-cancel]');trace.push(await snap('cancel'));
 await tap('[data-act="errand"]');await tap('[data-errand-confirm]');trace.push(await snap('paid before unload'));
 await p.screenshot({path:'.playwright-mcp/errand-fulfilled-'+height+'.png'});
 await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(700);trace.push(await snap('Continue'));
 return{scope:'Prepared replay of Run A committed dawn3 checkpoint, actual touch controls. No natural acquisition or human evidence claim.',height,trace};
}
