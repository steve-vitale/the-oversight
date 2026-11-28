async(page)=>{
 const ctx=await page.context().browser().newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const p=await ctx.newPage(),errors=[],consoleMessages=[];
 p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(['warning','error'].includes(m.type()))consoleMessages.push({type:m.type(),text:m.text()});});
 try{
  await p.addInitScript(()=>{window.continueTouches=[];document.addEventListener('pointerdown',e=>window.continueTouches.push({trusted:e.isTrusted,type:e.pointerType}),true);});
  await p.goto('http://127.0.0.1:8776/?proof=natural-0042');
  const capsule=await p.evaluate(async()=>{const cap=await(await fetch('/evidence/2026-11-28/campaign-continuation/run-a-0042.capture.json')).json();const bytes=Uint8Array.from(atob(cap.gzipBase64),c=>c.charCodeAt(0));const saved=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());return{key:saved.key,raw:saved.rawCommitted};});
  await p.evaluate(c=>localStorage.setItem(c.key,c.raw),capsule);await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();
  const receipt=await p.evaluate(raw=>{
   const G=Scattering.Game;
   const fields=q=>{const s=q.scholar;return{day:s.day,ticks:s.dayTicks,kcal:s.kcal,health:s.health,hydration:s.hydration,water:s.water,villagerId:s.villagerId,abilities:s.abilities,equipped:s.equipped,inventory:s.inventory,plots:q.run.map.tiles[4][4].plots,wood:q.village.wood,assignments:q.village.assignments};};
   const expected=fields(JSON.parse(raw)),actual=fields(G.state);
   return{expected,actual,ok:JSON.stringify(expected)===JSON.stringify(actual),touches:window.continueTouches,body:document.body.innerText};
  },capsule.raw);
  await p.screenshot({path:'campaign-natural-continue-0042-844.png'});
  if(!receipt.ok||errors.length||!receipt.touches.some(t=>t.trusted&&t.type==='touch'))throw Error('Natural Continue failed '+JSON.stringify({ok:receipt.ok,errors}));
  return{scope:'Unmodified actual committed day16 tick145 campaign capsule0042, trusted native Continue in a fresh context in the same Chromium process. No grants or fabricated body. Not installed lifecycle qualification.',...receipt,errors,consoleMessages};
 }finally{await ctx.close();}
}
