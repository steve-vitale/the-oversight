#!/usr/bin/env node
// test-spoil-speed.js: food still inside its own day is good whoever keeps
// it, so isSpoiled works out nobody's keeping for it (food.js isSpoiled,
// villager-learning.js). It is speed only: the answers must be the old ones,
// written out below and asked beside the real one, for food days before and
// after its day, in Haven's pantry and in the bearer's pack, with nobody, a
// villager, a better villager and the bearer preserving, home and away.
// Real game (sim-harness). PREPARED: who preserves, who is home, the food.
// Usage: node scripts/godpath/test-spoil-speed.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, '..', 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, v = G.state.village, codex = G.state.codex.skills = G.state.codex.skills || {};
  const [a, b] = v.roster.filter(id => id !== G.villagerId && G.vpOf(id) && !G.vpOf(id).dead);
  s.day = 20;
  const keeps = (id, lvl) => {
    v.npcSkills = v.npcSkills || {}; v.npcSkillLv = v.npcSkillLv || {};
    const had = (v.npcSkills[id] || []).filter(x => x !== 'preserve_food');
    v.npcSkills[id] = lvl ? had.concat('preserve_food') : had;
    (v.npcSkillLv[id] = v.npcSkillLv[id] || {}).preserve_food = lvl || 0;
  };
  // The old rule: whoever keeps it is worked out first, whatever the food.
  const old = (it, inPantry) => it.spoilDay != null && it.spoilDay + (inPantry ? G.havenPreserver().days : G.spoilBonusDays()) <= s.day;
  const scenes = {
    'nobody preserves': () => {},
    'a villager preserves': () => keeps(a, 1),
    'a better one beside them': () => { keeps(a, 1); keeps(b, 3); },
    'both are away': () => { keeps(a, 1); keeps(b, 3); v.away = { [a]: true, [b]: true }; },
    'the bearer preserves, at Haven': () => { codex.preserve_food = { level: 2, learnedDay: 1, via: 'test' }; },
    'the bearer preserves, out': () => { codex.preserve_food = { level: 2, learnedDay: 1, via: 'test' }; G.map.px = ((v.px ?? 4) + 2) % 9; },
  };
  let kept = 0, turned = 0;
  for (const [name, set] of Object.entries(scenes)) {
    for (const id of v.roster) if (id !== G.villagerId) keeps(id, 0);
    delete codex.preserve_food; v.away = {}; G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; set();
    const food = [-9, -4, -3, -2, -1, 0, 1, 2, 9].map(d => ({ name: 'Meat ' + d, kcalEach: 300, units: 1, spoilDay: s.day + d }))
      .concat({ name: 'Tin', kcalEach: 300, units: 1 }, { name: 'Salt', kcalEach: 0, units: 1, spoilDay: null });
    const bad = [];
    for (const inPantry of [true, false]) {
      v.pantry = inPantry ? food : [];
      for (const it of food) {
        const want = old(it, inPantry), got = G.isSpoiled(it);
        if (got !== want) bad.push(`${it.name} ${inPantry ? 'pantry' : 'pack'} ${got} for ${want}`);
        if (want) turned++; else if (it.spoilDay <= s.day) kept++;
      }
    }
    ok(`${name}: every answer is the old one`, !bad.length, bad.join('; '));
  }
  ok('the scenes hold both kinds past its day: kept, and turned', kept > 0 && turned > 0, `${kept} kept, ${turned} turned`);

  // What it saves: nobody's keeping is worked out for good food.
  let asked = 0;
  const count = n => { const f = G[n]; G[n] = function () { asked++; return f.apply(this, arguments); }; };
  count('havenPreserver'); count('spoilBonusDays');
  const good = { name: 'Fresh', kcalEach: 300, units: 1, spoilDay: s.day + 1 }, past = { name: 'Past', kcalEach: 300, units: 1, spoilDay: s.day };
  v.pantry = [good, past];
  ok('good food in the pantry: nobody\'s keeping is worked out', G.isSpoiled(good) === false && asked === 0, String(asked));
  v.pantry = [past];
  ok('good food in the pack: nor there', G.isSpoiled(good) === false && asked === 0, String(asked));
  G.isSpoiled(past);
  ok('control: food at its day does ask', asked > 0, String(asked));

  // The shortcut holds only while keeping never takes days away.
  const fs = require('fs'), dir = path.join(__dirname, '..', '..', 'src', 'data'), mods = [];
  const walk = (o, f) => { if (!o || typeof o !== 'object') return; if (o.target === 'food.spoilage_days') mods.push([f, o.op, o.value]); for (const k of Object.keys(o)) walk(o[k], f); };
  for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) walk(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), f);
  ok('no authored shelf life takes days away', mods.length >= 3 && mods.every(([, op, val]) => op === 'multiply' ? val >= 0 : op === 'add' && val >= 0), JSON.stringify(mods));
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
