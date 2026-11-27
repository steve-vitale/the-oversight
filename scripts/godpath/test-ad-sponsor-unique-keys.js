'use strict';
const assert=require('assert/strict'),cp=require('child_process'),fs=require('fs'),K=require('./lib');
if(!process.argv[2]){
  for(const mode of ['fixed','legacy']){
    const r=cp.spawnSync(process.execPath,[__filename,mode],{encoding:'utf8',timeout:30000});
    if(mode==='fixed'){assert.equal(r.status,0,r.stdout+r.stderr);process.stdout.write(r.stdout);}
    else{assert.notEqual(r.status,0,'original allocation must fail');assert(r.stderr.includes('distinct sponsor identities'),r.stderr);console.log('PASS original host-local allocation reproduces duplicate-identity failure.');}
  }
}else (async()=>{
  const read=fs.readFileSync;let replaced=0;
  if(process.argv[2]==='legacy')fs.readFileSync=function(file,...args){const result=read.call(this,file,...args);if(String(file).endsWith('sigW3c.js')){const text=result.toString(),before=text.replace(/    while \(f\.fighters\.some\(function \(fighter\) \{ return fighter\.key === skey; \}\)\) \{[\s\S]*?\n    \}/,'');assert.notEqual(before,text);replaced++;return args[0]==='utf8'?before:Buffer.from(before);}return result;};
  let G;try{G=await K.load({seed:190499});}finally{fs.readFileSync=read;}
  if(process.argv[2]==='legacy')assert.equal(replaced,1);
  K.newRun(G);const first=K.fight(G,'ad_break',{hp:9000});assert(first);const f=G.tbfight;
  // Prepared two real ad-break hosts, matching the natural pack encounter.
  const second={...first,key:'m_packmate',mx:7,my:6,adCount:0,adActive:null,adSponsorKey:null,adCd:1};f.fighters.push(second);f.order.push(second.key);
  first.adCd=1;first.adActive=null;first.adCount=0;G.tbMonsterTurn(first);G.tbMonsterTurn(second);
  const helpers=f.fighters.filter(x=>x.mdef?.id==='ad_sponsor');assert.equal(helpers.length,2);assert.equal(new Set(helpers.map(x=>x.key)).size,2,'distinct sponsor identities across hosts');
  assert.equal(G.tbFighter(first.adSponsorKey),helpers[0]);assert.equal(G.tbFighter(second.adSponsorKey),helpers[1]);
  G.tbDamage(helpers[0].key,999,'strike','p',{undodgeable:true});assert(!helpers[0].alive);assert(helpers[1].alive);
  G.tbDamage(helpers[1].key,1,'strike','p',{undodgeable:true});assert.equal(helpers[1].hp,39,'second living helper is independently targetable after the first dies');
  // A new host counter may collide with corpses as well as living helpers.
  second.adActive=null;second.adCd=1;second.adCount=0;G.tbMonsterTurn(second);
  assert.equal(new Set(f.fighters.map(x=>x.key)).size,f.fighters.length,'new summons never reuse any retained fighter key');
  assert.equal(new Set(f.order).size,f.order.length);
  for(const fighter of f.fighters.filter(x=>x.kind==='monster'&&x.alive&&!x.fled))G.tbDamage(fighter.key,99999,'strike','p',{undodgeable:true});
  G.tbEndCheck();assert(!G.tbfight||G.tbfight.over,'all real enemies can die and the fight ends');assert.equal(f.result,'won');
  console.log('PASS independent living/dead sponsor targets, collision after counter reset, unique turn order and actual combat victory.');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
