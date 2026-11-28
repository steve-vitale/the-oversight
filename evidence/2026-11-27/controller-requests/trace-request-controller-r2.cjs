'use strict';
const fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]),out=process.argv[3],seed=Number(process.argv[4]),policy=process.argv[5];
const current=path.resolve(__dirname,'../../..'),B=require(path.join(current,'scripts/balance-panel')),gear=require(path.join(current,'scripts/gear-usage-audit'));
const H=require(path.join(root,'scripts/sim-harness')),D=require(path.join(root,'scripts/sweep-compare'));
const base=D.POLICY_REGISTRY[policy],trace=[];let G,observer;
const snap=g=>{const s=g.state.scholar;return{day:s.day,ticks:s.dayTicks,bearer:g.villagerId,kcal:s.kcal,hp:s.health,integration:s.integration,quest:s.activeQuest&&JSON.parse(JSON.stringify(s.activeQuest)),food:s.inventory.filter(i=>i.plantId).map(i=>({plant:i.plantId,units:i.units}))};};
D.POLICY_REGISTRY[policy]=Object.assign({},base,{setup(g,ctx){G=g;observer=B.install(g);const complete=g.completeVillageQuest;g.completeVillageQuest=function(...args){const before=snap(this),r=complete.apply(this,args);trace.push({handoffGiver:args[0],result:r,before,after:snap(this)});return r;};if(base.setup)return base.setup(g,ctx);},daily(g,ctx){const r=base.daily?.(g,ctx);observer.sample();return r;}});
(async()=>{const report=await H.quietLog(()=>D.runComparison({seeds:[seed],policies:[policy],days:150,origin:'Columbus, Ohio'}));const row=report.runs[0];observer.finish(row);const hash=gear.gameplayHash(G.state);fs.writeFileSync(out,JSON.stringify({root,seed,policy,flag:process.env.COMPETENT_VILLAGE_REQUESTS,sources:B.manifest(root),stateHash:hash,row,trace},null,2)+'\n');console.log(JSON.stringify({seed,hash,trace}));})().catch(e=>{console.error(e);process.exitCode=1;});
