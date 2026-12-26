// Preload, read-only: every refused fight result, every hearth keepsake cut or rise, and who stands over 100 health with one.
// Draws nothing and changes nothing. One line per run in $ESC.hearth, written at exit.
const path=require('path'),fs=require('fs'),H=require(path.join(process.cwd(),'scripts/sim-harness.js')),o=H.loadGame;
H.loadGame=async function(){const r=await o.apply(this,arguments),G=r.Game,E=(globalThis.Scattering||{}).equipment;
 const R={refused:[],cuts:[],over:{},holders:{},wounds:0,wearDays:0,errors:0};let ctx=null,last=null;
 const me=()=>G.villagerId,hp=v=>v===me()?G.state.scholar.health:(((G.state.village||{}).health||{})[v]??100);
 const wear=v=>{try{return !!G.keepsakePassive('hearth',v===me()?null:v);}catch(e){R.errors++;return false;}};
 const w0=console.warn;console.warn=function(m){if(ctx&&/stale or mismatched damage settlement/.test(String(m)))ctx.no=true;return w0.apply(this,arguments);};
 const hv=G.hurtVillager;G.hurtVillager=function(v,d,cause,set,dc){const id=v==='player'?me():v,was=ctx;let f=null;
  if(set){R.wounds++;f=E.damageSettlementHealth(G.state,set,id,d);}
  const c=ctx={no:false},b=hp(id);let x;try{x=hv.apply(this,arguments);}finally{ctx=was;}
  if(set&&c.no)R.refused.push({day:G.state.scholar.day,who:id,dmg:d,cause,vs:(dc||{}).monsterId||null,now:b,start:f?f.start:null,end:f?f.end:null,hearth:wear(id),
    cutHere:!!(last&&last.who===id&&last.day===G.state.scholar.day&&f&&last.from===f.start&&last.to===b),why:f?(f.start!==b?'health moved between fight and result':'other'):'used, another run, or another amount'});
  return x;};
 const kd=G.keepsakeDeed;G.keepsakeDeed=function(who,tag){const id=!who||who==='player'?me():who,b=hp(id),x=kd.apply(this,arguments),a=hp(id);
  if((tag==='fight_survived'||tag==='fight_won')&&id!==me()){if(a<b){last={who:id,day:G.state.scholar.day,from:b,to:a};R.cuts.push({day:last.day,who:id,from:b,to:a});}
   else if(b>100&&wear(id))R.over[id]=(R.over[id]||0)+1;}return x;};
 let seen=null;const day=()=>{const d=G.state.scholar.day;if(d===seen)return;seen=d;try{R.days=(R.days||0)+1;for(const id of G.state.village.roster){const p=G.getPerson(id);if(!p||p.dead||id===me()||!wear(id))continue;R.wearDays++;if(hp(id)>100)R.holders[id]=(R.holders[id]||0)+1;}}catch(e){R.errors++;}};
 for(const n of ['endDay','gardenTick','tickAction','sleep'])if(G[n]){const W=G[n];G[n]=function(){const x=W.apply(this,arguments);day();return x;};}
 process.on('exit',()=>fs.appendFileSync(process.env.ESC+'.hearth',JSON.stringify(Object.assign({seed:+process.env.SEEDNOW,bot:process.env.POLICY},R))+'\n'));return r;};
