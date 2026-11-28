async(page)=>{
 const results=[];
 const base=new URL(page.url()).origin;
 if(!/^http:\/\/(127\.0\.0\.1|localhost):/.test(base))throw Error('Disposable loopback preview required');
 for(const height of [736,844])for(const scenario of ['garden','thief-loss','thief-offer']){
  const context=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await context.newPage(),errors=[];
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message));
  const trace=[];
  const snap=async label=>{
   const row=await p.evaluate(async()=>{
    const G=Scattering.Game,s=G.state.scholar,raw=localStorage.getItem(G.state.runKey),plain=JSON.stringify(G.state);
    const sha=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(b=>b.toString(16).padStart(2,'0')).join('');
    return {day:s.day,ticks:s.dayTicks,food:s.kcal,health:s.health,water:s.water,equipped:s.equipped,inventory:s.inventory.map(i=>({itemId:i.itemId,name:i.name,units:i.units,kcalEach:i.kcalEach})),plots:G.map.tiles[4][4].plots,
     fight:G.tbfight?{round:G.tbfight.round,result:G.tbfight.result}:null,message:document.querySelector('.ord-narration')?.innerText,body:document.body.innerText,
     stateHash:await sha(plain),committedHash:raw&&await sha(raw),committed:raw===plain,scroll:[scrollY,document.documentElement.scrollHeight],touches:window.proofTouches};
   });trace.push({label,...row});return row;
  };
  const combatTap=async selector=>{
   if(!await p.locator(selector).isVisible())await p.locator('[data-field-panel="actions"]').tap();
   await p.locator(selector).tap();await p.waitForTimeout(1000);
   await p.waitForFunction(()=>!Scattering.Game.tbfight||Scattering.Game.tbIsPlayerTurn());
  };
  try{
   await p.goto(base+'/?journey=build-prepared-'+scenario+'-'+height);
   await p.evaluate(async scenario=>{const f=await(await fetch('/evidence/2026-11-27/build-consequences/prepared-'+(scenario==='garden'?'garden':'thief')+'.json')).json();localStorage.setItem(f.key,f.raw);},scenario);
   await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(500);
   await p.evaluate(()=>{window.proofTouches=[];document.addEventListener('pointerdown',e=>window.proofTouches.push({trusted:e.isTrusted,type:e.pointerType}),true);});
   await snap('continued declared scene');
   if(scenario==='garden'){
    await p.getByRole('button',{name:/^Garden ↗$/}).tap();await snap('unpaid garden review');
    await p.getByRole('button',{name:/^Cultivate · 200 kcal/}).tap();await p.waitForTimeout(400);
    const paid=await snap('paid native cultivation');
    if(!paid.message.includes('coax 1 growing bed forward by 4 days'))throw Error('Growth outcome displaced by bookkeeping');
    await p.screenshot({path:`.playwright-mcp/build-garden-${height}.png`});
    await p.getByRole('button',{name:'Close',exact:true}).tap();
    await p.getByRole('button',{name:'Menu',exact:true}).tap();await p.getByRole('button',{name:/^Codex \(/}).tap();
    const journal=await p.locator('body').innerText();
    if(journal.includes('undefined')||journal.includes('break-it'))throw Error('Broken or developer-only Journal copy');
    await p.getByRole('heading',{name:'⚡ tick removal',exact:true}).scrollIntoViewIfNeeded();
    await p.screenshot({path:`.playwright-mcp/build-journal-${height}.png`});
    await p.getByRole('button',{name:'Back',exact:true}).tap();await snap('read earned Journal');
   }else{
    await p.locator('.detail .cell.creature').tap();await p.getByRole('button',{name:'Fight',exact:true}).tap();await p.waitForTimeout(1000);
    await snap('native fight entry');
    if(scenario==='thief-offer')await combatTap('#c-offer');
    else for(let n=0;n<12&&await p.evaluate(()=>!!Scattering.Game.tbfight);n++){await combatTap('#c-wait');await snap('native Wait '+(n+1));}
    const ended=await snap('actual encounter resolved');
    if(ended.fight)throw Error('Encounter did not resolve through native controls');
    if(scenario==='thief-loss'&&(!ended.message.includes('Lost: Machete.')||ended.equipped.melee))throw Error('Loss missing from outcome or weapon retained');
    if(scenario==='thief-offer'&&(ended.message.includes('Lost:')||ended.equipped.melee?.itemId!=='machete'))throw Error('Food counterplay misreported as loss');
    if(scenario==='thief-offer'){
     const count=row=>row.inventory.filter(i=>i.kcalEach>0).reduce((n,i)=>n+i.units,0);
     if(count(ended)!==count(trace[0])-1)throw Error('Counterplay did not pay one real carried portion');
    }
    await p.screenshot({path:`.playwright-mcp/build-${scenario}-${height}.png`});
   }
   await snap('before reload without save helper');
   const committedCapsule=await p.evaluate(async()=>{
    const key=Scattering.Game.state.runKey,raw=localStorage.getItem(key);
    const bytes=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);
    return {key,gzipBase64:btoa(binary)};
   });
   await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.waitForTimeout(500);await snap('cold Continue');
   results.push({scope:'Declared prepared regression with native trusted touch. No gameplay helper calls, forced RNG or forced ending.',height,scenario,trace,committedCapsule,errors});
  }catch(error){results.push({height,scenario,trace,errors,error:error.message});}
  finally{await context.close();}
 }
 return results;
}
