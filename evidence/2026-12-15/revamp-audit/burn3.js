const R=require('path').join(__dirname,'../../../scripts');
const { loadGame, setupGame, quietLog, runDays } = require(R+'/sim-harness.js');
(async()=>{const seed=+process.argv[2]||7, pol=process.argv[3]||'competent';
const {Game:G}=await loadGame({seed});await quietLog(()=>setupGame(G,'Columbus, Ohio'));
const P=require(R+'/policies/'+pol+'.js');const policy=P[pol]||P;
const a={ate:0,drawn:0,gave:0,vdays:0,throttleDays:0,days:0,freshDays:[]};
const orig=G.villagerMealDay;G.villagerMealDay=function(){const r=orig.apply(this,arguments);a.ate+=r.ate||0;a.gave+=r.gave||0;a.drawn+=r.drawn||0;a.vdays++;return r;};
for(let d=0;d<60&&!G.over;d++){await quietLog(()=>runDays(G,policy,{days:1,ctx:{}}));a.days++;if(G.prodThrottleEngaged())a.throttleDays++;if(d%10==9)a.freshDays.push(Math.round(G.pantryFreshDays()));}
console.log(JSON.stringify({seed,pol,days:a.days,villagerDays:a.vdays,atePerVillagerDay:Math.round(a.ate/a.vdays),fromPantryShare:+(a.drawn/a.ate).toFixed(3),gaveShare:+(a.gave/a.ate).toFixed(3),throttleDayShare:+(a.throttleDays/a.days).toFixed(2),freshDays:a.freshDays}));
})();
