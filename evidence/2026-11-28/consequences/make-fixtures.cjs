const fs=require('fs'),path=require('path'),z=require('zlib'),crypto=require('crypto');
const root=path.join(__dirname,'oversight-audit'),dir=path.join(root,'evidence/2026-11-28/consequences');fs.mkdirSync(dir,{recursive:true});
const cap=JSON.parse(fs.readFileSync(path.join(root,'evidence/2026-11-28/diplomacy/run-a-0027.capture.json'),'utf8'));
const original=JSON.parse(z.gunzipSync(Buffer.from(cap.gzipBase64,'base64')));
if(crypto.createHash('sha256').update(original.rawCommitted).digest('hex')!==cap.committedSha256)throw Error('Original capsule hash mismatch');
for(const variant of ['night','raid']){
 const s=JSON.parse(original.rawCommitted);s.runKey+='-prepared-consequence-'+variant;s.runName='Prepared consequence '+variant;s.saveSeq=0;
 s.scholar.insideHaven=true;s.scholar.mx=4;s.scholar.my=4;s.run.map.px=4;s.run.map.py=4;s.run.location='haven';
 s.village.havenTier=2;
 const changes=['separate key/name/saveSeq','explicit Haven hall position','explicit palisade tier2 to isolate protected-night report; not earned in original Run A'];
 if(variant==='raid'){
  const tile=s.run.map.tiles[4][4],crop=tile.plots.find(p=>p.pid&&!p.dead);if(!crop)throw Error('No original live crop');
  tile.plots=[JSON.parse(JSON.stringify(crop)),JSON.parse(JSON.stringify(crop))];
  for(const v of s.otherVillages){v.trust=v.id==='village_0'?0:100;if(v.commons){v.commons.deal=null;v.commons.tension=v.id==='village_0'?100:0;}}
  changes.push('two explicit copies of the actual growing crop, no dead beds','one rival trust0/tension100/no deal, other rivals trust100/tension0','replay temporarily controls only commonsTick RNG to0.01 so the eligible real raid occurs; no injected outcome');
 }
 fs.writeFileSync(path.join(dir,'prepared-'+variant+'.json'),JSON.stringify({scope:'Prepared phone contrast from original pre-Sleep Run A capsule0027. Original campaign unchanged.',sourceCommittedSha256:cap.committedSha256,changes,key:s.runKey,raw:JSON.stringify(s)})+'\n');
}
console.log('Prepared normal night and explicitly eligible controlled-raid contrasts.');
