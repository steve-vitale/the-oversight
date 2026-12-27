'use strict';
const fs=require('fs'),path=require('path'),K=require('./lib'),T=K.reporter('cell-action-handoff');
(async()=>{
 const blobs=new Map();let writes=0;
 globalThis.localStorage={get length(){return blobs.size;},key:i=>[...blobs.keys()][i]??null,getItem:k=>blobs.get(k)??null,removeItem:k=>blobs.delete(k),setItem(k,v){blobs.set(k,String(v));if(k.startsWith('scattering-save-v1-'))writes++;}};
 // Re-seeded 2026-12-16 (adults only: kin age gates re-roll roster generation): seed 7 no longer stages this test's people; the assertions are unchanged.
 const G=await K.load({seed:8,narration:true});K.newRun(G);
 const source=fs.readFileSync(path.join(K.ROOT,'src/js/app.js'),'utf8').replace(/\r\n/g,'\n');
 const body=source.match(/  function runCellAction\([^\n]*\) \{[\s\S]*?\n  \}\n/);
 if(!body)throw Error('Missing actual cell-action handoff');
 const receipt=source.match(/  function packActionFeedback\([^\n]*\) \{[\s\S]*?\n  \}\n/);
 if(!receipt)throw Error('Missing actual completed-action receipt');
 const paints=[],feedback=[];
 const run=new Function('Game','refresh','showFieldActionFeedback',receipt[0]+body[0]+';return runCellAction;')(
  G,()=>paints.push({fight:G.tbfight,allies:(G.tbfight?.fighters||[]).filter(f=>f.kind==='ally').length}),text=>feedback.push(text));
 run(()=>G.examineCell(G.state.scholar.mx,G.state.scholar.my));
 T.ok('a completed in-place action redraws all field surfaces', paints.length===1&&feedback.length===1);
 const unchangedWrites=writes;run(()=>false);
 T.ok('unchanged refusal does not request another checkpoint',writes===unchangedWrites);
 const s=G.state.scholar;s.kcal=2000;s.health=100;s.mx=4;s.my=4;s.insideHaven=false;
 G.map.px=6;G.map.py=4;G.genDetail=()=>Array.from({length:9},()=>Array(9).fill('grass'));
 s.equipped.melee={itemId:'machete',name:'Machete'};
 s.animal={id:'north_american_porcupine',mx:5,my:4,aware:0,pstate:'winded',stamina:0};
 run(()=>G.huntAnimal());
 const committed=JSON.parse(blobs.get(G.state.runKey));
 T.ok('real native hunt food and wound are committed before unload',s.kcal===1900&&s.health<100&&committed.scholar.kcal===s.kcal&&committed.scholar.health===s.health);
 T.ok('completed hunt preserves the full coherent checkpoint',JSON.stringify(JSON.parse(blobs.get(G.state.runKey)))===JSON.stringify(G.state));
 const links=G.hierarchyState();links.length=0;
 for(const v of G.state.otherVillages){
  G.genVillageRoster(v);v.opinion=30;
  links.push({primary:'haven',subordinate:v.id,status:'active',trust:90,arrears:0,theirSpeaker:{id:v.roster.find(r=>r.age>=18).id,name:'Speaker'}});
 }
 G.state.titans={omens:{herald:{stage:2}},musters:{},slain:{},cast:null};
 // titanghost B1: a located titan is a PLACED titan — place the Herald.
 G.spawnWorldMonster('herald',7,4,{titan:true});
 const muster=G.soundTitanCall('herald');
 T.ok('prepared real recruitment supplies the unchanged entry floor', G.titanMusterReady('herald')&&muster.allies.length>=10);
 run(()=>G.startCombat('herald'));
 T.ok('native encounter entry paints after all real coalition wrappers finish', paints.at(-1).fight===G.tbfight&&paints.at(-1).allies===muster.allies.length);
 T.ok('opening paint needs no move or action to reveal the army', G.tbfight.round===1&&G.tbFighter('p').moveLeft===G.tbFighter('p').speed&&!G.tbFighter('p').acted);
 // Explicit terminal fixture: verify the UI boundary, not fight win probability.
 run(()=>G.tbEnd('fled'));
 T.ok('resolved encounter also replaces the old battle immediately', paints.at(-1).fight==null);
 // The thief's escape is staged as a fight faced alone: villagers within four
 // squares join any fight (startCombat), and one of them striking the thief
 // mid-bolt makes it drop the haul (tbLockpickTurn), a real cause. Which way
 // that went used to ride on the dice; here nobody is near.
 const alone=f=>{const ep=G.ensureVillagerPositions,v=G.state.village||{},pos=v.positions;G.ensureVillagerPositions=()=>{};v.positions={};try{return f();}finally{G.ensureVillagerPositions=ep;v.positions=pos;}};
 K.newRun(G);
 G.state.scholar.equipped.melee={itemId:'machete',name:'Machete'};
 alone(()=>G.startCombat('lockpick_raccoon'));
 T.ok('the thief is faced alone',G.tbfight.fighters.every(f=>f.kind!=='villager'));
 const thiefFight=G.tbfight;
 for(let turn=0;G.tbfight&&turn<12;turn++)G.tbPlayerWait();
 const ending=String(G.log.at(-1));
 T.ok('native thief escape ends as a withdrawal and retains the real weapon loss',thiefFight.result==='routed'&&!G.state.scholar.equipped.melee);
 T.ok('the final stream beat names the loss ahead of secondary Journal progress',ending.includes('The enemy withdrew.')&&ending.includes('Lost: Machete.')&&G.log.at(-1).surface==='feedback',ending);
 const lostCheckpoint=JSON.parse(blobs.get(G.state.runKey));
 T.ok('the finished native theft is committed without an unload or test save',!lostCheckpoint.scholar.equipped.melee&&!lostCheckpoint.run.tbfight&&JSON.stringify(JSON.parse(blobs.get(G.state.runKey)))===JSON.stringify(G.state));
 const endedWrites=writes;G.tbEnd('routed');
 T.ok('a no-op end does not request another completed-fight checkpoint',writes===endedWrites);
 const oldSummary=ending;
 K.newRun(G);
 G.state.scholar.equipped.melee={itemId:'machete',name:'Machete'};
 G.state.scholar.inventory.push({name:'A food portion',units:2,kcalEach:90});
 alone(()=>G.startCombat('lockpick_raccoon'));
 const portionsBefore=G.state.scholar.inventory.filter(i=>i.kcalEach>0).reduce((n,i)=>n+i.units,0);
 const boughtOff=G.tbPlayerOfferFood();
 T.ok('native food counterplay still ends the encounter and returns the weapon',boughtOff===true&&!G.tbfight&&G.state.scholar.equipped.melee?.itemId==='machete');
 const returnedCheckpoint=JSON.parse(blobs.get(G.state.runKey));
 T.ok('counterplay commits the returned weapon and exact consumed food',returnedCheckpoint.scholar.equipped.melee?.itemId==='machete'&&JSON.stringify(returnedCheckpoint.scholar.inventory)===JSON.stringify(G.state.scholar.inventory)&&!returnedCheckpoint.run.tbfight);
 T.ok('a new encounter does not inherit the earlier loss receipt',oldSummary.includes('Lost: Machete.')&&!String(G.log.at(-1)).includes('Lost:'));
 T.ok('native food counterplay pays exactly one real carried portion',G.state.scholar.inventory.filter(i=>i.kcalEach>0).reduce((n,i)=>n+i.units,0)===portionsBefore-1);
 T.ok('completed counterplay is already durable without unload',JSON.stringify(JSON.parse(blobs.get(G.state.runKey)))===JSON.stringify(G.state));
 // Control: the cause the staging sets aside is real. A thief struck while it
 // bolts with your machete drops it (tbLockpickTurn, lockpickHit).
 K.newRun(G);G.state.scholar.equipped.melee={itemId:'machete',name:'Machete'};
 alone(()=>G.startCombat('lockpick_raccoon'));
 {const m=G.tbfight.fighters.find(f=>f.kind==='monster');let i=0;for(;G.tbfight&&!(m.stolen&&m.beamPhase==='bolt')&&i<12;i++)G.tbPlayerWait();
  const bolting=!!(G.tbfight&&m.stolen&&m.beamPhase==='bolt');if(bolting){m.lockpickHit=true;G.tbLockpickTurn(m);}
  T.ok('control: struck while it bolts, the thief drops the machete',bolting&&!!G.state.scholar.equipped.melee,JSON.stringify({bolting,melee:G.state.scholar.equipped.melee}));}
 T.done();
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
