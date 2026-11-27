const path=require('path'),fs=require('fs');const root=process.argv[2],pol=process.argv[3];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const P=SC.POLICY_REGISTRY[pol];const od=P.daily;let C0=null,snap=[];
P.daily=function(G,ctx){C0=ctx;const d=G.state.scholar.day;if(d%10===0){const tst=G.state.titans||{};const ids=Object.keys(tst.omens||{});
 snap.push({d,t:ids.map(id=>{let p=null;try{p=G.titanCallReadiness(id);}catch(e){}const ms=G.titanMusterState(id);return id+':st'+tst.omens[id].stage+':have'+((ms&&ms.allies||[]).length)+':proj'+(p&&p.alliesProj)+':need'+(p&&p.need)+':ready'+G.titanMusterReady(id)+':links['+((p&&p.links)||[]).map(l=>'t'+l.trust+'o'+l.opinion+'q'+l.quota+'f'+l.freeAdults+(l.wouldRefuse?'R':'')).join(' ')+']';}).join(' | '),pantry:Math.round((G.state.village.pantry||[]).reduce((t,i)=>t+(i.kcalEach||0)*(i.units||1),0))});}
 return od.apply(this,arguments);};
(async()=>{const seeds=process.argv.slice(4).map(Number);
 const rep=await SC.runComparison({label:'coal',seeds,policies:[pol],days:150,extraMetrics:()=>({snap,c:C0&&{gifts:C0.refCoalitionGifts,held:C0.refTitanCallsHeld,calls:C0.refTitanCalls,marches:C0.refTitanMarches,res:C0.refTitanMarchResult,commits:C0.refTitanCommits,errs:(C0.capErrors||[]).filter(e=>/titan|coal/.test(e)).slice(0,4)}})});
 for(const r of rep.runs)console.log(JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,c:r.extra.c,snap:r.extra.snap}));})();
