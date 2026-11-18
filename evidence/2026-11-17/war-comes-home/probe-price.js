// Read-only probe: candidate build facts at the moment the Table closes a door.
const path=require('path');const root=process.argv[2];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const ref=SC.POLICY_REGISTRY.reference; const base=ref.setup;
let snap=null;
ref.setup=(G,ctx)=>{snap=null;const tc=G.tableClose.bind(G);
  G.tableClose=function(...a){try{const s=G.state.scholar||{};const T=G.tableState();const kl=(G.state.waveKillLog||[]);
    const kills={};for(const e of kl){const w=e.w|0;kills[w]=(kills[w]||0)+1;}
    const bearerKills=kl.filter(e=>e.by===G.villagerId).length;
    const lv=(s.abilities||[]).map(a=>a.level|0);
    const ks=(G.wornKeepsakes?G.wornKeepsakes():[]).map(it=>G.keepsakeLevel(it)|0);
    snap={day:s.day,path:T.path,open:(T.opening||{}).open,have:((T.meters||{})[(G.tableBar(T)||{}).main]),bar:(G.tableBar(T)||{}).bar,
      discovered:(s.synergies||[]).length,active:(s.activeSynergies||[]).length,abilityLevels:lv.reduce((a,b)=>a+b,0),maxLevel:Math.max(0,...lv),evolved:(s.evolutions||s.evolved||[]).length||0,
      kills4:kills[4]||0,kills5:kills[5]||0,kills3:kills[3]||0,bearerKills,gods:((s.godhood||{}).active||[]).length,keepsakes:ks.join('/'),
      people:(G.state.village.roster||[]).length,vets:(G.tableRunFacts?G.tableRunFacts(T.path).veterans:null),facts:G.tableRunFacts?G.tableRunFacts(T.path):null};}catch(e){snap={err:e.message}}
    return tc(...a);};
  return base?base(G,ctx):undefined;};
(async()=>{const seeds=process.argv.slice(3).map(Number);
 const rep=await SC.runComparison({label:'probe',seeds,policies:['reference'],days:150,extraMetrics:()=>({snap})});
 for(const r of rep.runs)require('fs').appendFileSync(path.join(process.env.OUTDIR,'price-'+r.seed+'.json'),JSON.stringify({seed:r.seed,won:r.won,snap:r.extra.snap}));})();
