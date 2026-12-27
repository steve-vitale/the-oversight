'use strict';
// node trimrun.js <root> <seed> <policy> <days> <out>: one mark a day of the whole state, the three histories left out; saved and opened again on day 60.
const path=require('path'),fs=require('fs'),crypto=require('crypto');const [root,seed,pol,days,out]=process.argv.slice(2);process.chdir(root);
const blobs=new Map();globalThis.localStorage={get length(){return blobs.size;},key:i=>[...blobs.keys()][i]??null,getItem:k=>blobs.get(k)??null,removeItem:k=>blobs.delete(k),setItem:(k,v)=>blobs.set(k,String(v))};
const H=require(path.join(root,'scripts/sim-harness')),policy=require(path.join(root,'scripts/policies',pol))[pol];
(async()=>{const {Game:G}=await H.loadGame({seed:+seed,mode:'hauls',landing:'varied',fullTelemetry:false});const S=globalThis.Scattering;const rows=[];let reopened=false;
 const mark=()=>{const s=JSON.parse(JSON.stringify(G.state)),v=s.village;delete v.bondScoreLog;if(v.vbrain)delete v.vbrain.logs;for(const c of Object.values(v.conv||{}))delete c.saidLines;delete s.startedAt;delete s.pacing;for(const c of Object.values((v.vbrain||{}).commit||{}))if(c)delete c.logIndex;
  const strip=o=>{if(o&&typeof o==='object'){for(const k of Object.keys(o)){if(/^(lastTs|ts|lastPlayed|at)$/.test(k)&&typeof o[k]==='number')delete o[k];else strip(o[k]);}}};strip(s);return crypto.createHash('sha1').update(JSON.stringify(s)).digest('hex').slice(0,16);};
 const e=G.endDay;G.endDay=function(){const r=e.apply(this,arguments);if(!this.over){const d=this.state.scholar.day;rows.push([d,mark()]);
  if(d>=60&&!reopened){reopened=true;const ok=this.save();const k=S.state.listSaves()[0].key;rows.push(['saved',ok,blobs.get(k).length>0]);this._reopen=k;}}return r;};
 const q={...policy};let res;await H.quietLog(async()=>{await H.setupGame(G);
  res=await H.runDays(G,q,{days:60});if(!G.over&&G.state.scholar.day>=60){G.save();const k=S.state.listSaves()[0].key;rows.push(['opened',G.load(k),mark()]);res=await H.runDays(G,q,{days:+days});}});
 let size=0;if(!G.over){G.save();size=blobs.get(S.state.listSaves()[0].key).length;}
 fs.writeFileSync(out,rows.map(r=>r.join(' ')).join('\n')+'\nEND '+G.state.scholar.day+' '+(res&&res.endReason)+'\n');console.log(out,rows.length,'day',G.state.scholar.day,res&&res.endReason,'save chars',size);process.exit(0);
})().catch(e=>{console.error(e.stack);process.exit(1);});
