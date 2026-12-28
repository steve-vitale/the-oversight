'use strict';
const K=require('./lib'),T=K.reporter('Garden cultivation');
(async()=>{
 const saves=new Map();global.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,String(v)),removeItem:k=>saves.delete(k),key:i=>[...saves.keys()][i]??null,get length(){return saves.size;}};
 // Re-seeded 2026-12-24 (one name, one person): seed 7002 used to draw six first
 // names already on the roster, so it now casts other people, and the caretaker
 // it picks is set on leaving that day. Seed 12 starts somewhere temperate:
 // the farmer check sows dandelion, which rightly bears nothing in the heat
 // (seeds 11 and 14 start in the Amazon). The assertions are unchanged.
 const G=await K.load({seed:12});let s,v;
 function fresh(){K.newRun(G);s=G.state.scholar;v=G.state.village;s.kcal=6000;v.wood=0;v.pantry=[];G.exitBuilding();}
 const crop='lambs_quarters';
 function planted(pid=crop){const plot={pid:null,dead:false};G.gardenPlant(plot,pid,s.day);G.map.tiles[4][4].plots=[plot];return plot;}
 fresh();
 // Gardens from real rates (w9 2026-12-18, changed on purpose): Haven's
 // people also open beds (residentsPerBed; proven in
 // scripts/test-garden-real-rates.js). The tier rule is isolated here with
 // the people rule off, and restored after the tier claims.
 const RPB=G.data.gardening.residentsPerBed;G.data.gardening.residentsPerBed=0;
 T.ok('capacity follows all four real Haven tiers', [0,1,2,3].map(t=>(v.havenTier=t,G.gardenCapacity())).join(',')==='2,4,6,9');v.havenTier=0;
 G.makePlot();G.makePlot();const count=G.gardenPlots().length,food=s.kcal,ticks=s.dayTicks;
 G.makePlot();T.ok('new ground stops honestly at this Haven capacity without cost',count===2&&G.gardenPlots().length===2&&s.kcal===food&&s.dayTicks===ticks);
 T.ok('actual prepared beds replace their ground with walkable soil',G.genDetail(4,4)[1][3]==='dirt'&&G.genDetail(4,4)[1][4]==='dirt');
 s.mx=3;s.my=2;s.inventory.push({kind:'tent',name:'Packed tent',units:1,kg:2.5});G.addMaterial('branch',3);const builtFood=s.kcal;
 G.pitchTent(3,1);G.makeFire(3,1);T.ok('new structures cannot erase an existing prepared bed',G.genDetail(4,4)[1][3]==='dirt'&&s.kcal===builtFood&&s.inventory.some(i=>i.kind==='tent'&&i.units===1));
 G.enterBuilding();const indoorFood=s.kcal,indoorBeds=G.gardenPlots().length;
 G.makePlot();T.ok('hall management cannot silently do outdoor work',s.kcal===indoorFood&&G.gardenPlots().length===indoorBeds&&G.gardenGate('make').short==='step outside');G.exitBuilding();
 v.havenTier=1;G.makePlot();T.ok('a larger Haven really permits another paid bed',G.gardenPlots().length===3);
 v.havenTier=0;T.ok('older beds survive a lower capacity',G.gardenPlots().length===3&&G.gardenCellAt(5,1).plot===G.gardenPlots()[2]);
 T.ok('newest row has stable indices after the old six cells',G.gardenCellAt(3,0).index===6&&G.gardenCellAt(5,0).index===8);
 G.data.gardening.residentsPerBed=RPB;
 // Real crop times (gardening.json, sources in evidence/2026-12-17/work-food):
 // shoots 35 growing-days, muscadine 730, cassava 270; a growing-day is a
 // day of the season's warmth, so the calendar wait walks the seasons.
 T.ok('ordinary crops use long authored profiles, including grape form mismatch',G.gardenProfile(crop,'shoots').maturityDays===35&&G.gardenProfile('muscadine','shoots').maturityDays===730&&G.gardenProfile('sweet_cassava','roots').maturityDays===270);
 // Seed saving (w5 2026-12-27): a bearer from a plant trade holds back what a
 // bed takes to sow, out of the harvest. This check was written for one who
 // does not, and the cast moved under seed 12 (a community gardener now), so
 // the trade is set here, and the gardener's harvest is checked beside it.
 const trade=t=>{const p=G.getPerson(G.villagerId),was=p.formerOccupation;p.formerOccupation=t;return was;};
 fresh();const cast=trade('clerk');const plot=planted();s.day+=7;
 const left=G.gardenGrowthLeft(plot,s.day);
 T.ok('an ordinary bed is not a free seven-day crop',!G.plotRipe(plot,s.day)&&left>=G.gardenProfile(crop).maturityDays-7&&Number.isFinite(left));
 s.day+=left-1;const early=G.plotRipe(plot,s.day);s.day+=1;T.ok('ordinary crop really matures after its full profile',!early&&G.plotRipe(plot,s.day));
 const expected=G.gardenHarvestUnits(plot);G.harvestGarden();
 T.ok('a mature crop delivers real species food and starts its regrowth clock',s.inventory.some(i=>i.plantId===crop&&i.units===expected)&&!G.plotRipe(plot,s.day)&&G.gardenGrowthLeft(plot,s.day)===G.gardenForecast(G.gardenCropProfile(plot),G.gardenCropProfile(plot).regrowDays,s.day).days);
 trade('community gardener');v.seedStore={};s.inventory=s.inventory.filter(i=>i.plantId!==crop);
 const kept=planted();s.day+=G.gardenGrowthLeft(kept,s.day);const grown=G.gardenHarvestUnits(kept);G.harvestGarden();
 T.ok('a gardener holds back seed for one bed out of that harvest, and nothing goes missing',G.gardenPlantTrade(G.villagerId)&&v.seedStore[crop]===G.data.gardening.sowing.seedUnits&&s.inventory.some(i=>i.plantId===crop&&i.units===grown-v.seedStore[crop]));trade(cast);
 // A real bed of roots is about 29 kg: more than a pack, so it goes to the
 // store, which takes only food you know (w9 2026-12-18 real rates).
 fresh();G.state.codex.plants.burdock={level:1};const root=planted('burdock');s.day+=G.gardenGrowthLeft(root,s.day);G.harvestGarden();
 // Changed on purpose (w8 2026-12-26, garden sow joined to lead/next): a resident with garden
 // magic may now sow the bed the harvest emptied, in the same hours (this seed casts one).
 // The claim stays: the roots are not conjured back. Old assertion: root.pid===null&&!root.dead&&!G.plotRipe(root,s.day+3)
 const resown=root.pid!==null&&root.sownBy&&root.sownBy!==G.villagerId&&root.plantedDay===s.day;
 T.ok('root harvest empties the bed instead of conjuring roots every three days (a resident may sow it afresh)',(root.pid===null||resown)&&!root.dead&&!G.plotRipe(root,s.day+3),JSON.stringify({pid:root.pid,sownBy:root.sownBy,plantedDay:root.plantedDay,day:s.day}));
 const poisoned=planted('aconite');T.ok('a zero-calorie plant cannot turn into generic garden food',G.plotYieldKcal(poisoned)===0);
 fresh();const magic=planted();const noMagic=s.kcal;
 T.ok('no held magic means no cultivation or food charge',G.cultivateGarden()===false&&s.kcal===noMagic&&magic.magicGrowth===0);
 K.giveAbility(G,'green_thumb');s.kcal=500;
 const beforeMagic=s.kcal;
 T.ok('the actual paid ability works at the 500-kcal entry threshold',G.cultivateGarden()!==false&&s.kcal===beforeMagic-200&&magic.magicGrowth===4&&magic.magicYield===1.5);
 const again=s.kcal;G.cultivateGarden();T.ok('repeat casting on the same bed today is refused before payment',s.kcal===again&&magic.magicGrowth===4);
 const key=G.state.runKey,stored=JSON.parse(saves.get(key));
 T.ok('the final paid cast is saved before unload, including its food and XP',stored.scholar.kcal===s.kcal&&stored.scholar.abilities.find(a=>a.id==='green_thumb').xp>=2);
 T.ok('actual Continue loads its saved cultivation state',G.load(key)===true&&G.gardenPlots()[0].magicGrowth===4&&G.gardenPlots()[0].magicDay===G.state.scholar.day);
 fresh();const stacked=planted();K.openSlots(G,3);K.giveAbility(G,'green_thumb',{level:3});K.giveAbility(G,'green_whisper',{level:3});K.giveAbility(G,'cornucopia',{level:3});
 G.cultivateGarden();T.ok('invested held gardening abilities change actual crop progress and next yield',stacked.magicGrowth===20&&stacked.magicYield===4.375);
 const savedMagicDay=stacked.magicDay;G.gardenHarvestTaken(stacked,s.day);G.gardenPlant(stacked,crop,s.day);
 T.ok('replanting cannot reset the bed daily magic limit',stacked.magicDay===savedMagicDay&&!G.gardenMagicGate().ok);
 fresh();const legacy={pid:crop,plantedDay:s.day-7,lastTend:s.day,lastHarvest:0,weeds:0,dead:false};G.map.tiles[4][4].plots=[legacy];
 T.ok('a real legacy crop retains its earned old maturity and nominal yield',G.plotRipe(legacy,s.day)&&G.plotYieldKcal(legacy)===5000);
 fresh();const dead=planted();dead.dead=true;dead.pid=null;const beforeReclaim=s.kcal;
 G.reclaimGarden();T.ok('dead beds have a paid recovery route without consuming new capacity',!dead.dead&&dead.pid===null&&G.gardenPlots().length===1&&s.kcal===beforeReclaim-40);
 s.inventory.push({plantId:crop,units:2,kcalEach:50});G.state.codex.plants[crop]={level:1};G.sowPlot(crop);
 T.ok('the cleared bed can actually be replanted with real seed',dead.pid===crop&&dead.cultivation.version===2&&!s.inventory.some(i=>i.plantId===crop));
 fresh();planted().pid=null;G.state.codex.plants[crop]={level:1};s.inventory=[{plantId:crop,units:0},{plantId:crop,units:1}];
 const seedFood=s.kcal,seedTime=s.dayTicks;G.sowPlot(crop);
 T.ok('zero-unit stacks cannot provide a missing second seed or spend time',!G.gardenPlots()[0].pid&&s.kcal===seedFood&&s.dayTicks===seedTime);
 fresh();planted().pid=null;const farmer=v.roster.find(id=>id!==G.villagerId),person=G.getPerson(farmer),occupation=person.formerOccupation,knowledge=G.villagerKnowsPlants;
 person.formerOccupation='farmer';G.villagerKnowsPlants=id=>id===farmer?['dandelion']:knowledge.call(G,id);
 // Staged: dandelion is out to gather, whatever season the run lands in (the
 // seed must be real, gardenSeedFor; the landing's season follows the setup's draws).
 const inSeason=G.gardenInSeason;G.gardenInSeason=()=>true;
 const sowed=G.villagerSowPlot(farmer);person.formerOccupation=occupation;G.villagerKnowsPlants=knowledge;G.gardenInSeason=inSeason;
 T.ok('a real known farmer selects and sows an authored crop without an exception',!!sowed&&G.gardenPlots()[0].pid==='dandelion'&&G.gardenPlots()[0].cultivation.maturityDays===35);
 fresh();const npc=v.roster.find(id=>id!==G.villagerId),npcPlot=planted();s.abilities=[];v.npcAbilities={[npc]:[{id:'green_whisper',level:2,xp:0}]};G.npcNeeds(npc).hunger=10;
 const playerFood=s.kcal;G.cultivateGarden(npc);
 T.ok('NPC cultivation uses its own held magic and own hunger, never player food',npcPlot.magicGrowth===8&&G.npcNeeds(npc).hunger===18&&s.kcal===playerFood);
 s.day++;G.npcNeeds(npc).hunger=79;const progress=npcPlot.magicGrowth;G.cultivateGarden(npc);
 T.ok('a hungry NPC cannot cast with another person paying the bill',npcPlot.magicGrowth===progress&&G.npcNeeds(npc).hunger===79);
 fresh();const maintained=planted();maintained.lastTend=s.day-2;maintained.weeds=2;G.stockPantry(200000,'Prepared surplus');
 T.ok('the prepared surplus really engages the actual throttle',G.prodThrottleEngaged());
 const maintenanceWorker=v.roster.find(id=>id!==G.villagerId);G.resolveOneAssignment(maintenanceWorker,{task:'garden'});
 T.ok('surplus redirect preserves living crop maintenance without harvesting',maintained.lastTend===s.day&&maintained.weeds===0&&maintained.lastHarvest===0);
 fresh();planted();const keeper=v.roster.find(id=>id!==G.villagerId);
 T.ok('a named standing caretaker can be appointed through real orders',G.setGardenKeeper(keeper)===true&&v.gardenKeeper===keeper);
 let dutyCount=0;const resolve=G.resolveOneAssignment;
 G.resolveOneAssignment=function(id,a){if(id===keeper&&a.task==='garden')dutyCount++;return resolve.apply(this,arguments);};
 // Weeds come due at care.weedGraceDays (real rates, w9 2026-12-18; was 2 days).
 v.gardenKeeperDay=null;G.gardenPlots()[0].lastTend=s.day-G.data.gardening.care.weedGraceDays;G.gardenKeeperTurn();G.gardenKeeperTurn();G.resolveOneAssignment=resolve;
 T.ok('standing care consumes one actual daily assignment and tends the crop',dutyCount===1&&v.gardenKeeperDay===s.day&&G.gardenPlots()[0].lastTend===s.day);
 G.state.village.health=G.state.village.health||{};G.state.village.health[keeper]=0;T.ok('an incapacitated caretaker does not promise working garden care',!G.gardenKeeperReady(keeper));
 G.state.village.health[keeper]=100;const companions=G.waterFavorCompanions;G.waterFavorCompanions=()=>[keeper];
 T.ok('an active water-run companion is unavailable for standing garden work',!G.gardenKeeperReady(keeper));G.waterFavorCompanions=companions;
 T.ok('garden-only powers do not duplicate garden controls in the ability bar',!G.activatableAbilities().some(a=>a.actionId==='cultivate'));
 fresh();const npcLearner=v.roster.find(id=>id!==G.villagerId);planted();v.npcAbilities={[npcLearner]:[{id:'green_whisper',level:1,xp:0}]};G.npcNeeds(npcLearner).hunger=10;
 for(let i=0;i<3;i++){G.cultivateGarden(npcLearner);s.day++;}
 T.ok('three paid NPC uses deepen their own ability at the same six-XP threshold',v.npcAbilities[npcLearner][0].level===2&&v.npcAbilities[npcLearner][0].xp===0&&G.npcNeeds(npcLearner).hunger===34);
 fresh();planted();K.giveAbility(G,'green_whisper');for(let i=0;i<3;i++){G.cultivateGarden();s.day++;}
 T.ok('the matching player casts deepen the player at that same threshold',s.abilities.find(a=>a.id==='green_whisper').level===2);
 // Isolate ordinary standing care: a dry cistern legitimately takes priority.
 // Food in the pantry: a keeper whose beds need nothing may go for food on a
 // day the pantry reads low to them (villager-objectives objPostRead, w12
 // 2026-12-24), so the reserve is proved where the post holds.
 fresh();v.water={clean:100,dirty:0};G.stockPantry(150000,'Foraged food',{foodKind:'plant'});G.enterBuilding();const {workGarden}=require('../policies/competent');const gardenContext={notes:[]};workGarden(G,gardenContext);
 T.ok('the real controller prepares allowed ground and returns to the hall',G.gardenPlots().length===Math.min(4,G.gardenCapacity())&&s.insideHaven===true&&!!v.gardenKeeper);
 const standing=v.gardenKeeper;T.ok('the controller reserves its caretaker rather than promising an absent person',G.gardenKeeperReady(standing)&&G.getPerson(standing)&&!G.getPerson(standing).dead);
 // Reserved, not only ready today: the caretaker the controller appointed
 // picks a voluntary forage, and the standing order keeps them at the fire
 // (villager-objectives objMaybeDepart). Danger held at go so only the
 // order is under test; the control is a resident not keeping the beds.
 {const H=G.gardenHome(),vv=G.state.village,other=vv.roster.find(id=>id!==G.villagerId&&id!==standing&&G.getPerson(id)&&!G.getPerson(id).dead);
  const ready=id=>{vv.nodePos[id]={nx:H.x,ny:H.y};if(vv.away)delete vv.away[id];Object.assign(G.objOf(id),{kind:'FORAGE',purpose:'forage',state:'ready',indoor:false,tx:H.x,ty:Math.max(0,H.y-1),companion:null,targetVid:null,solo:true});};
  const danger0=G.objDanger;G.objDanger=function(){return{verdict:'go'};};
  try{ready(standing);ready(other);G.objMaybeDepart(standing,G.npcNode(standing),true,H.x,H.y);G.objMaybeDepart(other,G.npcNode(other),true,H.x,H.y);}finally{G.objDanger=danger0;}
  T.ok('the caretaker it reserved stays at the fire when they pick a forage',!(vv.away||{})[standing]&&G.gardenKeeperReady(standing),JSON.stringify({away:(vv.away||{})[standing]||null,kind:G.objOf(standing).kind}));
  T.ok('control: a resident not keeping the beds walks out on the same forage',!!other&&!!(vv.away||{})[other],JSON.stringify({other,obj:other&&G.objOf(other)}));}
 T.done();
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
