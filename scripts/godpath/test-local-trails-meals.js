'use strict';
const K=require('./lib'),T=K.reporter('local trails and reviewed meals');
(async()=>{
 if(process.argv[2]==='--meal-child'){
   const G=await K.load({seed:42,narration:true});K.newRun(G);const s=G.state.scholar;
   s.kcal=1000;s.dayTicks=32;s.animal=null;
   s.inventory=[{itemId:'keep',name:'Untouched',units:1,kg:.1},
     {itemId:'meal-risk',name:'Risky portions',units:5,kcalEach:100,kg:.1,edible:true,safe:false,foodState:'cooked',spoilDay:s.day+10,diseaseRisk:{p:.5,dmg:7}}];
   if(process.argv[3]==='control')for(let i=0;i<3;i++)G.eatOne(1);else G.eatPortions(1,3);
   console.log(JSON.stringify({hash:require('../gear-usage-audit').gameplayHash(G.state),nextRandom:Math.random(),intake:G.state.village.harvestIntakeTotals}));return;
 }
 const cp=require('child_process'),child=mode=>JSON.parse(cp.execFileSync(process.execPath,[__filename,'--meal-child',mode],{encoding:'utf8'}).trim());
 const control=child('control'),batch=child('batch');
 T.ok('reviewed meal exactly matches three native risky bites: full state, intake and next RNG',JSON.stringify(control)===JSON.stringify(batch),JSON.stringify({control,batch}));
 const G=await K.load({seed:Number(process.env.SEED||42),narration:true});K.newRun(G);
 const s=G.state.scholar;s.kcal=1800;s.mx=4;s.my=4;s.dayTicks=32;
 for(const id of ['game_sense','tracker','blood_trail','animal_ken'])K.giveAbility(G,id,{force:true});
 const said=[];const say=G.say;G.say=function(line,...args){said.push(String(line));return say.call(this,line,...args);};
 G.state.codex.animalEncounters={gila_monster:20};s.animal=null;
 G.useAbility('game_sense','read_sign');
 // Sense review 2026-12-17 #14: with no animal here Read Sign is not offered; pressed anyway it refuses with "No fresh sign here to read."
 T.ok('a lifetime sighting is not reported as fresh local sign',said.some(t=>/No fresh (local trail|sign here)/.test(t))&&!said.some(t=>/fresh enough to follow|Gila Monster/.test(t)));
 said.length=0;const stateBefore=JSON.parse(JSON.stringify(G.state));G.useAbility('blood_trail','follow_blood');
 // The existing telemetry records attempted calls, including refusals. Every
 // other complete state field must stay byte-equal; do not hide an XP debit.
 const changed=Object.keys(G.state).filter(k=>JSON.stringify(G.state[k])!==JSON.stringify(stateBefore[k]));
 T.ok('no fleeing target changes only attempt telemetry, with no food/time/XP payment',changed.every(k=>k==='telemetry')&&said.some(t=>/No fleeing animal/.test(t)),JSON.stringify(changed));
 said.length=0;G.useAbility('animal_ken','read_beast');
 T.ok('no animal refuses a fabricated diagnosis',said.some(t=>/No animal here/.test(t))&&!said.some(t=>/hungry|sick|aggressive/.test(t)));
 G.state.codex.animalEncounters={gila_monster:1};
 s.animal={id:'gila_monster',mx:1,my:6,aware:.9,pstate:'bolt',boltedOnce:true};
 said.length=0;G.useAbility('blood_trail','follow_blood');
 T.ok('a real fleeing unknown animal gives actual southwest location without a species or wound claim',said.some(t=>/something, 3 squares southwest/.test(t))&&!said.some(t=>/Gila Monster|lung shot|blood tells/.test(t)));
 // Payment advances time; pin this prepared encounter for the next contrast.
 s.animal={id:'gila_monster',mx:7,my:4,aware:.2,pstate:'graze'};
 G.encIdentifyAnimal('gila_monster');said.length=0;G.useAbility('game_sense','read_sign');
 T.ok('a learned species is named from the current encounter',said.some(t=>/Gila Monster, 3 squares east/.test(t)));
 // Sense review 2026-12-17 #14: Read the Beast is for an animal you do not know yet (it teaches it), so the read runs on a fresh, unknown one.
 G.state.codex.animalEncounters={gila_monster:1};if(G.state.codex.animals)delete G.state.codex.animals.gila_monster;
 s.animal={id:'gila_monster',mx:7,my:4,aware:.2,pstate:'winded'};
 said.length=0;G.useAbility('animal_ken','read_beast');
 T.ok('read beast reflects actual exhaustion rather than a random condition',said.some(t=>/winded/.test(t))&&!said.some(t=>/hungry|sick/.test(t)));
 // Real native stalk: encounter age does not establish old tracks, and the
 // animal's reaction can change the range. Read the settled encounter.
 s.mx=4;s.my=4;s.animal={id:'north_american_porcupine',mx:6,my:4,aware:0,pstate:'graze',turns:100,stamina:6};
 G.learnSkill('track_read',2,'prepared stalk proof');G.encIdentifyAnimal('north_american_porcupine');
 G.genDetail=()=>Array.from({length:9},()=>Array(9).fill('grass'));
 said.length=0;const stalkKcal=s.kcal,stalkTick=s.dayTicks;G.feedbackMark();G.stalkAnimal();
 const stalkText=G.feedbackLines().map(String).join(' ');
 const range=s.animal&&Math.max(Math.abs(s.animal.mx-s.mx),Math.abs(s.animal.my-s.my));
 T.ok('stalking reports the real current range after the animal reaction',s.animal&&stalkText.includes(range+' square away now'),JSON.stringify({range,known:G.trackKnown(),stalkText}));
 T.ok('stalking does not invent footprint age or direction of travel',!/hours old|prints|heading/.test(stalkText));
 T.ok('truthful stalk narration retains the native step payment',s.kcal===stalkKcal-15&&s.dayTicks===stalkTick+1);
 s.animal=null;s.kcal=2000;
 T.ok('exploration actions do not advertise a damage multiplier',G.activatableAbilities().filter(a=>!a.combat).every(a=>!/OVERCHARGED/.test(a.desc)));
 const food={itemId:'review-meal',name:'Meal portions',units:8,kcalEach:100,kg:.1,edible:true,foodState:'preserved',spoilDay:s.day+20};
 s.inventory=[food];s.kcal=1000;const tick=s.dayTicks;
 const result=G.eatPortions(0,3);
 T.ok('selected portions consume only that exact canonical row',result.ok&&result.eaten===3&&food.units===5&&s.inventory[0]===food);
 T.ok('each native bite pays its normal time and food gain',s.kcal===1300&&s.dayTicks===tick+3);
 s.kcal=G.kcalCap()-50;const full=G.eatPortions(0,5);
 T.ok('a meal stops at full instead of consuming all selected food',full.eaten===1&&food.units===4);
 const snapshot=JSON.stringify(G.state);
 T.ok('invalid quantities are refused without state changes',!G.eatPortions(0,1.5).ok&&!G.eatPortions(0,9).ok&&JSON.stringify(G.state)===snapshot);
 food.edible=false;const unknown=JSON.stringify(G.state);
 T.ok('unknown or inedible food cannot bypass identification',!G.eatPortions(0,1).ok&&JSON.stringify(G.state)===unknown);
 food.edible=true;s.kcal=1000;G.pendingEncounter={kind:'prepared'};const pending=JSON.stringify(G.state);
 T.ok('pending encounter blocks batch eating',!G.eatPortions(0,2).ok&&JSON.stringify(G.state)===pending);G.pendingEncounter=null;
 // A body change caused by a bite must not feed the successor.
 const eat=G.eatOne;let calls=0;G.eatOne=function(idx){calls++;eat.call(this,idx);this.state.scholar={...s,inventory:[]};};
 G.eatPortions(0,3);T.ok('a body change stops the remaining bites',calls===1);
 T.done();
})().catch(e=>{console.error(e);process.exitCode=1;});
