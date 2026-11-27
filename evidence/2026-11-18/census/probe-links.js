const path=require('path'),fs=require('fs');const root=process.argv[2],pol=process.argv[3];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const P=SC.POLICY_REGISTRY[pol];const od=P.daily;let rows=[],calls=0,hooked=false;
P.daily=function(G,ctx){if(!hooked&&G.soundTitanCall){hooked=true;const o=G.soundTitanCall;G.soundTitanCall=function(){calls++;return o.apply(this,arguments);};}
 const d=G.state.scholar.day;if(d%10===0){const ls=(G.hierarchyState?G.hierarchyState():[]).filter(l=>l.status==='active');const ovs=G.state.otherVillages||[];
 rows.push({d,links:ls.map(l=>(l.kind||'link')+':'+(l.primary==='haven'?'P':l.subordinate==='haven'?'S':'peer')+':t'+(l.trust|0)).join(' '),villages:ovs.filter(o=>!o.extinct).length,allied:ovs.filter(o=>G.isAllied&&G.isAllied('haven',o.id)).length,opin:ovs.filter(o=>!o.extinct).map(o=>o.opinion|0).join(','),calls});}
 return od.apply(this,arguments);};
(async()=>{const seeds=process.argv.slice(4).map(Number);
 const rep=await SC.runComparison({label:'links',seeds,policies:[pol],days:150,extraMetrics:()=>({rows})});
 for(const r of rep.runs)console.log(JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,rows:r.extra.rows}));})();
