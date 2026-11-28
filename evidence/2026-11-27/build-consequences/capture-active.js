async(page)=>{
 const p=page.context().browser().contexts().flatMap(c=>c.pages()).find(p=>new URL(p.url()).searchParams.get('journey')==='first');
 if(!p)throw Error('Original active journey tab missing');
 return p.evaluate(async()=>{
  const G=Scattering.Game,key=G.state.runKey,rawCommitted=localStorage.getItem(key),rawLive=JSON.stringify(G.state);
  const sha=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).map(b=>b.toString(16).padStart(2,'0')).join('');
  const record={scope:'Original source-informed Run A. Read-only capture; no save helper or unload. Consult the journey account for intervening runtime reloads.',key,rawCommitted,rawLive,log:G.log.slice(-120).map(String),body:document.body.innerText};
  const bytes=new Uint8Array(await new Response(new Blob([JSON.stringify(record)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
  let binary='';for(let i=0;i<bytes.length;i++)binary+=String.fromCharCode(bytes[i]);
  return {encoding:'gzip-utf8-json-base64',day:G.state.scholar.day,ticks:G.state.scholar.dayTicks,key,stateSha256:await sha(rawLive),committedSha256:rawCommitted&&await sha(rawCommitted),gzipBase64:btoa(binary)};
 });
}
