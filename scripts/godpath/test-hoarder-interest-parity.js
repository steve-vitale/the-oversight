'use strict';
// Prepared holders and pantry, real hook / endDay / save / mantle callers.
const K=require('./lib'),T=K.reporter('hoarder-interest-parity');
(async()=>{
 const saves=new Map();global.localStorage={getItem:k=>saves.get(String(k))??null,setItem:(k,x)=>saves.set(String(k),String(x)),removeItem:k=>saves.delete(String(k)),key:i=>[...saves.keys()][i]??null,get length(){return saves.size;}};
 // Re-seeded 2026-12-16 (adults only: kin age gates re-roll roster generation): seed 7 no longer stages this test's people; the assertions are unchanged.
 // Re-seeded 2026-12-23 (a cast without repeats gives people other stories): on seed 8 the prepared pantry now falls to 500 by dawn, under the 1000 kcal threshold; the assertions are unchanged.
 const G=await K.load({seed:Number(process.env.TEST_SEED||9)}),BA=globalThis.Scattering.buildarounds;let s,v,me,npc,other;
 function fresh(kcal=10000){G.tbfight=null;G.over=false;K.newRun(G);s=G.state.scholar;v=G.state.village;me=G.villagerId;[npc,other]=v.roster.filter(id=>id!==me);s.day=85;s.health=100;s.kcal=3000;G.state.systemArrived=true;v.npcAbilities={};s.abilities=[];v.pantry=[];G.stockPantry(kcal,'Prepared stores');}
 const held=ids=>{K.openSlots(G,6);for(const id of ids)K.giveAbility(G,id);};
 // The rate grows with the miser build (godpaths.json rules.assembly, 2026-12-15): 5% x assemblyMult, capped at 10%.
 const rate=who=>Math.min(0.1,0.05*BA.assemblyMult(G,'miser',who||null)),pay=(stock,who)=>Math.round(stock*rate(who));
 fresh();const untouched=JSON.stringify(v);BA.onDayTick(G);
 T.ok('no holder creates no interest state or food',JSON.stringify(v)===untouched&&G.pantryKcal()===10000);
 fresh();held(['hoarders_interest']);BA.onDayTick(G);
 T.ok('unassembled player retains the existing2.5percent real payout',G.pantryKcal()===10250&&v.hoarderInterest?.paid[me]?.rate===0.025);
 fresh();held(['hoarders_interest','hoarder']);BA.onDayTick(G);
 T.ok('assembled player earns the assembled rate, more than alone',rate()>0.025&&G.pantryKcal()===10000+pay(10000)&&v.hoarderInterest?.paid[me]?.kcal===pay(10000));
 const first=G.pantryKcal();BA.onDayTick(G);
 T.ok('repeated same-day calls cannot compound another payout',G.pantryKcal()===first&&Object.keys(v.hoarderInterest?.paid||{}).length===1);
 s.day++;BA.onDayTick(G);
 T.ok('a later dawn compounds from its new opening stock',G.pantryKcal()===first+pay(first)&&v.hoarderInterest?.opening===first);
 fresh();v.npcAbilities[npc]=['hoarders_interest'];held(['hoarder','haggle']);BA.onDayTick(G);
 T.ok('NPC alone earns2.5percent using their own build, not the players',G.pantryKcal()===10250&&v.hoarderInterest?.paid[npc]?.rate===0.025);
 fresh();v.npcAbilities[npc]=['hoarders_interest','hoarder'];BA.onDayTick(G);
 T.ok('assembled NPC earns the same assembled rate without a player holder',G.pantryKcal()===10000+pay(10000,npc)&&v.hoarderInterest?.paid[npc]?.rate===rate(npc)&&rate(npc)>0.025);
 T.ok('interest is real food without invented harvest provenance',v.pantry.filter(i=>i.name==="Hoarder's interest").reduce((n,i)=>n+i.kcalEach*i.units,0)===pay(10000,npc)&&v.pantry.filter(i=>i.name==="Hoarder's interest").every(i=>!i.harvestShares));
 T.ok('saved payout receipt names its canonical NPC and paid amount',Object.keys(v.hoarderInterest?.paid||{}).join()===npc&&v.hoarderInterest.paid[npc].kcal===pay(10000,npc)&&v.hoarderInterest.day===85);
 fresh();held(['hoarders_interest','hoarder']);v.npcAbilities[npc]=['hoarders_interest'];v.npcAbilities[other]=['hoarders_interest','haggle'];BA.onDayTick(G);
 T.ok('three holders use the same opening stock, not roster-order compounding',G.pantryKcal()===10000+pay(10000)+pay(10000,npc)+pay(10000,other)&&Object.keys(v.hoarderInterest?.paid||{}).length===3);
 const total=G.pantryKcal();v.roster.reverse();BA.onDayTick(G);
 T.ok('roster reordering cannot earn again',G.pantryKcal()===total);
 const saved=G.save();const key=G.state.runKey;const loaded=G.load(key);s=G.state.scholar;v=G.state.village;BA.onDayTick(G);
 T.ok('actual save/load preserves the same-day payout guard',saved&&loaded&&G.pantryKcal()===total&&Object.keys(v.hoarderInterest?.paid||{}).length===3,JSON.stringify({saved,loaded:!!loaded,total,pantry:G.pantryKcal(),ledger:v.hoarderInterest}));
 // Modern succession can choose any eligible resident, not just the first
 // two roster entries. Prepare every candidate as an actual paid holder.
 fresh();held(['hoarders_interest','hoarder']);
 for(const id of v.roster)if(id!==me)v.npcAbilities[id]=['hoarders_interest'];
 BA.onDayTick(G);
 G.playerDeath('prepared interest succession');const successor=G.villagerId,afterDeath=G.pantryKcal();BA.onDayTick(G);
 T.ok('mantle change cannot pay the same canonical NPC again',successor!==me&&G.pantryKcal()===afterDeath&&v.hoarderInterest?.paid[successor]!=null,JSON.stringify({me,npc,other,successor,afterDeath,afterTick:G.pantryKcal(),day:s.day,ledger:v.hoarderInterest}));
 fresh();v.npcAbilities[npc]=['hoarders_interest','hoarder'];G.vpOf(npc).dead=true;BA.onDayTick(G);
 T.ok('a dead roster holder generates no interest',G.pantryKcal()===10000&&!v.hoarderInterest);
 fresh();v.npcAbilities[npc]=['hoarders_interest','hoarder'];v.roster=v.roster.filter(id=>id!==npc);BA.onDayTick(G);
 T.ok('a departed holders stale ability record generates no interest',G.pantryKcal()===10000&&!v.hoarderInterest);
 fresh();v.npcAbilities[me]=['hoarders_interest','hoarder'];BA.onDayTick(G);
 T.ok('the current bearer cannot also earn from a stale NPC build',G.pantryKcal()===10000&&!v.hoarderInterest);
 fresh(999);v.npcAbilities[npc]=['hoarders_interest','hoarder'];BA.onDayTick(G);
 T.ok('the existing1000kcal threshold also applies to NPCs',G.pantryKcal()===999&&Object.keys(v.hoarderInterest?.paid||{}).length===0);
 fresh(1000);v.npcAbilities[npc]=['hoarders_interest','hoarder'];BA.onDayTick(G);
 { // the rate grows with the miser build (godpaths.json rules.assembly, 2026-12-15): two miser abilities earn assemblyMult x 5%.
 const want=Math.round(1000*Math.min(0.1,0.05*BA.assemblyMult(G,'miser',npc)));
 T.ok('the threshold is inclusive and produces the build\'s real interest',want>0&&G.pantryKcal()===1000+want,String(G.pantryKcal())+' want +'+want); }
 fresh();const cap=G.pantryCapKcal();v.pantry=[];G.stockPantry(cap-10,'Near full');v.npcAbilities[npc]=['hoarders_interest','hoarder'];BA.onDayTick(G);
 T.ok('actual food clips at the same shared pantry capacity',G.pantryKcal()===cap&&v.hoarderInterest?.paid[npc]?.kcal===10);
 G._removePantryKcal(1000);const afterTake=G.pantryKcal();BA.onDayTick(G);
 T.ok('making room later the same day cannot draw a second payment',G.pantryKcal()===afterTake);
 // TRIGGER BUS (2026-11-14, design change on purpose): endDay raises onDayTick on the bus and the
 // build-around's subscribed handler runs BA.dayTick; BA.onDayTick is now only the public emitter.
 // The observation moves to the function the real dawn reaches; the assertions are unchanged.
 fresh();v.npcAbilities[npc]=['hoarders_interest','hoarder'];const original=BA.dayTick;let calls=0,opening,closing;
 BA.dayTick=function(g){calls++;opening=g.pantryKcal();const r=original.call(this,g);closing=g.pantryKcal();return r;};
 // VILLAGE PRESSURE (2026-11-15, design change on purpose): day 85 is winter on this seed, so the lean-season
// food cut and upkeep empty the 10000 kcal before dawn. The parity question is the payoff itself: hold both neutral here.
// WORK FOOD (2026-12-17, design change on purpose): with work food on there is no flat day production; this check is about the flat day path (WORKFOOD off), work food has its own proof in scripts/test-work-food.js.
// VILLAGERS' MEALS (2026-12-30, the same hold): who is at Haven to eat that night follows the world's
// draws (a neighbour's faces became its people and the draws moved); 2,000 kcal more eaten left 500, under
// the payoff's 1,000 opening floor. Held neutral too (what the meal draws is put back before dawn): the question is the payoff, not the meal.
const _lean=G.seasonFoodFactor,_upk=G.villageUpkeepDue,_wf=G.data.characterGen.workFood.on,_vmd=G.villagerMealDay;G.seasonFoodFactor=()=>1;G.villageUpkeepDue=()=>0;G.data.characterGen.workFood.on=false;G.villagerMealDay=function(){const b0=G.pantryKcal();const r=_vmd.apply(this,arguments);const d=b0-G.pantryKcal();if(d>0)G.stockPantry(d,'test hold: meal neutral');return r;};
try{G.endDay();}finally{BA.dayTick=original;G.seasonFoodFactor=_lean;G.villageUpkeepDue=_upk;G.data.characterGen.workFood.on=_wf;G.villagerMealDay=_vmd;}
 T.ok('real endDay invokes the payoff once at the next dawn',calls===1&&s.day===86&&v.hoarderInterest?.day===86);
 T.ok('actual dawn food movement equals the clipped NPC interest',closing-opening===v.hoarderInterest?.paid[npc]?.kcal&&closing>opening);
 { // THE CARD SAYS THE REAL RATE (2026-12-18; it said "5% per day" and deepened to 1.5%/2%, while the
   // code pays 5% x assemblyMult capped at 10%, on the dawn's opening stock, per holder). Read the
   // numbers off the card and check them against the payout rule, alone, at two and at the cap.
 const def=G.data.abilities.find(a=>a.id==='hoarders_interest'),d=def.description;
 const pct=re=>{const m=d.match(re);return m?Number(m[1])/100:NaN;};
 const alone=pct(/([\d.]+)% of the pantry/),step=pct(/\+([\d.]+)% for each other miser ability/),ceil=pct(/up to ([\d.]+)%/);
 const thr=Number(((d.match(/Needs ([\d,]+) kcal/)||[])[1]||'').replace(/,/g,''));
 const rateAt=n=>{const cfg=G.data.godpaths.rules.assembly;return Math.min(0.1,0.05*Math.min(cfg.max,cfg.base+cfg.perAbility*(n-1)));};
 const near=(x,y)=>Math.abs(x-y)<1e-9;
 T.ok('the card\'s rate alone is the paid rate with one miser ability ('+alone+')',near(alone,rateAt(1)));
 T.ok('the card\'s step is what each other miser ability adds ('+step+')',near(step,rateAt(2)-rateAt(1)));
 T.ok('the card\'s ceiling is the cap ('+ceil+')',near(ceil,rateAt(20))&&near(ceil,0.1));
 T.ok('the card\'s threshold is the payout\'s ('+thr+')',thr===1000);
 T.ok('the card no longer claims a flat 5% or a level-up rate',!/\b5% per day/.test(d)&&!Object.values(def.deepening||{}).some(x=>/^[\d.]+% per day/.test(x)));
 fresh();held(['hoarders_interest']);
 // ONE MISER ABILITY, MADE SURE (w10 2026-12-21): the bearer newRun draws can know a miser skill-lane
 // ability through their skills (thief): on the merge of agent/w10-moot-memory with 26df60ce5b the
 // second fresh() bearer (gen_1gi80kh) knew thief, so two miser abilities paid 3.75%. Each tree alone
 // drew a bearer without one. The fixture holds the bearer's miser lanes out; the assertion is unchanged.
 const _sl=G.skillLaneEntries;G.skillLaneEntries=function(){return _sl.call(this).filter(e=>{const d=G.data.abilities.find(a=>a.id===e.id);return !(d&&(d.path==='miser'||d.alsoPath==='miser'));});};
 try{
 T.ok('the holder holds exactly one miser ability',G.ownedAbilityIds().filter(id=>{const d=G.data.abilities.find(a=>a.id===id);return d&&(d.path==='miser'||d.alsoPath==='miser');}).length===1);
 BA.onDayTick(G);
 T.ok('and the real payout with one miser ability is the card\'s alone rate',G.pantryKcal()===10000+Math.round(10000*alone),String(G.pantryKcal()));
 }finally{G.skillLaneEntries=_sl;} }
 T.done();
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
