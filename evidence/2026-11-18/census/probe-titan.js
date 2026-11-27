const path=require('path'),fs=require('fs');const root=process.argv[2],pol=process.argv[3];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const P=SC.POLICY_REGISTRY[pol];const od=P.daily;let rows=[];
P.daily=function(G,ctx){try{const d=G.state.scholar.day;const st=G.state.titans||{};const om=st.omens||{};const ms=st.musters||{};
 const ids=Object.keys(om);for(const id of ids){const m=ms[id];const def=(G.titanDef&&G.titanDef(id))||{};const ready=G.titanMusterReady?G.titanMusterReady(id):null;
  const allies=m?((m.allies||m.committed||[]).length):0;const haven=m&&G.titanHavenBlades?G.titanHavenBlades(m).length:0;
  const key=id+':'+(om[id].stage)+':'+ready+':'+allies+':'+haven;if(!rows.length||rows[rows.length-1].k!==key)rows.push({d,k:key,id,stage:om[id].stage,ready,allies,haven,need:def.minAllies,mkeys:m?Object.keys(m).join(','):null});}}catch(e){rows.push({err:String(e).slice(0,80)});}
 return od.apply(this,arguments);};
(async()=>{const seeds=process.argv.slice(4).map(Number);
 const rep=await SC.runComparison({label:'titan',seeds,policies:[pol],days:200,extraMetrics:(G)=>({rows:rows.slice(0,40),ref:{c:0}})});
 for(const r of rep.runs)fs.writeFileSync(path.join(process.env.OUTDIR,'titan-'+pol+'-'+r.seed+'.json'),JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,rows:r.extra.rows},null,0));})();
