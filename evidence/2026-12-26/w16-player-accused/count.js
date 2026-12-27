'use strict';
// node pacc.js <root> <seed> <policy> <days>: how often the player stands accused, where they hear it, and how it goes. Read only.
const path=require('path');const [root,seedS,pol,daysS]=process.argv.slice(2);process.chdir(root);
const {loadGame,setupGame,runDays,quietLog}=require(path.join(root,'scripts/sim-harness'));const policy=require(path.join(root,'scripts/policies',pol))[pol];
(async()=>{const {Game:G}=await loadGame({seed:+seedS,mode:'hauls',landing:'varied',fullTelemetry:false});
const ev=[];const day=()=>G.state.scholar.day;const wrap=(n,f)=>{const o=G[n];if(typeof o!=='function')throw Error('no '+n);G[n]=function(){return f.call(this,o,arguments);};};
wrap('openPlayerCase',function(o,a){const c=o.apply(this,a);if(c)ev.push({k:'open',day:day(),id:c.id,charge:c.charge,false:c.fabricated,here:!!c.knownToPlayer});return c;});
wrap('casePlayerHears',function(o,a){const c=a[0],b=!!(c.told||{})[this.villagerId];const r=o.apply(this,a);if(!b&&(c.told||{})[this.villagerId])ev.push({k:'told',day:day(),id:c.id,after:day()-c.day});return r;});
wrap('mootWithoutYou',function(o,a){const r=o.apply(this,a);ev.push({k:'absent',day:day(),id:a[0].id,went:a[0].wentOut.length,res:a[0].resolution||a[0].status});return r;});
wrap('playerJudged',function(o,a){const r=o.apply(this,a);if(r)ev.push({k:'heard',day:day(),how:r,path:a[0].path,after:day()-a[0].day});return r;});
wrap('exilePlayer',function(o,a){ev.push({k:'exile',day:day(),how:a[0]});return o.apply(this,a);});
await quietLog(async()=>{await setupGame(G);await runDays(G,{...policy},{days:+daysS});});
const end=(G.betrayalState().cases||[]).filter(c=>c.accused.includes(G.villagerId)).map(c=>[c.id,c.status,c.resolution||null,!!(c.told||{})[G.villagerId]]);
console.log(JSON.stringify({seed:+seedS,pol,day:day(),ev,end}));process.exit(0);})().catch(e=>{console.error(e.stack);process.exit(1);});
