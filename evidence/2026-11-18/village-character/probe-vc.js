// Read-only probe: how often the 2026-11-18 village pieces fire in natural play.
const path=require('path');const root=process.argv[2];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
(async()=>{const seeds=process.argv.slice(3).map(Number);
 const rep=await SC.runComparison({label:'probe',seeds,policies:['reference'],days:150,extraMetrics:(G)=>{const m=G.mshipState();const ovs=G.state.otherVillages||[];const past=G.state.pastVillages||[];
  return {migrants:m.migrants|0,fromRoad:m.fromRoad|0,kin:m.kinArrived|0,merged:m.merged|0,folded:m.folded|0,roadLeft:(G.state.roads||{}).nomads,
   warlike:ovs.filter(o=>G.villageWarlike(o)).length+'/'+ovs.length,minds:ovs.map(o=>{const c=G.vaCharacter(o);return c.from[0]+':'+c.bold.toFixed(2)+'/'+c.giving.toFixed(2)}).join(' '),
   grudge:ovs.reduce((n,o)=>n+(o.grudgeRaids|0),0),extinct:ovs.filter(o=>o.extinct).length,mergedVillages:ovs.filter(o=>o.mergedInto).length,asked:ovs.filter(o=>o.mergeAsked).length,mergeM:m.merged|0,petLedger:JSON.stringify(G.ledger?Object.keys(G.ledger()).filter(k=>/petition/.test(k)):[]),kinTotal:((G.state.world||{}).kin||[]).length,past:past.length};}});
 for(const r of rep.runs)require('fs').appendFileSync(path.join(process.env.OUTDIR,'vc-'+r.seed+'.json'),JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,x:r.extra})+'\n');})();
