// preload: FORCED asked hunts. Every third day from day 3, at dawn, one fit person at home is asked for a hunt;
// the bot can't move them that day, and they go back to their own day the next. Not how anyone plays.
const H=require(process.env.ROOT+'/scripts/sim-harness.js'),fs=require('fs');const R=H.runDays;
H.runDays=async function(G,pol,opts){const Z={due:0,away:0,nobody:0,refused:0,asks:[],old:[],trips:[],days:[],wounds:[],err:[]};let F=null,mine=false;
const ck=f=>{try{return f()}catch(e){if(Z.err.length<10)Z.err.push(String(e&&e.stack||e).slice(0,300))}};
const at=G.assignTask;G.assignTask=function(vid){if(F&&F.vid===vid&&!mine&&this.state.scholar.day===F.day)return {ok:false,refused:true,reason:'forced hunt'};return at.apply(this,arguments)};
const ask=(v,t)=>{mine=true;try{return at.call(G,v,t,{via:'in-person'})}finally{mine=false}};
const nd=G.noteFoodDay;G.noteFoodDay=function(vid,kcal){ck(()=>{if(F&&F.vid===vid&&F.day===this.state.scholar.day){const w=(this.state.village.foodWork||{})[vid];Z.days.push([F.day,vid,Math.round(kcal||0),w&&w.day===F.day?w.hunt||0:0,F.card,F.own,this.foodDayKind(vid),(this.state.village.health||{})[vid]])}});return nd.apply(this,arguments)};
const vh=G.villagerHuntResolve;if(vh)G.villagerHuntResolve=function(vid){const o=vh.apply(this,arguments);if(F&&F.vid===vid)ck(()=>Z.old.push([this.state.scholar.day,F.day,vid,Math.round(o.kcal||0),String(o.msg||"").slice(0,140)]));return o};
const th=G.foodTripHaul;G.foodTripHaul=function(vid,aw){const o=th.apply(this,arguments);if(F&&F.vid===vid&&aw)ck(()=>Z.trips.push([this.state.scholar.day,vid,aw.role||null,Math.round(o.kcal||0),Math.round((o.got||{}).left||0),(o.got||{}).what||null]));return o};
const hv=G.hurtVillager;G.hurtVillager=function(vid,n,why){if(F&&F.vid===vid&&F.day===this.state.scholar.day&&n>0)Z.wounds.push([F.day,vid,n,String(why||'').slice(0,60)]);return hv.apply(this,arguments)};
const force=()=>{const s=G.state.scholar,v=G.state.village,d=s.day;if(F&&F.day<d){if(((v.assignments||{})[F.vid]||{}).task==='hunt'&&G.playerAtHaven())ask(F.vid,'rest');F=null}
if(d<3||d%3||F||Z.last===d)return;Z.last=d;Z.due++;if(!G.playerAtHaven()){Z.away++;return}
const lead=new Set(Object.values(v.taskLeads||{}));const tier=p=>{const q=ck(()=>G.occHuntTier(p));return Number(q)||0};
const c=(v.roster||[]).map((id,i)=>({id,i,p:G.getPerson(id)})).filter(x=>x.id!==G.villagerId&&x.p&&!x.p.dead&&!(v.away||{})[x.id]&&(((v.health||{})[x.id]??100)>=70)&&!(v.assignments||{})[x.id]&&!lead.has(x.id)&&v.gardenKeeper!==x.id).map(x=>Object.assign(x,{t:tier(x.p)})).sort((a,b)=>b.t-a.t||a.i-b.i);
if(!c.length){Z.nobody++;return}
for(const x of c){const card=ck(()=>{const r=G.askFoodRead(x.id,'hunt');return r&&[r.kcal,r.from]}),own=ck(()=>{const r=G.ownDayRead(x.id);return r&&r.kcal});const r=ask(x.id,'hunt');if(r&&r.ok){F={vid:x.id,day:d,card,own};Z.asks.push([d,x.id,x.t,G.dayPart||0]);return}Z.refused++}Z.nobody++};
const ed=G.endDay;G.endDay=function(){const q=ed.apply(this,arguments);if(!this.over)ck(force);return q};
process.on('exit',()=>fs.writeFileSync(process.env.TRACE+'.force',JSON.stringify(Z)));return R.call(this,G,pol,opts)};
