async(page)=>{
 // PREPARED SCENE (labelled): pendingNational is planted on a real save to
 // render each national shape; taps are trusted CDP touches.
 const base=new URL(page.url()).origin;
 const c=await page.context().newCDPSession(page);
 await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await page.addInitScript(()=>{window.fieldTouches=JSON.parse(sessionStorage.ft||'[]');document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')window.fieldTouches.push({trusted:e.isTrusted,nat:e.target.closest('button')?.dataset?.national});sessionStorage.ft=JSON.stringify(window.fieldTouches);},true);});
 const H=page.viewportSize().height;
 async function tap(sel){
  const el=page.locator(sel).first();await el.scrollIntoViewIfNeeded();await page.waitForTimeout(150);
  const r=await el.boundingBox();if(!r||r.y<0||r.y+r.height>H||r.x<0||r.x+r.width>390)throw Error('offscreen '+sel+' '+JSON.stringify(r));
  const hit=await el.evaluate(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return at===e||e.contains(at)});
  if(!hit)throw Error('covered '+sel);
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]});
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(350);
 }
 await page.goto(base+'/');
 const key=await page.evaluate(async()=>{const d=await(await fetch('/evidence/2026-10-18/installed-update-old-save-r1.json',{cache:'no-store'})).json();localStorage.clear();for(const[k,v]of Object.entries(d.storage))localStorage.setItem(k,v);return Object.keys(d.storage).find(k=>k.startsWith('scattering-save-v1-'));});
 await page.goto(base+'/');
 await tap('button[data-load="'+key+'"]');await page.waitForTimeout(800);
 await page.evaluate(()=>{sessionStorage.clear();});
 const spy=()=>page.evaluate(()=>{const G=Scattering.Game;window.natCalls=JSON.parse(sessionStorage.natCalls||'[]');const real=G.answerNationalChoice;G.answerNationalChoice=function(how){const shape=(G.state.pendingNational||{}).shape;const r=real.apply(this,arguments);window.natCalls.push({how,shape,ret:r==null?null:String(r),after:G.state.pendingNational?G.state.pendingNational.shape:null});sessionStorage.natCalls=JSON.stringify(window.natCalls);return r;};});
 const others=await page.evaluate(()=>(Scattering.Game.state.otherVillages||[]).filter(v=>v.id!=='haven').slice(0,3).map(v=>v.id));
 const cases=[
  {shape:'conquest',led:true,want:['yoke','mercy','release','refuse'],absent:['feast'],press:'yoke'},
  {shape:'lead',led:true,want:['feast','host','cold','refuse'],absent:['yoke'],press:'cold'},
  {shape:'covenant',led:false,want:['pact','pool','walk','refuse'],absent:['swear'],press:'walk',shot:'covenant'},
  {shape:'trade',led:false,want:['sign','bargain','walk','refuse'],absent:['swear'],press:'walk'},
  {shape:'belong',led:false,want:['swear','serve','walk','refuse'],absent:['pact'],press:'refuse',shot:'belong'},
 ];
 const out=[];
 for(const k of cases){
  await page.evaluate(([k,others])=>{const G=Scattering.Game;G.state.pendingNational={shape:k.shape,led:k.led,primary:k.led?'haven':others[0],villages:['haven'].concat(others),day:G.state.scholar.day};G.save();},[k,others]);
  // Reload and Continue the planted save: the panel draws the beat as a
  // player who loads it would see it.
  await page.goto(base+'/');await page.waitForTimeout(400);
  await tap('button[data-load="'+key+'"]');await page.waitForTimeout(800);
  await spy();
  await tap('[data-field-panel="place"]');await page.waitForTimeout(300);
  const seen=await page.evaluate(()=>[...document.querySelectorAll('[data-national]')].map(b=>b.dataset.national));
  if(k.shot){await page.locator('[data-national]').first().scrollIntoViewIfNeeded();await page.screenshot({path:'evidence/2026-11-20/census/national-'+k.shot+'-390x'+H+'.png'});}
  await tap('[data-national="'+k.press+'"]');
  out.push({shape:k.shape,seen,missing:k.want.filter(w=>!seen.includes(w)),wrongShown:k.absent.filter(w=>seen.includes(w))});
 }
 return await page.evaluate(o=>({cases:o,calls:window.natCalls,touches:window.fieldTouches,refused:!!Scattering.Game.state.scaleRefused,defer:Scattering.Game.state._natDefer}),out);
}
