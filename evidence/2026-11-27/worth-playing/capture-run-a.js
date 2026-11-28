async(page)=>{
 const p=page.context().browser().contexts().flatMap(c=>c.pages()).find(p=>p.url().includes('journey=first'));
 if(!p)throw Error('Owned run A page missing');
 return await p.evaluate(async()=>{
  const G=Scattering.Game,s=G.state.scholar,raw=localStorage.getItem(G.state.runKey);
  const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)))).map(n=>n.toString(16).padStart(2,'0')).join('');
  const data={scope:'Source-informed agent, unprepared normal run. Read-only capture; no Game action or save call.',at:new Date().toISOString(),url:location.href,worldSeed:G.state.worldSeed,key:G.state.runKey,bearer:G.villagerId,day:s.day,ticks:s.dayTicks,kcal:s.kcal,health:s.health,water:s.water,inventory:s.inventory,body:document.body.innerText,touches:window.journeyTouches,rawCommitted:raw,stateSha256:await digest(JSON.stringify(G.state)),committedSha256:raw&&await digest(raw),viewport:[innerWidth,innerHeight],scroll:[scrollX,scrollY,document.documentElement.scrollHeight]};
  const bytes=new Uint8Array(await new Response(new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let binary='';for(let i=0;i<bytes.length;i+=10000)binary+=String.fromCharCode(...bytes.subarray(i,i+10000));
  return{encoding:'gzip-utf8-json-base64',day:data.day,ticks:data.ticks,worldSeed:data.worldSeed,key:data.key,stateSha256:data.stateSha256,committedSha256:data.committedSha256,gzipBase64:btoa(binary)};
 });
}
