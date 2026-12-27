// preload (w5 2026-12-27): a PREPARED bearer who keeps a pit, two box traps and a gill net out. The tools are given; walking to the ground, setting them (through the bot's own place choice, or setNet on water) and everything after is the game's own.
// PL=1: every trap here known to its first level. PL=3: the safe way known. Records each catch, what it cost in health, and the time spent setting.
const H=require(process.env.ROOT+'/scripts/sim-harness.js'),fs=require('fs');const L=H.loadGame,PL=+(process.env.PL||1);
H.loadGame=async function(...a){const r=await L.apply(this,a);const G=r.Game||r;
const Z={pl:PL,dawns:0,set:{},ticks:{},catches:[],deaths:0,poisonDays:0,net:{dawns:0,hauls:0,fish:0,kcal:0},err:[]};
const ck=f=>{try{f()}catch(e){if(Z.err.length<10)Z.err.push(String(e&&e.stack||e).slice(0,300))}};const S=()=>G.state.scholar;
const LIVE=G.data.recipes.filter(q=>['box_trap','pit_trap','fish_weir','fish_basket','trotline'].includes(q.id)).map(q=>q.id);
const know=()=>{for(const id of LIVE)G.state.codex.recipes[id]=Object.assign({},G.state.codex.recipes[id],{level:PL})};
const out=id=>{let n=0;for(const row of G.map.tiles)for(const t of row)for(const q of t.traps||[])if(!q.owner&&q.recipeId===id)n++;return n};
const nets=()=>{let n=0;for(const row of G.map.tiles)for(const t of row)n+=(t.nets||[]).length;return n};
const give=()=>{know();const s=S();s.tools=s.tools||[];for(const [id,want] of [['pit_trap',1],['box_trap',2]]){const r0=G.data.recipes.find(q=>q.id===id);let have=out(id)+s.tools.filter(q=>q.recipeId===id).length;while(have++<want)s.tools.push({recipeId:id,uses:r0.uses,name:r0.name})}};
const f0=G.fieldStoreActions;G.fieldStoreActions=function(){ck(()=>{if(G.inCombat&&G.inCombat())return;give();const t=G.playerTile();
 if(G.isWildTile(G.map.px,G.map.py)&&/^(creek|wetland|pond)$/.test(t.type)&&!nets()){if(!G.hasItem('gill_net')){const d=G.data.items.find(q=>q.id==='gill_net');S().inventory.push({itemId:'gill_net',name:d.name,units:1,kg:d.kg})}if(G.hasItem('gill_net'))G.setNet()}});return f0.apply(this,arguments)};
let job=null;const t0=G.tickAction;G.tickAction=function(n){if(job)Z.ticks[job]=(Z.ticks[job]||0)+(n||1);return t0.apply(this,arguments)};
const st=G.setTrap;G.setTrap=function(id){const was=job;job=id;try{const o=st.apply(this,arguments);if(o)Z.set[id]=(Z.set[id]||0)+1;return o}finally{job=was}};
const sn=G.setNet;G.setNet=function(){const was=job;job='net';try{const o=sn.apply(this,arguments);if(o!=null)Z.set.net=(Z.set.net||0)+1;return o}finally{job=was}};
let cur=null;const close=()=>{if(cur){const c=cur;cur=null;Z.catches.push([S().day,c.r,c.a,Math.max(0,c.h-S().health),c.k,(S().poisons||[]).length>c.p?1:0])}};
const cl=G._trapCatchLine;G._trapCatchLine=function(r,d,name,kcal){ck(()=>{close();const an=G.data.animals.find(q=>q.name===name)||{};cur={r:r.id,a:an.id,h:S().health,p:(S().poisons||[]).length,k:kcal}});return cl.apply(this,arguments)};
const c0=G.checkTraps;G.checkTraps=function(){ck(know);const h=S().health;const o=c0.apply(this,arguments);ck(()=>{close();Z.dawns++;if(h>0&&S().health<=0)Z.deaths++;if((S().poisons||[]).length)Z.poisonDays++});return o};
let inNet=false;const lk=G.landKill;G.landKill=function(item,an){if(inNet){Z.net.fish++;Z.net.kcal+=(an&&an.calories)||0}return lk.apply(this,arguments)};
const n0=G.checkNets;G.checkNets=function(){const w=nets(),b=Z.net.fish;inNet=true;try{return n0.apply(this,arguments)}finally{inNet=false;if(w)Z.net.dawns++;if(Z.net.fish>b)Z.net.hauls++}};
process.on('exit',()=>fs.writeFileSync(process.env.TRACE+'.t66',JSON.stringify(Z)));return r};
