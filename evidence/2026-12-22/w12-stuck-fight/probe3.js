// probe.js: run until a fight passes N presses in a day, dump it, exit. Env ROOT SEED DAYS N
const path=require('path'),fs=require('fs');const ROOT=process.env.ROOT;const SEED=+process.env.SEED;const N=+(process.env.N||300);
const { loadGame, setupGame, quietLog, runDays } = require(path.join(ROOT, 'scripts/sim-harness.js'));
(async()=>{ const pm=require(path.join(ROOT,'scripts/policies/playloop.js')); const {Game:G}=await loadGame({seed:SEED}); await quietLog(()=>setupGame(G,'Columbus, Ohio'));
 const per={}; const fc=G.fightChoose;
 G.fightChoose=function(id){ const d=G.state.scholar.day; per[d]=(per[d]||0)+1;
   if(per[d]===N){ try { const tf=G.tbfight; const out={day:d,id,choices:((G.fightChoices()||{}).choices||[]).map(c=>({id:c.id,label:c.label,ok:c.ok,why:c.why})),
     tb:Object.fromEntries(Object.entries(tf||{}).filter(([k,v])=>typeof v!=='function'&&k!=='fighters').map(([k,v])=>[k,typeof v==='object'?(()=>{try{return JSON.stringify(v).slice(0,400)}catch(e){return '[circ]'}})():v])),
     fighters:(tf.fighters||[]).map(x=>{const o={};for(const [k,v] of Object.entries(x)){ if(typeof v==='function')continue; try{o[k]=typeof v==='object'&&v?JSON.stringify(v).slice(0,200):v;}catch(e){o[k]='[circ]';} } return o;})};
     fs.writeFileSync(process.env.OUT||'D:/owtmp/w12/stuck/dump.json',JSON.stringify(out,null,1)); console.log('dumped day',d); } catch(e) { fs.writeFileSync('D:/owtmp/w12/stuck/err.txt', e.stack); } process.exit(0);} 
   return fc.apply(this,arguments);};
 await quietLog(()=>runDays(G,pm.playloop,{days:+process.env.DAYS||90}));
 fs.writeFileSync(process.env.OUT2,JSON.stringify({day:G.state.scholar.day,over:G.over,per,top:Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,5)})); process.exit(0);})().catch(e=>{console.error(e);process.exit(1)});
