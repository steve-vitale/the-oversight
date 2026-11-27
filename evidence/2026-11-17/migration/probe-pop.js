// Read-only probe: who joins Haven and who dies, per run (reference bot).
const path=require('path');const root=process.argv[2];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const ref=SC.POLICY_REGISTRY.reference; const base=ref.setup;
let probe;
ref.setup=(G,ctx)=>{probe={first:null,seen:{},firstDay:{},deadDay:{},roster:[]};
  const ed=G.endDay.bind(G);
  G.endDay=function(...a){const r=ed(...a);try{const v=G.state.village||{};const day=(G.state.scholar||{}).day||0;const ids=(v.roster||[]).map(x=>typeof x==='string'?x:x&&x.id).filter(Boolean);
    if(!probe.first)probe.first=ids.slice();
    for(const id of ids){if(!probe.seen[id]){probe.seen[id]=1;probe.firstDay[id]=day;}}
    for(const id of Object.keys(probe.seen)){if(probe.deadDay[id]==null){let d=false;try{d=G.deadMarked&&G.deadMarked(id)}catch(e){} if(d||ids.indexOf(id)<0&&G.deadMarked&&G.deadMarked(id))probe.deadDay[id]=day;}}
    probe.last=ids.length;}catch(e){console.error('probe',e.message)}return r;};
  return base?base(G,ctx):undefined;};
(async()=>{const seeds=process.argv.slice(3).map(Number);
 const rep=await SC.runComparison({label:'probe',seeds,policies:['reference'],days:150,extraMetrics:(G)=>{const p=probe;const ever=Object.keys(p.seen);const joined=ever.filter(id=>p.first.indexOf(id)<0);
   const pre={};joined.forEach(id=>{const k=id.replace(/[_-]?[0-9a-z]{4,}$/i,'').slice(0,14)||id;pre[k]=(pre[k]||0)+1});
   return {start:p.first.length,ever:ever.length,joined:joined.length,dead:Object.keys(p.deadDay).length,end:p.last,joinPrefix:pre,housing:G.mshipState().housing,migrants:G.mshipState().migrants,lostTo:G.mshipState().lostTo,grudge:(G.state.otherVillages||[]).map(o=>o.grudgeRaids|0).join("/"),ops:(G.state.otherVillages||[]).map(o=>o.opinion|0).join("/"),exiles:((G.state.village.exiles||[]).map(e=>e.how+"@"+e.day)).join(" "),others:(G.state.otherVillages||[]).map(o=>o.population).join("/"),cap:G.housingCap(),tier:G.havenTier&&G.havenTier()};}});
 for(const r of rep.runs)console.log(r.seed,r.won,r.gameDays,JSON.stringify(r.extra));})();
