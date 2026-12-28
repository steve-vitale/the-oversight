#!/usr/bin/env node
// test-table-back-rows.js (world lane 2026-12-28, C13): the classic Haven
// panel's "Back someone for the Table" block said why each villager has a
// claim (table.js villagerAscensionScore notes) and showed a shield already
// given as "(shielded)" with no button. The play loop's back rows at the
// fire (havenLife.js havenGatherings) now say the same: the reasons that set
// one apart, in words (never the score or a count), and a given shield as a
// line, not a press.
// Real game (sim-harness).
// PREPARED: the Table set (tablePreview stubbed to a preview); one resident
// trusted past 30 by the village (a note the score gives in words) and given
// one System gift (a note it gives as a count).
// Usage: node scripts/test-table-back-rows.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const rows = () => G.havenGatherings().filter(r => /^back:/.test(r.id));
  ok('control: no Table, no back rows', rows().length === 0);
  G.tablePreview = () => ({ seat: 'lesser', doors: [], ready: false });
  const v = G.state.village;
  v.trust = v.trust || {};
  const others = v.roster.filter(id => id !== G.villagerId);
  for (const id of others) v.trust[id] = 0;
  const vid = others[0];
  v.trust[vid] = 40;
  // PREPARED: they hold one System gift (a count the score notes in digits).
  const rec = G.data.villagers.find(x => x.id === vid);
  rec.abilities = (rec.abilities || []).concat(['test_gift']);
  const sc = G.villagerAscensionScore(vid);
  ok('scene: the village trusting them is a note of their claim', (sc.notes || []).includes('the village trusts them'), JSON.stringify(sc));
  let r = rows();
  const teach = r.find(x => x.id === 'back:teach:' + vid);
  ok('their teach row says why they have a claim, in words', !!teach && /^The village trusts them\b/.test(teach.sub), JSON.stringify(teach));
  ok('never the score or a count', r.every(x => !/\d/.test(x.sub || '')), JSON.stringify(r.map(x => [x.label, x.sub])));
  const notesOf = id => (G.villagerAscensionScore(id).notes || []);
  const teachIds = r.filter(x => /^back:teach:/.test(x.id)).map(x => x.id.split(':')[2]);
  const sharedNotes = notesOf(teachIds[0]).filter(n => teachIds.every(id => notesOf(id).includes(n)));
  ok('a reason all of them share is not said (it sets nobody apart)', !sharedNotes.length || r.every(x => !sharedNotes.some(n => (x.sub || '').toLowerCase().includes(n))), JSON.stringify({ sharedNotes, subs: r.map(x => x.sub) }));
  const plain = r.find(x => /^back:teach:/.test(x.id) && x.id !== 'back:teach:' + vid && !notesOf(x.id.split(':')[2]).filter(n => !/\d/.test(n) && !sharedNotes.includes(n)).length);
  ok('control: someone with no reason has only the door line', !plain || plain.sub === 'The god needs someone to build the door', JSON.stringify(plain));
  const sh0 = r.find(x => x.id === 'back:shield:' + vid);
  ok('control: before a shield, the shield row can be pressed', !!sh0 && sh0.ok === true, JSON.stringify(sh0));
  const heard = []; const say0 = G.say; G.say = function (t) { heard.push(String(t)); return say0.apply(this, arguments); };
  const known = G.nameKnown(vid), full = G.data.villagers.find(x => x.id === vid).name;
  await quietLog(() => G.havenGatherDo('back:shield:' + vid));
  G.say = say0;
  ok('the shield is said as the bearer knows them, never a name not yet learned', known || (heard.some(l => /is shielded now/.test(l)) && !heard.some(l => l.includes(full))), JSON.stringify({ known, full, heard }));
  r = rows();
  const sh = r.find(x => x.id === 'back:shield:' + vid);
  ok('a shield given: said as a line, not offered again', !!sh && sh.ok === false && /is shielded$/.test(sh.label), JSON.stringify(sh));
  ok('scene: the shield is real (village.shielded)', !!(v.shielded || {})[vid]);
  console.log(`\ntest-table-back-rows: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
