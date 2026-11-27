// Read-only: how far toward the Network a policy gets.
const path=require('path'),fs=require('fs');const root=process.argv[2],pol=process.argv[3];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const P=SC.POLICY_REGISTRY[pol];const od=P.daily;let maxTier=0,tableDay=null,firstSlain={};
P.daily=function(G,ctx){try{const t=G.overtimeTier?G.overtimeTier():0;if(t>maxTier)maxTier=t;const sl=(G.state.titans||{}).slain||{};for(const k of Object.keys(sl))if(sl[k]&&firstSlain[k]==null)firstSlain[k]=G.state.scholar.day;if(tableDay==null&&G.tableAnnounced&&G.tableAnnounced())tableDay=G.state.scholar.day;}catch(e){}return od.apply(this,arguments);};
(async()=>{const seeds=process.argv.slice(4).map(Number);
 const rep=await SC.runComparison({label:'end',seeds,policies:[pol],days:200,extraMetrics:(G)=>{let net=null;try{net=G.networkStatus?G.networkStatus():null;}catch(e){}const T=G.tableState?G.tableState():{};return {maxTier,tableDay,slain:firstSlain,cast:(G.titanCast&&G.titanCast())||null,net:net&&JSON.stringify(net).slice(0,160),path:T.path||T.pathId||null,ending:G.state.endingKey||null,hp:Math.round((G.state.scholar||{}).health||0)};}});
 for(const r of rep.runs)fs.appendFileSync(path.join(process.env.OUTDIR,'end-'+pol+'.jsonl'),JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,end:r.end||r.ending,x:r.extra})+'\n');})();
