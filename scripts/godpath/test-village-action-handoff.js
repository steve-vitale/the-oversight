'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),assert=require('assert/strict'),K=require('./lib');
async function scenario(old){
 const blobs=new Map();let writes=0;
 globalThis.localStorage={get length(){return blobs.size;},key:i=>[...blobs.keys()][i]??null,getItem:k=>blobs.get(k)??null,removeItem:k=>blobs.delete(k),setItem(k,v){blobs.set(k,String(v));if(k.startsWith('scattering-save-v1-'))writes++;}};
 const G=await K.load({seed:7,narration:true});K.newRun(G);
 const src=(old?cp.execFileSync('git',['show','f99c6249095e842b3ca7d14022958f085fba2bac:src/js/app.js'],{cwd:K.ROOT,encoding:'utf8',maxBuffer:5e6}):fs.readFileSync(path.join(K.ROOT,'src/js/app.js'),'utf8')).replace(/\r\n/g,'\n');
 const extract=name=>{const m=src.match(new RegExp('  function '+name+'\\([^\\n]*\\) \\{[\\s\\S]*?\\n  \\}\\n'));assert(m,'Missing actual '+name);return m[0];};
 const run=new Function('Game','refresh','showFieldActionFeedback',extract('packActionFeedback')+extract('runCellAction')+'return runCellAction;')(G,()=>{},()=>{});
 const v=G.state.otherVillages[0],s=G.state.scholar;G.map.px=v.x;G.map.py=v.y;v.day=s.day;
 v.commons={strainUs:10,strainThem:10,tension:80,deal:null,depleteMult:1,strainTiles:[],rumorStage:0};v.commonsTalkOpen=false;v.trust=25;
 G.state.village.pantry=[{name:'Prepared communal food',units:30,kcalEach:100,foodKind:'plant',foodState:'ready',edible:true,spoilDay:9999}];
 G.save();const actor=JSON.stringify(s),before=writes;
 const resources=()=>({day:s.day,ticks:s.dayTicks,kcal:s.kcal,health:s.health,hydration:s.hydration});
 const priceBefore=resources();
 run(()=>G.villageTerritory(v.id));
 const opened=JSON.parse(blobs.get(G.state.runKey)).otherVillages.find(o=>o.id===v.id);
 const openDurable=opened.commonsTalkOpen===true&&writes>before;
 assert.equal(JSON.stringify(s),actor,'opening this real menu costs no actor time or resources');
 run(()=>G.villageDeal(v.id,'tribute'));
 const saved=JSON.parse(blobs.get(G.state.runKey)),paid=saved.otherVillages.find(o=>o.id===v.id);
 const tributeDurable=paid.commons.deal==='tribute'&&paid.commons.depleteMult===0.5&&paid.commons.tension===55&&paid.trust===33&&G.pantryKcalLive(saved.village)===1000;
 run(()=>G.villageDeal(v.id,'leave'));
 const left=JSON.parse(blobs.get(G.state.runKey)).otherVillages.find(o=>o.id===v.id);
 const leaveDurable=left.commons.tension===v.commons.tension&&left.commons.tension===60;
 if(old){console.log('HISTORICAL '+JSON.stringify({openDurable,tributeDurable,leaveDurable}));assert(!openDurable&&tributeDurable&&!leaveDurable,'old boundary misses opening/leaving; existing paid-transfer checkpoint stays credited');return;}
 assert(openDurable,'real village-only menu must already be committed');assert(tributeDurable,'actual paid agreement, trust, pressure and pantry must be committed together');
 assert(leaveDurable,'the actual leave consequence must also be committed');
 assert.deepEqual(resources(),priceBefore,'the real tribute and leave have no invented body/time price; earned social progression remains real');
 const stages=G.stageBeatsState();stages.stages.arc2={day:s.day,choice:'open'};G.save();
 run(()=>G.answerStageChoice('arc2','keepgate'));
 const gate=JSON.parse(blobs.get(G.state.runKey)).stageBeats;
 assert.equal(gate.stages.arc2.choice,'keepgate','free gate choice at the state root must already be committed');
 assert(gate.effects.some(e=>e.stage==='arc2'&&e.kind==='roam'&&e.delta===-1),'actual gate pressure effect must be saved with the answer');
 v.commons.deal=null;v.commonsTalkOpen=true;G.state.village.pantry=[];
 const refusalWrites=writes;run(()=>G.villageDeal(v.id,'tribute'));
 assert.equal(writes,refusalWrites,'unchanged underfunded offer must not checkpoint solely because the action returned true');
 assert.equal(v.commons.deal,null);assert.equal(v.commonsTalkOpen,true);assert.equal(G.pantryKcalLive(G.state.village),0);
 const quote=new Function('Game',extract('villageActionQuote')+'return villageActionQuote;')(G);
 G.state.village.pantry=[{name:'Whole portions',units:5,kcalEach:513,spoilDay:9999}];
 const quoteState=JSON.stringify(G.state),random=Math.random;let randomCalls=0;
 try{Math.random=()=>{randomCalls++;return random();};assert.equal(quote({id:'deal_tribute'}),2052);}finally{Math.random=random;}
 assert.equal(JSON.stringify(G.state),quoteState,'actual whole-portion quote cannot mutate the world');assert.equal(randomCalls,0,'quote cannot advance RNG');
 run(()=>G.villageDeal(v.id,'tribute'));assert.equal(G.pantryKcalLive(G.state.village),513,'actual payment must equal the quoted four whole portions');
 console.log('PASS actual village-only opening and 2000-kcal agreement commit together; real underfunded refusal adds no checkpoint.');
}
(async()=>{
 if(process.argv.includes('--historical'))return scenario(true);
 const old=cp.spawnSync(process.execPath,[__filename,'--historical'],{cwd:K.ROOT,encoding:'utf8',timeout:120000,maxBuffer:2e6});
 assert.equal(old.status,0,old.stdout+old.stderr);assert.match(old.stdout,/"openDurable":false,"tributeDurable":true,"leaveDurable":false/);process.stdout.write(old.stdout);
 await scenario(false);
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
