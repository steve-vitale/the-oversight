'use strict';
// Read the browser's already-committed bytes in independent Node processes.
// No save/action call may repair them during recovery.
const fs=require('fs'),z=require('zlib'),cp=require('child_process'),assert=require('assert/strict');
const receipt=process.argv[2];
if(!receipt)throw Error('Usage: node recover-hunt.js <browser-receipt>');
if(!process.argv[3]){
 for(const height of [736,844]){
  const r=cp.spawnSync(process.execPath,[__filename,receipt,String(height)],{encoding:'utf8',maxBuffer:2e6});
  process.stdout.write(r.stdout);process.stderr.write(r.stderr);if(r.status)process.exitCode=1;
 }
}else(async()=>{
 const row=JSON.parse(fs.readFileSync(receipt)).find(r=>r.height===+process.argv[3]);
 const capsule=row.committedCapsule,raw=z.gunzipSync(Buffer.from(capsule.gzipBase64,'base64')).toString();
 const stored=JSON.parse(raw),blobs=new Map([[capsule.key,raw]]);
 globalThis.localStorage={get length(){return blobs.size;},key:i=>[...blobs.keys()][i]??null,getItem:k=>blobs.get(k)??null,setItem:(k,v)=>blobs.set(k,String(v)),removeItem:k=>blobs.delete(k)};
 const K=require('../../../scripts/godpath/lib'),G=await K.load({seed:42});
 assert.equal(G.load(capsule.key),true);assert.equal(blobs.get(capsule.key),raw,'loading did not rewrite the checkpoint');
 const select=s=>({day:s.day,ticks:s.dayTicks,kcal:s.kcal,health:s.health,animal:s.animal,inventory:s.inventory,equipped:s.equipped});
 assert.deepEqual(select(G.state.scholar),select(stored.scholar));
 assert.equal(G.villagerId,stored.run.villagerId);
 assert.equal(G.state.scholar.animal,null,'successful native hunt stays resolved');
 assert.equal(G.state.scholar.inventory.filter(i=>i.foodState==='carcass').length,1);
 console.log(JSON.stringify({height:row.height,independentProcess:true,unchangedCommittedBytes:true,recovered:select(G.state.scholar)}));
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
