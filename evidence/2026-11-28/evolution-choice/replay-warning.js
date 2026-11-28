async(page)=>{
 const browser=page.context().browser(),results=[];
 for(const height of [736,844]){
  const c=await browser.newContext({viewport:{width:390,height},isMobile:true,hasTouch:true}),p=await c.newPage(),consoleMessages=[],errors=[];p.setDefaultTimeout(7000);p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(['warning','error'].includes(m.type()))consoleMessages.push({type:m.type(),text:m.text(),location:m.location()});});
  let observed;try{
   await p.goto('http://127.0.0.1:8776/?proof=reserve-warning-'+height);
   await p.evaluate(async()=>{const cap=await(await fetch('/evidence/2026-11-28/food-recovery/run-a-0036.capture.json')).json();const bytes=Uint8Array.from(atob(cap.gzipBase64),c=>c.charCodeAt(0));const saved=JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text());const state=JSON.parse(saved.rawCommitted);state.scholar.prog.crises['first-grave']=true;localStorage.setItem(saved.key,JSON.stringify(state));});
   await p.reload();await p.getByRole('button',{name:'Continue',exact:true}).tap();await p.evaluate(()=>{window.warningTouches=[];document.addEventListener('pointerdown',e=>window.warningTouches.push({trusted:e.isTrusted,type:e.pointerType}),true);});
   await p.locator('[data-field-panel="menu"]').tap();await p.locator('[data-lm="sleep"]:visible').tap();
   const v=await p.evaluate(()=>{const G=Scattering.Game,s=G.state.scholar,z=JSON.parse(localStorage.getItem(G.state.runKey));return{day:s.day,kcal:s.kcal,saved:{day:z.scholar.day,kcal:z.scholar.kcal},report:document.querySelector('.ord-narration')?.innerText,log:G.log.slice(-85).map(String),touches:window.warningTouches};});
   observed=v;if(v.day!==15||v.kcal<=500||v.saved.day!==15||v.saved.kcal!==v.kcal||!v.log.some(t=>/^⚠ WARNING: reserves critical\./.test(t))||!v.report.includes('Food reserves ran low overnight.')||v.report.includes('Eat tomorrow or the spiral begins.')||v.touches.some(t=>!t.trusted||t.type!=='touch'))throw Error('Actual night warning/meal/current report mismatch');
   await p.screenshot({path:'evolution-reserve-warning-r4-'+height+'.png'});results.push({height,ok:true,...v,consoleMessages,errors});
  }catch(e){results.push({height,ok:false,error:String(e.stack||e),observed,consoleMessages,errors});}finally{await c.close();}
 }
 return{scope:'Prepared separate copies of natural capsule0036 with ONLY the prior-first-grave crisis marker set, to isolate night-summary presentation from that urgent modal. Earlier unmodified r1/r2 pilots retain its actual interruption. Actual native Sleep and subsequent village meal; no RNG/food grants. Same Chromium process; immediate committed dawn inspected. No natural death, crisis, progression or event-rate claim.',results};
}
