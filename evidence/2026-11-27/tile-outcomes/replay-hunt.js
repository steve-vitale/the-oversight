async(page)=>{
 const results=[];
 for(const height of [736,844]){
  const ctx=await page.context().browser().newContext({viewport:{width:390,height},isMobile:true,hasTouch:true});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  const tap=async locator=>{const b=await locator.boundingBox();if(!b||b.y<0||b.y+b.height>height+1)throw Error('Core control offscreen');await locator.tap();};
  const snap=async label=>p.evaluate(async label=>{
   const G=Scattering.Game,s=G.state.scholar,rect=sel=>{const b=document.querySelector(sel).getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom};};
   const sha=async raw=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw)))).map(x=>x.toString(16).padStart(2,'0')).join('');
   return{label,health:s.health,kcal:s.kcal,ticks:s.dayTicks,animal:s.animal,inventory:s.inventory,body:document.body.innerText,scroll:[scrollX,scrollY,document.documentElement.scrollHeight],rects:Object.fromEntries(['.detail','.ord-narration','.ord-controls'].map(sel=>[sel,rect(sel)])),stateHash:await sha(JSON.stringify(G.state)),committedHash:await sha(localStorage.getItem(G.state.runKey)),committed:localStorage.getItem(G.state.runKey)===JSON.stringify(G.state),touches:window.huntTouches};
  },label);
  try{
   await p.goto('http://127.0.0.1:8773/?journey=hunt-proof-'+height);
   await p.evaluate(async()=>{const f=await(await fetch('/evidence/2026-11-27/tile-outcomes/prepared-hunt.json')).json();localStorage.setItem(f.key,f.raw);});await p.reload();
   await tap(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForTimeout(500);
   await p.evaluate(()=>{window.huntTouches=[];document.addEventListener('pointerdown',e=>window.huntTouches.push({trusted:e.isTrusted,type:e.pointerType}),true);});
   const trace=[await snap('before tile review')];
   await tap(p.locator('.cell.creature').filter({hasText:'🦔'}));await tap(p.getByRole('button',{name:'Close tile details',exact:true}));trace.push(await snap('closed unpaid tile review'));
   for(let attempt=1;attempt<=10;attempt++){
    await tap(p.locator('.cell.creature').filter({hasText:'🦔'}));await tap(p.getByRole('button',{name:'Hunt',exact:true}));await p.waitForTimeout(400);
    const row=await snap('native hunt '+attempt);trace.push(row);
    await p.screenshot({path:`.playwright-mcp/hunt-result-${height}-${attempt}.png`});
    if(!row.animal)break;
   }
   const committedCapsule=await p.evaluate(async()=>{
    const G=Scattering.Game,raw=localStorage.getItem(G.state.runKey);
    const bytes=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());let str='';for(let i=0;i<bytes.length;i+=10000)str+=String.fromCharCode(...bytes.subarray(i,i+10000));
    return{key:G.state.runKey,encoding:'gzip-utf8-json-base64',gzipBase64:btoa(str)};
   });
   await p.waitForTimeout(1400);trace.push(await snap('before reload, no save helper'));
   await p.reload();await tap(p.getByRole('button',{name:'Continue',exact:true}));await p.waitForTimeout(500);trace.push(await snap('continued paid hunt'));
   await tap(p.getByRole('button',{name:'🎒 Pack',exact:true}));
   const carcass=p.locator('p').filter({hasText:/Porcupine.*carcass/});
   const carcassCopy=await carcass.allTextContents();await carcass.scrollIntoViewIfNeeded();
   await p.screenshot({path:`.playwright-mcp/hunt-carcass-${height}.png`});
   results.push({scope:'Prepared native-action phone proof, all attempts retained, no forced RNG; separate from natural attainment and human experience.',height,trace,carcassCopy,committedCapsule,errors});
  }finally{await ctx.close();}
 }
 return results;
}
