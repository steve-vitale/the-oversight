'use strict';
const assert=require('assert/strict'),cp=require('child_process'),K=require('./lib'),H=require('../sim-harness');
const historical=process.argv.includes('--historical'),base='aed1e64d1f5b3cfc6d73f1402d0589e57a18e5f9';
(async()=>{
 const previous=new Map();
 if(historical)for(const f of ['src/js/game.js','src/js/food.js'])previous.set(f,cp.execFileSync('git',['show',base+':'+f],{cwd:K.ROOT,encoding:'utf8',maxBuffer:12e6}));
 const {Game:G}=await H.loadGame({seed:7,mode:'godpath',narration:true,sourcePatch:historical?(f,s)=>previous.get(f)||s:undefined});
 const clone=x=>JSON.parse(JSON.stringify(x));
 function setup({known=false,clean=true,cook=true,gross=350,mid='nevermore'}={}){
  K.newRun(G);const s=G.state.scholar;G.map.px=4;G.map.py=4;G.location='haven';G.dayPart=0;
  s.insideHaven=true;s.mx=4;s.my=5;s.day=2;s.dayTicks=0;s.kcal=2000;
  const person=G.villagePeople()[0];person._src.formerOccupation='Veterinarian and chef';
  // the bearer's own hands are the same plain hands in every chain (C20: the
  // cleaning reads the cleaner's trade and practice, the bearer's too)
  {const body=G.getPerson(G.villagerId);if(body){body.formerOccupation='Librarian';body.occupation='Librarian';delete body.occupationId;body.foodXp={};body.foodXpRemainder={};}}
  assert(G.specialistsHere('butcher').some(p=>p.id===person.id),'declared prepared veterinarian must be actually eligible');
  if(clean)G.learnTechnique('clean','prepared');if(cook)G.learnTechnique('cook','prepared');G.learnTechnique('preserve','prepared');
  s.equipped=s.equipped||{};s.equipped.melee={itemId:'stone_knife',name:'Stone knife',weaponTier:1,damage:8};
  const item={plantId:'meat_'+mid,foodKind:'meat',foodState:'carcass',edible:false,units:1,kcalEach:0,hiddenKcal:gross,spoilDay:12,name:mid+' (carcass)',kg:gross/1000};
  s.prepStash=[item];if(known)G.markMonsterFoodSafe(mid,'prepared known comparison');
  return{item,person,s};
 }
 const withRng=(n,fn)=>{const random=Math.random;try{Math.random=()=>n;return fn();}finally{Math.random=random;}};
 const physical=it=>({units:it.units,kcalEach:it.kcalEach,foodState:it.foodState,undercooked:!!it.undercooked,parasiteRisk:it.parasiteRisk||null,diseaseRisk:it.diseaseRisk||null,safe:it.safe,prep:it.prep});
 function chain({known=false,who='specialist',cook=true,smoke=false,smokeWho='you',rng=.01,skillCook=true,gross=350,clean=true,parasites=false}={}){
  const x=setup({known,cook:skillCook,gross,clean}),{item,person,s}=x;
  if(who==='specialist')G.askSpecialist(person.id,0,s.prepStash,'butcher');else G.cleanCarcass(0,s.prepStash);
  if(parasites)item.parasiteRisk={id:'trichinosis',p:1};
  const cleaned=clone(item),preview=G.howFarOptions(item);
  if(cook===true)withRng(rng,()=>G.cookFood(0,s.prepStash));
  if(cook==='specialist')G.askSpecialist(person.id,0,s.prepStash,'cook');
  const cooked=clone(item);
  if(smoke){if(smokeWho==='you')G.preserveFood(0,s.prepStash);else G.askSpecialist(person.id,0,s.prepStash,'preserver');}
  const hidden=clone(item),ticksBefore=s.dayTicks;
  if(!known)G.testMonsterMeat(0,s.prepStash);
  return {physical:physical(item),cleaned,cooked,hidden,preview,testTicks:s.dayTicks-ticksBefore,item,s};
 }
 if(historical){const old=chain();assert.equal(old.item.kcalEach,35);assert.match(old.item.prep,/raw meat/);console.log('HISTORICAL actual specialist clean → perfect cook → test:35 kcal, cooked item described as raw.');return;}
 const known=chain({known:true}),unknown=chain();
 assert.equal(known.item.kcalEach,252,'actual master butcher retains 72% of 350 (C20 one cleaning rule: 0.60 + 0.04 x 3), perfect cook retains the cleaned portion');
 assert.deepEqual(unknown.physical,known.physical,'knowledge order cannot erase paid specialist/fire results');
 assert.equal(unknown.hidden.kcalEach,0);assert.equal(unknown.hidden.edible,false,'physical result must remain unavailable as food until learned');
 assert.equal(unknown.testTicks,32,'cautious protocol retains actual time');
 assert(!unknown.item.unrevealedMeat,'revealed object no longer needs private nutrition');
 assert(unknown.preview.every(o=>o.id!=='raw'&&!/0\/portion| · safe ·/.test(o.detail)),'unknown preview cannot promise zero-calorie safe food or offer raw eating');
 for(const options of [G.whoOptions(setup().item,'butcher')])assert(options.every(o=>!/~\d+ kcal/.test(o.detail)),'unknown carcass preview cannot leak its exact nutrition');
 let contrasts=1;
 for(const config of [
  {who:'you'}, {who:'you',clean:false},
  {rng:.8}, {rng:.99}, {rng:.5,skillCook:false,parasites:true},
  {cook:false,smoke:true,parasites:true}, {smoke:true},
  {cook:'specialist'}, {cook:false,smoke:true,smokeWho:'specialist'},
  {gross:3200}, {who:'you',gross:1800}
 ]){
  const a=chain({...config,known:true}),b=chain(config);
  assert.deepEqual(b.physical,a.physical,'same actual preparation differs only in knowledge: '+JSON.stringify(config));
  assert(b.item.kcalEach<=500&&b.item.kcalEach*b.item.units<=(config.gross??350),'actual portion limit and no creation');
  if(config.parasites)assert(b.item.parasiteRisk,'learning/smoking cannot cure parasites left by raw or undercooked meat');
  contrasts++;
 }
 const x=chain({cook:false}); // revealed raw material for repeat-knowledge guard
 const original=clone(x.item);G.markMonsterFoodSafe('nevermore','repeated');assert.deepEqual(x.item,original,'repeated knowledge must not reprocess food');
 const transfer=setup();G.askSpecialist(transfer.person.id,0,transfer.s.prepStash,'butcher');
 const hidden=clone(transfer.item.unrevealedMeat);assert(hidden?.kcalEach>0);
 assert(G.pantryAdd(transfer.item),'actual pantry accepts the declared unknown stack');const deposited=G.state.village.pantry.at(-1);
 assert.deepEqual(deposited.unrevealedMeat,hidden,'pantry must preserve private physical yield');
 const other={...clone(deposited),unrevealedMeat:{...hidden,kcalEach:hidden.kcalEach-1}};
 assert(!G.stacksMatch(deposited,other),'different physical yields cannot silently merge');
 G.markMonsterFoodSafe('nevermore','tested');assert.equal(deposited.kcalEach,hidden.kcalEach,'knowledge reaches existing pantry portions without a new butcher calculation');
 const tox=setup({mid:'belltoad'});G.askSpecialist(tox.person.id,0,tox.s.prepStash,'butcher');withRng(.01,()=>G.cookFood(0,tox.s.prepStash));G.testMonsterMeat(0,tox.s.prepStash);
 assert.equal(tox.item.edible,false);assert.equal(tox.item.kcalEach,0);assert.equal(G.state.codex.monsters.belltoad.foodTested,'poison','the real toxic result must remain poison');
 // Legacy processing never recorded its actual yield/outcome. Keep that
 // old fallback source-bound; do not fabricate a retroactive food award.
 const legacy=setup();legacy.s.prepStash=[{plantId:'meat_nevermore',foodKind:'meat',foodState:'cooked',edible:false,kcalEach:0,hiddenKcal:350,units:1}];
 G.markMonsterFoodSafe('nevermore','tested');assert.equal(legacy.s.prepStash[0].kcalEach,35,'legacy fallback remains explicit, not an invented reconstruction');
 console.log('PASS '+contrasts+' real known/unknown preparation contrasts; original costs, risks, portions, private knowledge, transfer identity and poison retained.');
 const old=cp.spawnSync(process.execPath,[__filename,'--historical'],{cwd:K.ROOT,encoding:'utf8',timeout:120000,maxBuffer:2e6});assert.equal(old.status,0,old.stdout+old.stderr);process.stdout.write(old.stdout);
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
