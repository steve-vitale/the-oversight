'use strict';
const assert=require('assert/strict'),K=require('./lib');
const source=K.readSrc('src/js/app.js').replace(/\r\n/g,'\n');
const extract=name=>{const m=source.match(new RegExp('  function '+name+'\\([^\\n]*\\)\\s*\\{[\\s\\S]*?\\n  \\}\\n'));assert(m,'Missing actual '+name);return m[0];};
const blobs=new Map();globalThis.localStorage={get length(){return blobs.size;},key:i=>[...blobs.keys()][i]??null,getItem:k=>blobs.get(k)??null,setItem:(k,v)=>blobs.set(k,String(v)),removeItem:k=>blobs.delete(k)};
(async()=>{
 const G=await K.load({seed:7,narration:true});
 const functions=['evolutionOffer','renderEvolutionOffer','wireEvolutionOffer','packActionFeedback'].map(extract).join('\n');
 function fixture(){
  blobs.clear();K.newRun(G);const s=G.state.scholar;s.dayTicks=0;s.day=2;s.insideHaven=false;G.map.px=4;G.map.py=4;G.location='haven';G.dayPart=0;G.tbfight=null;
  // Declared prepared mastery; actual family staging, UI functions, choice,
  // modifiers and saver run unchanged. Natural attainment is browser evidence.
  s.abilities=[];K.giveAbility(G,'green_thumb',{level:3});G.stageEvolution(s.abilities[0]);
  const view={},ui=new Function('Game','esc','refresh','inlineMapKey','inlineView',functions+'return {offer:evolutionOffer,html:renderEvolutionOffer,wire:wireEvolutionOffer};')(G,String,()=>{},()=>'',view);
  const html=ui.html(),buttons=[...html.matchAll(/data-evolution-choice="([^"]+)"/g)].map(m=>({dataset:{evolutionChoice:m[1]}}));
  ui.wire({querySelectorAll:()=>buttons},view);assert.equal(G.save(),true);
  return{s,view,ui,buttons,pick:id=>{const b=buttons.find(b=>b.dataset.evolutionChoice===id);assert(b,'Missing actual rendered choice '+id);b.onclick();},saved:()=>JSON.parse(blobs.get(G.state.runKey))};
 }
 let f=fixture();const names=f.s.evolutionChoices.map(c=>c.name);assert(names.every(n=>f.ui.html().includes(n)),'render only actual earned choices');
 assert.equal(f.buttons.length,f.s.evolutionChoices.length+1,'real choices plus Not yet');
 let kcal=f.s.kcal,ticks=f.s.dayTicks;f.pick('defer');assert.equal(f.s.evolutionDeferred,true);assert.equal(f.saved().scholar.evolutionDeferred,true,'deferral immediately committed');assert(f.ui.offer(),'deferring keeps the actual choice reachable');assert.equal(f.s.kcal,kcal);assert.equal(f.s.dayTicks,ticks);
 const yieldBefore=G.modTarget('forage.yield',1),gardenBefore=G.gardenMagicPlan();f.pick('system_utility__sovereign');
 const evolved=f.s.abilities.find(a=>a.id==='system_utility__sovereign');assert(evolved);assert.equal(evolved.evolvedFrom,'green_thumb');assert.equal(G.abilityLevel('green_thumb'),3,'evolution retains root mastery');assert(G.modTarget('forage.yield',1)>yieldBefore,'actual evolved forage modifier changes the held build');
 assert.deepEqual(f.saved().scholar.abilities,f.s.abilities,'real choice immediately committed');assert.equal(f.saved().scholar.pendingEvolution,null);assert.equal(f.s.kcal,kcal);assert.equal(f.s.dayTicks,ticks);
 assert.deepEqual(G.gardenMagicPlan(),gardenBefore,'evolving keeps the actual mastered cultivation plan');
 const after=JSON.stringify(f.s);f.pick('system_utility__sovereign');assert.equal(JSON.stringify(f.s),after,'repeated old control cannot grant or spend again');
 const plot={};G.tileAt(4,4).plots=[plot];G.gardenPlant(plot,'jewelweed',f.s.day);f.s.kcal=2000;
 assert.equal(G.cultivateGarden(),true,'evolved actual action still dispatches through useAbility');assert.equal(f.s.kcal,1800);assert.equal(f.s.dayTicks,16);assert.equal(plot.magicGrowth,gardenBefore.growth,'same mastered growth at same price/time');
 const resident=G.villagePeople().find(p=>p.id!==G.villagerId);assert(resident,'actual living resident needed for prepared parity');G.state.village.npcAbilities=G.state.village.npcAbilities||{};G.state.village.npcAbilities[resident.id]=[JSON.parse(JSON.stringify(evolved))];assert.deepEqual(G.gardenMagicPlan(resident.id),gardenBefore,'a resident retains their own evolved cultivation too');
 for(const changed of ['actor','root','choices','fight','ended']){
  f=fixture();if(changed==='actor')G.state.scholar={...f.s};if(changed==='root')f.s.pendingEvolution='long_table';if(changed==='choices')f.s.evolutionChoices=f.s.evolutionChoices.slice(1);if(changed==='fight')G.tbfight={};if(changed==='ended')G.over=true;
  const before=JSON.stringify(G.state.scholar),stored=blobs.get(G.state.runKey);f.pick('system_utility__sovereign');
  assert.equal(JSON.stringify(G.state.scholar),before,changed+': stale choice changes no bearer');assert.equal(blobs.get(G.state.runKey),stored,changed+': no false checkpoint');assert.match(f.view.result,/choice changed/);
  G.tbfight=null;G.over=false;
 }
 f=fixture();f.s.pendingEvolution=null;assert.equal(f.ui.html(),'','no invented offer');
 console.log('PASS actual earned-choice renderer/callback → real evolution, held effect and durable save; defer, repeat and five changed-context guards. Prepared mastery is explicit.');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
