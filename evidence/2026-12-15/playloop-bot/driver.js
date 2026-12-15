const path=require('path');const R=path.join(__dirname,'..','..','..','scripts')+'/';
const fs=require('fs');
const { runComparison, printTable } = require(R+'sweep-compare.js');
const { playloop, playloopSummary } = require(R+'policies/playloop.js');
(async()=>{
 const rep=await runComparison({label:'playloop C1',seeds:[7,42,99,1234,555,777,2026,31337],policies:['playloop','capable'],days:Number(process.env.DAYS||60),
  extraMetrics:(Game,result)=>{
   const s=Game.state.scholar||{},v=Game.state.village||{};
   const pk=(v.pantry||[]).reduce((t,i)=>t+(i.kcalEach||0)*(i.units||1),0);
   const base={pantryKcalEnd:Math.round(pk),bearerKcalEnd:Math.round(s.kcal||0),bearerHealthEnd:Math.round(s.health||0),roster:(v.roster||[]).length,bearers:(Game.lineage?Game.lineage().length:0)};
   if(result&&result.policyId==='playloop'){const c=playloopSummary(playloop.lastCtx);for(const[k,x] of Object.entries(c))base[k]=x;}
   return base;}});
 printTable(rep);
 fs.writeFileSync(process.env.OUT,JSON.stringify(rep,null,1));console.log('wrote',process.env.OUT);
})().catch(e=>{console.error(e);process.exit(1)});
