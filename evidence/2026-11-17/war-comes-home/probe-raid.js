// Read-only probe: each Haven raid — raiders, defenders, raiders standing after, deaths.
const path=require('path');const root=process.argv[2];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const ref=SC.POLICY_REGISTRY.reference; const base=ref.setup;
let log=[];
ref.setup=(G,ctx)=>{log=[];const rt=G.havenRaidTick.bind(G);
  G.havenRaidTick=function(...a){const v=G.state.village||{};const hx=v.px!=null?v.px:4,hy=v.py!=null?v.py:4;
    const at=()=>(G.worldMonsters?G.worldMonsters():[]).filter(m=>m.tx===hx&&m.ty===hy&&(m.hp||0)>0&&m.raidBorn);
    const before=at().length, r0=(v.roster||[]).length, rs0=JSON.stringify((v.raidStats||{}).raids||0);
    const res=rt(...a);
    const rs=v.raidStats||{};if(JSON.stringify(rs.raids||0)!==rs0){log.push({day:(G.state.scholar||{}).day,standingBefore:before,standingAfter:at().length,roster:r0,lost:r0-(v.roster||[]).length,breaches:v.lastRaidBreaches|0});}
    return res;};
  return base?base(G,ctx):undefined;};
(async()=>{const seeds=process.argv.slice(3).map(Number);
 const rep=await SC.runComparison({label:'probe',seeds,policies:['reference'],days:150,extraMetrics:()=>({raids:log.slice()})});
 for(const r of rep.runs){require('fs').appendFileSync(path.join(process.env.OUTDIR,'raid-'+r.seed+'.json'),JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,raids:r.extra.raids}));}})();
