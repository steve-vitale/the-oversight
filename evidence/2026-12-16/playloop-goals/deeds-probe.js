// Who earns which deeds, by villager (a counting wrapper on creditDeed and resolveOneAssignment).
// Run from the repo root: SEED=7 POLICY=playloop DAYS=60 node evidence/2026-12-16/playloop-goals/deeds-probe.js
const path=require('path');const ROOT=path.resolve(__dirname,'..','..','..');
const { loadGame, setupGame, quietLog, runDays } = require(ROOT+'/scripts/sim-harness.js');
(async()=>{
 const seed=+process.env.SEED||7, pol=process.env.POLICY||'playloop', days=+process.env.DAYS||60;
 const pm=require(ROOT+'/scripts/policies/'+pol+'.js'); const policy=pm[pol]||pm;
 const {Game:G}=await loadGame({seed}); await quietLog(()=>setupGame(G,'Columbus, Ohio'));
 const D={}, T={};
 const cd=G.creditDeed; G.creditDeed=function(vid,deed){ if(vid&&vid!==G.villagerId&&vid!=='player'){D[deed]=(D[deed]||0)+1; (D["@"+vid]=D["@"+vid]||{})[deed]=(D["@"+vid][deed]||0)+1;} return cd.apply(this,arguments);};
 const roa=G.resolveOneAssignment; G.resolveOneAssignment=function(vid,a){T[(a&&a.task)||"?"]=(T[(a&&a.task)||"?"]||0)+1; (T["@"+vid]=T["@"+vid]||{})[(a&&a.task)||"?"]=(T["@"+vid][(a&&a.task)||"?"]||0)+1; return roa.apply(this,arguments);};
 const ctx={}; if(policy.setup) policy.setup(G,ctx);
 await quietLog(()=>runDays(G,policy,{days,ctx}));
 console.log(pol,'day',G.state.scholar.day); for(const k of Object.keys(D)) if(k[0]!=='@') console.log(' deed',k,D[k]); for(const k of Object.keys(D)) if(k[0]==='@') console.log(' ',k,JSON.stringify(D[k]),'tasks',JSON.stringify(T[k]||{})); console.log('tasks',JSON.stringify(Object.fromEntries(Object.entries(T).filter(([k])=>k[0]!=='@'))));
})().catch(e=>{console.error(e);process.exit(1)});
