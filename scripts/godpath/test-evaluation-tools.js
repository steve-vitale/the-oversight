'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
if(process.argv[2]==='world'){
  (async()=>{
    const H=require('../sim-harness'),S=require('../scorecard'),C=require('../coverage-surface'),gear=require('../gear-usage-audit');
    const {Game,manifest}=await H.loadGame({seed:7,mode:'evaluation-neutrality',fullTelemetry:false});await H.setupGame(Game);
    // Reuse the canonical three wall-clock exclusions at the state root;
    // putting state inside another object would accidentally retain them.
    const hash=()=>gear.gameplayHash({state:gear.gameplayHash(Game.state),map:Game.map,fight:Game.tbfight});
    const initial=JSON.parse(JSON.stringify(Game.state)),before=hash();S.collect(Game);
    if(hash()!==before){const changes=[];function diff(a,b,p){if(JSON.stringify(a)===JSON.stringify(b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))diff(a[k],b[k],p+'.'+k)}else changes.push({path:p,before:a,after:b})}diff(initial,Game.state,'state');console.error('COLLECTOR MUTATIONS '+JSON.stringify(changes).slice(0,3000))}
    assert.equal(hash(),before,'end-state collector must not mutate an initialized world');
    const base=require('../sweep-compare').POLICY_REGISTRY.reference;
    const policy=process.argv[3]==='on'?Object.assign({},C.withCoverage(base),{setup(G,ctx){S.observeRun(G);return C.withCoverage(base).setup(G,ctx)}}):base;
    const result=await H.runDays(Game,policy,{days:8,manifest,sampleEvery:4});
    const final=hash(),facts=S.collect(Game);assert.equal(hash(),final,'final collection is read-only');
    console.log('@@EVAL@@'+JSON.stringify({hash:hash(),random:Math.random(),result,observed:facts.observed}));
  })().catch(e=>{console.error(e.stack);process.exitCode=1});
}else (async()=>{
  const S=require('../scorecard'),E=require('../evaluate'),B=require('../balance-panel');
  for(const spec of ['5-3','1,1','1-2,2','9007199254740992',''])assert.throws(()=>S.parseSeeds(spec));
  assert.throws(()=>B.validateArguments(['--jobs','8']),/use --par/);assert.throws(()=>B.validateArguments(['--days']),/missing/);
  const registry=E.registry.suites;
  const screen=S.parseSeeds(registry['balance-screen'].seeds),holdout=S.parseSeeds(registry['balance-holdout'].seeds);
  assert.equal(screen.length,16);assert.equal(holdout.length,64);assert(!screen.some(s=>holdout.includes(s)));
  const registered=require('../sweep-compare').POLICY_REGISTRY;
  for(const [id,suite]of Object.entries(registry)){assert(suite.question&&suite.cannotEstablish);for(const p of suite.policies||[])assert(registered[p],id+': '+p)}
  assert.equal(E.plan('human-journey').automated,false);assert.equal(E.plan('phone-frame').automated,false);
  assert(!S.TARGETS.abilitiesHeldPerRun);assert(S.TARGETS.abilitiesUsedPerRun);
  const known={policy:'reference',won:0,endReason:'survived',gameDays:150,extra:{gods:[],promises:{kept:2,broken:1}}};
  assert.equal(S.summarize([known,{...known,extra:{}}]).metrics.promisesKeptPerRun,2);
  assert.equal(S.summarize([known,{...known,extra:{}}]).verdicts.godsSeen,'unknown');
  assert.equal(S.summarize([known]).scope.godDiversitySufficient,false);
  // Truthy refusals/unknown contracts never become accepted actions.
  const fake={useAbility:r=>r,tele(){},state:{scholar:{}}};S.observeRun(fake);
  fake.useAbility({message:'refused'});fake.useAbility({ok:false});fake.useAbility(false);fake.useAbility(true);fake.useAbility({ok:true});
  const obs=S.collect(fake).observed;assert.equal(obs.abilityUses,2);assert.equal(obs.abilityAttempts,5);assert.equal(obs.abilityRefusals,2);assert.equal(obs.abilityUnknownResults,1);
  // Real operating-system children: timeout and corrupt case output are
  // missing observations, never silently omitted wins/losses.
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'oversight-runner-proof-')),script=path.join(tmp,'child.js');
  fs.writeFileSync(script,"const fs=require('fs'),p=process.env.POLICIES;if(p==='hang')setInterval(()=>{},1000);else fs.writeFileSync(process.env.EVAL_CHILD,JSON.stringify([{policy:p,seed:p==='bad'?999:+process.env.SEEDS}]));");
  const result=await require('../lib/campaign-runner').runCases({script,childVariable:'EVAL_CHILD',seeds:[7],policies:['good','bad','hang'],days:1,jobs:3,timeoutSeconds:2,registry:{good:{},bad:{},hang:{}}});
  assert.equal(result.requestedCases,3);assert.equal(result.completedCases,1);assert.equal(result.ledger.length,3);assert(result.failures.some(f=>f.status==='timeout'));assert(result.failures.some(f=>f.status==='invalid_output'));assert(fs.existsSync(result.rawDirectory));
  await assert.rejects(()=>require('../lib/campaign-runner').runCases({script,childVariable:'EVAL_CHILD',seeds:[7],policies:['typo'],days:1,jobs:1,timeoutSeconds:2,registry:{}}),/Unknown campaign policy/);
  const worlds=['off','on'].map(mode=>{const r=cp.spawnSync(process.execPath,[__filename,'world',mode],{encoding:'utf8',timeout:120000,maxBuffer:10e6});assert.equal(r.status,0,r.stdout+r.stderr);return JSON.parse(r.stdout.split('@@EVAL@@').pop())});
  assert.deepEqual(worlds[0].result,worlds[1].result,'complete shared-harness result unchanged by combined observers');
  assert.equal(worlds[0].hash,worlds[1].hash);assert.equal(worlds[0].random,worlds[1].random);assert.equal(worlds[0].observed,null);assert(worlds[1].observed.abilityAttempts>=0);
  console.log('\nPASS suite questions/cohorts, honest missing denominators, real timeout/corrupt-output refusal, and fresh-process complete-state/RNG/result neutrality.');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
