// Read-only probe: how many times each declared system function on Game is
// called in a reference-bot run, plus content IDs seen (abilities used,
// monsters met, contests, events, regions). Counters only; never changes play.
const path=require('path'),fs=require('fs');const root=process.argv[2];
const SC=require(path.join(root,'scripts/sweep-compare.js'));
const POL=process.env.POL||'reference';const ref=SC.POLICY_REGISTRY[POL]; const base=ref.setup;
// provides per module
const mods={};
for(const f of fs.readdirSync(path.join(root,'src/js')).concat(fs.readdirSync(path.join(root,'src/js/engine')).map(x=>'engine/'+x))){
  if(!f.endsWith('.js'))continue;const t=fs.readFileSync(path.join(root,'src/js',f),'utf8');
  const m=/\/\/ @ontology([\s\S]*?)\n(?!\/\/)/.exec(t);if(!m)continue;
  const p=/provides:([\s\S]*?)(\/\/ [a-z_]+:|$)/.exec(m[1]);if(!p)continue;
  const names=[...p[1].matchAll(/\/\/\s+-\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(x=>x[1]);
  mods[f]=names;}
let counts={};
ref.setup=(G,ctx)=>{counts={};
  for(const [f,names] of Object.entries(mods))for(const n of names){
    const fn=G[n];if(typeof fn!=='function'||fn.__censused)continue;
    const k=f+':'+n;counts[k]=0;
    const w=function(){counts[k]++;return fn.apply(this,arguments);};w.__censused=true;
    try{G[n]=w;}catch(e){delete counts[k];}}
  return base?base(G,ctx):undefined;};
(async()=>{const seeds=process.argv.slice(3).map(Number);
 const rep=await SC.runComparison({label:'census',seeds,policies:[POL],days:150,extraMetrics:(G)=>{
   const s=G.state||{};const out={calls:Object.assign({},counts)};
   try{out.abilities=Object.keys((s.scholar||{}).abilityUses||s.abilityUses||{});}catch(e){}
   return out;}});
 for(const r of rep.runs)fs.writeFileSync(path.join(process.env.OUTDIR,'census-'+POL+'-'+r.seed+'.json'),JSON.stringify({seed:r.seed,won:r.won,days:r.gameDays,extra:r.extra}));})();
