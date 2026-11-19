const path=require('path'),fs=require('fs');const root=process.argv[2],pol=process.argv[3];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const P=SC.POLICY_REGISTRY[pol];const od=P.daily;let rows=[],deaths=[];const seen={};
P.daily=function(G,ctx){const d=G.state.scholar.day;const ovs=G.state.otherVillages||[];
 for(const o of ovs){if(o.extinct&&!seen[o.id]){seen[o.id]=1;deaths.push({d,name:o.name,lostToHaven:o.lostToHaven|0,merged:o.mergedInto||null,famine:!!o.famine,cause:o.extinctCause||o.fate||null,keys:Object.keys(o).filter(k=>/extinct|empt|die|dead|raid|war|lost|taken/i.test(k)).join(',')});}}
 if(d%10===0)rows.push({d,alive:ovs.filter(o=>!o.extinct).length,pop:ovs.filter(o=>!o.extinct).map(o=>o.population|0).join(','),haven:(G.state.village.roster||[]).length,m:(G.mshipState?G.mshipState().migrants:0)});
 return od.apply(this,arguments);};
(async()=>{const seeds=process.argv.slice(4).map(Number);
 const rep=await SC.runComparison({label:'world',seeds,policies:[pol],days:150,extraMetrics:()=>({rows,deaths})});
 for(const r of rep.runs)console.log(JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,rows:r.extra.rows,deaths:r.extra.deaths}));})();
