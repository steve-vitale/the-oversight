'use strict';
const K=require('./lib'),T=K.reporter('Pantry reserve warning');
(async()=>{
  const storage=new Map();global.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k),key:i=>[...storage.keys()][i]??null,get length(){return storage.size}};
  const G=await K.load({seed:Number(process.env.SEED||27001)});let v,s;
  const said=[],say=G.say;G.say=function(text){said.push(String(text));return say.apply(this,arguments)};
  function fresh(tier=0){
    G.tbfight=null;G.over=false;G.won=false;K.newRun(G);s=G.state.scholar;v=G.state.village;
    s.day=60;s.kcal=2400;s.health=100;s.insideHaven=true;
    const id=v.roster.find(x=>x!==G.villagerId);v.roster=[G.villagerId,id];v.health={[id]:100};
    v.havenTier=tier;v.pantry=[];v.hungryDays=G.famineGraceDays()-1;v.lastPlayerMeal=0;G.state.leaguePoolKcal=0;
    s.inventory=[{name:'Prepared cooked food',units:16,kcalEach:500,kg:.1,safe:true,edible:true,foodState:'cooked',spoilDay:9999}];
    G.enterBuilding();return id;
  }
  for(const tier of [0,3]){
    fresh(tier);const before=JSON.stringify(G.state),random=Math.random;let draws=0;Math.random=()=>{draws++;return .5};
    let risk;try{risk=G.pantryReserveStatus();G.pantryReserveStatus();}finally{Math.random=random}
    T.ok(`tier${tier} read is pure, RNG-free and uses the real scattering limit`,JSON.stringify(G.state)===before&&draws===0&&risk.limit===G.famineGraceDays()&&risk.remaining===1&&risk.warning&&!risk.replenished);
    G.villageEats();T.ok(`tier${tier} predicted last empty settlement actually scatters Haven`,G.villageLost&&G.state.runEnd?.why==='scattered'&&v.hungryDays===risk.limit);
  }
  fresh(3);v.hungryDays=3;said.length=0;G.villageEats();
  console.log('Fourth empty night:',said.filter(x=>/shared pantry|granary has/.test(x)).join('\n'));
  T.ok('granary fourth-night narration agrees with the actual last-night margin',G.pantryReserveStatus().remaining===1&&said.some(x=>/only one more empty night/.test(x))&&!said.some(x=>/Two more days/.test(x)));
  fresh(3);const day=s.day,ticks=s.dayTicks,kcal=s.kcal;G.donateToPantry(0,16);let r=G.pantryReserveStatus();
  T.ok('an actual donation replenishes stores without prematurely clearing the old streak',r.kcal===8000&&r.nights===4&&r.replenished&&r.warning&&r.remaining===1&&s.inventory.length===0);
  T.ok('the existing gift remains a free transfer with no added time or personal food cost',s.day===day&&s.dayTicks===ticks&&s.kcal===kcal);
  const key=G.state.runKey;G.save();G.load(key);v=G.state.village;s=G.state.scholar;
  T.ok('Continue keeps the pending recovery warning',G.pantryReserveStatus().replenished&&v.hungryDays===4);
  G.villageEats();r=G.pantryReserveStatus();
  T.ok('only a real meal settlement with food remaining clears the countdown',!G.villageLost&&v.hungryDays===0&&r.kcal>0&&!r.warning);
  fresh(3);G.donateToPantry(0,16);let guard=0;while(v.pantry.length&&guard++<100)G.takeFromPantry(0);
  T.ok('CONTROL: taking the gift back leaves the village at risk',G.pantryReserveStatus().kcal===0&&G.pantryReserveStatus().remaining===1);
  G.villageEats();T.ok('CONTROL: withdrawing the reserve cannot buy a free reset',G.villageLost&&v.hungryDays===5);
  fresh(3);G.state.leaguePoolKcal=10000;v.burnHistory=[3000];G.villageEats();
  T.ok('actual league relief still prevents an empty night being counted',!G.villageLost&&v.hungryDays===0&&G.state.leaguePoolKcal<10000);
  T.done();
})().catch(e=>{console.error(e.stack);process.exitCode=1});
