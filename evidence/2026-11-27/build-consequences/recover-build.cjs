'use strict';
// Restore the browser's original committed bytes in separate fresh processes.
const fs=require('fs'),z=require('zlib'),cp=require('child_process'),assert=require('assert/strict');
const file=process.argv[2];if(!file)throw Error('Usage: node recover-build.cjs <browser-receipt>');
if(process.argv[3]===undefined){
 const rows=JSON.parse(fs.readFileSync(file));assert.equal(rows.length,6);
 for(let i=0;i<rows.length;i++){
  const r=cp.spawnSync(process.execPath,[__filename,file,String(i)],{encoding:'utf8',maxBuffer:2e6});
  process.stdout.write(r.stdout);process.stderr.write(r.stderr);if(r.status)process.exitCode=1;
 }
}else(async()=>{
 const r=JSON.parse(fs.readFileSync(file))[+process.argv[3]];assert(!r.error);
 const c=r.committedCapsule,raw=z.gunzipSync(Buffer.from(c.gzipBase64,'base64')).toString(),stored=JSON.parse(raw),blobs=new Map([[c.key,raw]]);
 const before=r.trace.find(t=>t.label==='before reload without save helper');assert.equal(before.committed,true);
 const crypto=require('crypto');assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),before.committedHash);
 globalThis.localStorage={get length(){return blobs.size;},key:i=>[...blobs.keys()][i]??null,getItem:k=>blobs.get(k)??null,setItem:(k,v)=>blobs.set(k,String(v)),removeItem:k=>blobs.delete(k)};
 const K=require('../../../scripts/godpath/lib'),G=await K.load({seed:42});assert.equal(G.load(c.key),true);
 assert.equal(blobs.get(c.key),raw,'loading must not repair committed bytes');
 for(const k of ['day','dayTicks','kcal','health','water','inventory','equipped'])assert.deepEqual(G.state.scholar[k],stored.scholar[k],k);
 assert.equal(G.villagerId,stored.run.villagerId);assert.equal(G.tbfight,null);
 if(r.scenario==='garden')assert.deepEqual(G.map.tiles[4][4].plots,stored.run.map.tiles[4][4].plots);
 else assert.equal(G.state.scholar.equipped.melee?.itemId,r.scenario==='thief-offer'?'machete':undefined);
 console.log(JSON.stringify({height:r.height,scenario:r.scenario,independentProcess:true,unchangedCommittedBytes:true,day:G.state.scholar.day,ticks:G.state.scholar.dayTicks,food:G.state.scholar.kcal,melee:G.state.scholar.equipped.melee?.itemId||null}));
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
