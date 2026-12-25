#!/usr/bin/env node
// Growth is felt, not named (2026-12-24). Every gift, by every road it can
// grow (pressed, its own work, a meal from the stores), says something when
// it settles, and never its name, a level or a count. At the bottom the
// bearer chooses what it becomes: that may name the gift, never a level.
// The cards are swept on a phone page: screen-truth/w-quiet-gift.js.
// Usage: node scripts/godpath/test-growth-felt.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('growth-felt');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 9;
const LEVEL = /\bL\s?[123]\b|\blevel|deepen|\bXP\b|\bmaster(y|ed)\b|\brank\b|[⬆]|\d/i;

(async () => {
  const G = await K.load({ seed });
  K.newRun(G); G.state.systemArrived = true;
  G.state.village.fedDay = {};
  const s = G.state.scholar, gifts = G.data.abilities.filter(a => !G.isSkillLane(a.id));
  const grow = (def, from, road) => {
    const ab = { id: def.id, name: def.name, level: from, xp: from === 1 ? 5 : 11 };
    s.abilities = [ab]; s.backgroundAbilities = []; s.pendingEvolution = null; s.evolutionChoices = []; s.evolutionDeferred = false; s.activeSynergies = [];
    const h = K.captureSays(G), bursts = [], d = G.drama; G.drama = function (k, ...a) { bursts.push([k, ...a]); };
    const gate = G.feedGate, draw = G.pantryDraw;
    try {
      if (road === 'pressed') G.gainAbilityXP(def.id, 1);
      else if (road === 'work') G.bearerGiftGrows(ab);
      else { G.feedGate = () => ({ ok: true, room: 1e9, from: 'pantry' }); G.pantryDraw = (v, n) => ({ taken: n, items: [] }); G.feedIt('player', def.id); }
    } finally { h.restore(); G.drama = d; G.feedGate = gate; G.pantryDraw = draw; }
    return { said: h.slice(), level: ab.level, bursts: bursts.filter(b => b[0] === 'levelUp') };
  };
  const named = (def, l) => l.toLowerCase().includes(def.name.toLowerCase());
  for (const road of ['pressed', 'work', 'fed']) {
    const bad = [], silent = [], stuck = [], lines = new Set();
    for (const def of gifts) for (const from of [1, 2]) {
      const r = grow(def, from, road);
      if (r.level !== from + 1) stuck.push(def.id);
      // a codex note that they understand it now is about knowing, and says so in its own words
      const said = r.said.filter(l => !/^📓/.test(l));
      if (!said.length) silent.push(def.id);
      for (const l of said) if (LEVEL.test(l.replace(def.name, '')) || (from === 1 && named(def, l))) bad.push(def.id + ': ' + l);
      if (r.bursts.some(b => b.slice(3).length)) bad.push(def.id + ': the burst carries words');
      if (from === 1 && said.length) lines.add(said[0]);
    }
    T.ok(road + ': every gift grows and is felt', !silent.length && !stuck.length, JSON.stringify({ silent: silent.slice(0, 5), stuck: stuck.slice(0, 5) }));
    T.ok(road + ': no name, no level, no count', !bad.length, bad.slice(0, 4).join(' / '));
    T.ok(road + ': not the one line every time', lines.size >= 3, [...lines].join(' / '));
  }
  // The lines as they were would be caught.
  T.ok('control: the old lines are caught', ['⬆️ Stoke deepened to L2! More.', '🍲 You feed it. Stoke deepens.', 'LEVEL UP'].every(l => LEVEL.test(l)));
  T.ok('control: an ordinary line is not', !LEVEL.test('You eat, and the fire is warm.'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
