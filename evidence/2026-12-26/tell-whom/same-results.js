// preload, reads only: a running hash of the whole saved state at each day's end, every fight round's board, and the draws of chance
const path=require('path'),fs=require('fs'),cr=require('crypto'),H=require(path.join(process.cwd(),'scripts/sim-harness.js')),o=H.loadGame;
H.loadGame=async function(){const r=await o.apply(this,arguments),G=r.Game,h=cr.createHash('sha256'),days=[];const st=()=>JSON.stringify(G.state,(k,v)=>k==='lastTs'||k==='dayMinutes'||k==='totalMin'?undefined:v);let fights=0,turns=0,goes=0;
 const E=G.endDay;G.endDay=function(){h.update(st());days.push(h.copy().digest('hex').slice(0,12));return E.apply(this,arguments);};
 const S=G.startCombat;G.startCombat=function(){fights++;return S.apply(this,arguments);};
 const M=G.tbMonsterTurn;G.tbMonsterTurn=function(){const q=M.apply(this,arguments);turns++;const f=G.tbfight;if(f)h.update(JSON.stringify(f.fighters.map(x=>[x.key,x.mx,x.my,x.hp,x.alive,x.fled])));return q;};
 const C=G.fightChoices;if(C)G.fightChoices=function(){const v=C.apply(this,arguments),s=v&&v.scene;if(s&&(s.foes||[]).some(x=>x.tell&&x.tell.goes))goes++;return v;};
 process.on('exit',()=>{h.update(st());h.update(String(Math.random()));fs.writeFileSync(process.env.HOUT,JSON.stringify({final:h.digest('hex'),days,fights,turns,goes,day:G.state.scholar.day,won:!!G.won}));});return r;};
