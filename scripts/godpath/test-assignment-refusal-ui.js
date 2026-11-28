'use strict';
const assert = require('assert/strict'), {execFileSync} = require('child_process'), K = require('./lib');
const current = K.readSrc('src/js/app.js').replace(/\r\n/g, '\n');
const extract = source => {
  const match = source.match(/  function renderAssignInline\([^\n]*\)\s*\{[\s\S]*?\n  \}\n/);
  assert(match, 'Actual assignment renderer missing'); return match[0];
};
const blobs = new Map();
globalThis.localStorage = {get length(){return blobs.size;}, key:i=>[...blobs.keys()][i]??null,
  getItem:k=>blobs.get(k)??null, setItem:(k,v)=>blobs.set(k,String(v)), removeItem:k=>blobs.delete(k)};
(async () => {
  const G = await K.load({seed:7,narration:true});
  function fixture(source) {
    blobs.clear(); K.newRun(G); G.map.px=4; G.map.py=4; G.location='haven';
    const s=G.state.scholar; s.day=2; s.dayTicks=0;
    const person=G.villagePeople().find(p=>p.id!==G.villagerId); assert(person);
    // Prepared low trust and two real edible portions isolate the refusal →
    // paid deal. The full Game owns obedience, inventory, assignment and save.
    G.state.village.trust[person.id]=10;
    s.inventory=[{name:'Prepared soup',units:2,kcalEach:250,spoilDay:20,edible:true}];
    let html='',buttons=[];
    const slot={set innerHTML(value){
      html=value; buttons=[...value.matchAll(/<button\b([^>]*)>/g)].map(m=>{
        const dataset={}; for(const a of m[1].matchAll(/data-([\w-]+)="([^"]*)"/g))
          dataset[a[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=a[2];
        return {dataset};
      });
    },get innerHTML(){return html;},
    querySelector(selector){return this.querySelectorAll(selector)[0]||null;},
    querySelectorAll(selector){const key=selector.match(/data-([\w-]+)/)[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
      const value=selector.match(/="([^"]*)"/)?.[1];
      return buttons.filter(b=>key in b.dataset&&(value===undefined||b.dataset[key]===value));}
    };
    let ui; const refresh=()=>{if(ui.view().kind==='assign')ui.render(slot,ui.view());};
    ui=new Function('Game','esc','wireInlineX','inlineHead','inlineMapKey','refresh',
      'let inlineView;'+extract(source)+'return {render:renderAssignInline,view:()=>inlineView};')
      (G,String,()=>{},String,()=>'',refresh);
    const view={kind:'assign',vid:person.id,line:'',via:'in-person'};
    ui.render(slot,view);
    const task=slot.querySelectorAll('[data-task]').find(b=>b.dataset.task==='wood'); assert(task);
    return {s,person,slot,ui,task,save:()=>JSON.parse(blobs.get(G.state.runKey))};
  }
  // Same actual parent renderer fails when a real refusal re-renders without
  // its ordinary Back button. Keep this as a causal control, not a green stub.
  const parent=execFileSync('git',['show','fd602039887d6b24aa646568d068eaa499ba3b38:src/js/app.js'],{cwd:K.ROOT,encoding:'utf8',maxBuffer:8e6}).replace(/\r\n/g,'\n');
  let f=fixture(parent); assert.throws(()=>f.task.onclick(),/Cannot set properties of null/);
  f=fixture(current); const before=JSON.stringify(f.s.inventory); f.task.onclick();
  assert.equal(f.ui.view().kind,'assign'); assert.equal(f.ui.view().refused,true);
  assert.equal(f.slot.querySelector('[data-act="back"]'),null,'refusal has its own Leave it control');
  assert.equal(JSON.stringify(f.s.inventory),before,'refusing costs no food');
  assert.equal(G.assignmentFor(f.person.id),null,'no imaginary assignment');
  assert.equal(f.save().village.lastRefusal.vid,f.person.id,'actual refusal saved');
  const deal=f.slot.querySelectorAll('[data-refuse]').find(b=>b.dataset.refuse==='deal');
  const leave=f.slot.querySelectorAll('[data-refuse]').find(b=>b.dataset.refuse==='leave');
  assert.equal(typeof deal.onclick,'function','food offer wired after refusal');
  assert.equal(typeof leave.onclick,'function','Leave it wired after refusal');
  leave.onclick(); assert.equal(f.ui.view().kind,'person'); assert.equal(JSON.stringify(f.s.inventory),before);
  f=fixture(current); f.task.onclick(); f.slot.querySelectorAll('[data-refuse]').find(b=>b.dataset.refuse==='deal').onclick();
  assert.equal(f.s.inventory[0].units,1,'one actual portion paid');
  assert.equal(G.assignmentFor(f.person.id).task,'wood'); assert.equal(G.assignmentFor(f.person.id).via,'deal');
  assert.equal(f.save().scholar.inventory[0].units,1,'paid portion committed');
  assert.equal(f.save().village.assignments[f.person.id].task,'wood','assignment committed');
  assert.equal(f.ui.view().kind,'person'); assert.match(f.ui.view().result,/sealed with food/);
  f=fixture(current); f.s.inventory=[];
  f.task.onclick(); assert.equal(f.slot.querySelectorAll('[data-refuse]').some(b=>b.dataset.refuse==='deal'),false,'no invented food offer');
  assert.equal(typeof f.slot.querySelectorAll('[data-refuse]').find(b=>b.dataset.refuse==='leave').onclick,'function');
  console.log('PASS actual refusal renderer/callback → real refusal, Leave it and paid/saved assignment; parent renderer fails. Prepared trust/food is explicit.');
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
