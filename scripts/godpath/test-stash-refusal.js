'use strict';
// THE STASH SAYS WHAT IT REFUSES (w11 2026-12-18, from w13's busy-work
// audit): the pack offered "Stash" for every material, and donateMaterial
// returned null without a word for a material the stash has no home for
// (bone, feather, antler, shell, quill, tusk from butchering). A press that
// does nothing is busy work ("Decisions, not chores."). Proven on the live
// runtime, each claim beside a control:
//  1. isStashableMaterial knows the stash's materials and refuses the rest;
//  2. donating one of the rest says why and changes nothing (pack, stash);
//     the control, wood, is stashed and is not refused;
//  3. the pack row offers Stash only for a stashable material (app.js is not
//     loaded in node: its row template is read for the guard).
const fs = require('fs'), path = require('path');
const K = require('./lib'), T = K.reporter('stash-refusal');

(async () => {
  const G = await K.load({ seed: 20261219 });
  K.newRun(G);
  const s = G.state.scholar;
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  T.ok('the bearer can reach the hall stash', !(G.havenStoresAccess && G.havenStoresAccess() === 'none'), G.havenStoresAccess && G.havenStoresAccess());

  // 1. What the stash keeps.
  const kept = ['wood', 'branch', 'stone', 'fiber', 'hide', 'bark'];
  const refused = ['bone', 'feather', 'antler', 'shell', 'quill', 'tusk'];
  T.ok('the stash keeps its building materials', kept.every(m => G.isStashableMaterial(m)), kept.filter(m => !G.isStashableMaterial(m)));
  T.ok('butchering\'s other materials have no home in the stash', refused.every(m => !G.isStashableMaterial(m)), refused.filter(m => G.isStashableMaterial(m)));
  T.ok('nothing and a prototype key are not materials', !G.isStashableMaterial('') && !G.isStashableMaterial('constructor'));

  // 2. Donating bone: refused aloud, nothing moves.
  s.inventory.push({ material: 'bone', units: 3, name: 'Bones', kcalEach: 0, spoilDay: 9999, kg: 0.2 });
  const st = G.stashState();
  const boneBefore = s.inventory.filter(i => i.material === 'bone').reduce((t, i) => t + i.units, 0);
  const ticks0 = s.dayTicks;
  heard.length = 0;
  const r = G.donateMaterial('bone', 3);
  const boneAfter = s.inventory.filter(i => i.material === 'bone').reduce((t, i) => t + i.units, 0);
  T.ok('donating bone is refused', r === null, r);
  const said = heard.join(' | ');
  T.ok('the refusal is said, naming the material and where the stash stands', /Bone has no place there/.test(said) && /The stash keeps building stuff: wood logs/.test(said), said);
  T.ok('the bones stay in the pack, none in the stash, no time spent', boneAfter === boneBefore && !(st.materials || {}).bone && s.dayTicks === ticks0, { boneBefore, boneAfter, stash: st.materials, ticks0, ticks: s.dayTicks });

  // Control: wood is stashed, and nothing is refused.
  s.inventory.push({ itemId: 'wood', id: 'wood', material: 'wood', name: 'Wood log', units: 2, kcalEach: 0, kg: 2.0, unit: 'log' });
  const woodBefore = (st.materials || {}).wood || 0;
  heard.length = 0;
  const rw = G.donateMaterial('wood', 2);
  T.ok('control: wood goes into the stash', rw !== null && (G.stashState().materials.wood || 0) === woodBefore + 2, { rw: !!rw, wood: G.stashState().materials.wood });
  T.ok('control: no refusal is said for wood', !/no place there/.test(heard.join(' | ')), heard);

  // 3. The pack row (app.js, DOM only): Stash is offered only for a stashable material.
  const app = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'js', 'app.js'), 'utf8');
  const row = app.split('\n').find(l => l.includes('data-stashmat="${idx}"')) || '';
  T.ok('the pack row\'s Stash press is guarded by isStashableMaterial', /i\.material && \(!Game\.isStashableMaterial \|\| Game\.isStashableMaterial\(i\.material\)\) \? ` <button class="btn ghost sm" data-stashmat=/.test(row), row.slice(row.indexOf('data-stashmat') - 160, row.indexOf('data-stashmat') + 40));

  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
