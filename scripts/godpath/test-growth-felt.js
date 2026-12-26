#!/usr/bin/env node
// Growth is felt, not named (2026-12-24). Every gift that does more at a depth,
// by every road it can grow (pressed, its own work, a meal from the stores),
// says something when it settles, and never its name, a level or a count. A
// depth that gives nothing is not announced (the lead, 2026-12-24). At the bottom the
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
    const bad = [], silent = [], hollow = [], stuck = [], lines = new Set(); let quiet = 0;
    for (const def of gifts) for (const from of [1, 2]) {
      const r = grow(def, from, road);
      if (r.level !== from + 1) stuck.push(def.id);
      // a codex note that they understand it now is about knowing, and says so in its own words
      const said = r.said.filter(l => !/^📓/.test(l));
      const gives = G.giftDepthGives(def.id, from + 1), chose = from === 2 && G.evolutionChoicesFor(def.id).length;
      if (!said.length && (gives || chose)) silent.push(def.id);
      if (!gives && !chose) { quiet++; if (road === 'fed' ? !/can't feel it/.test(said.join(' ')) || said.length > 1 : said.length || r.bursts.length) hollow.push(def.id + ': ' + said.join(' ')); }
      for (const l of said) if (LEVEL.test(l.replace(def.name, '')) || (from === 1 && named(def, l))) bad.push(def.id + ': ' + l);
      if (r.bursts.some(b => b.slice(3).length)) bad.push(def.id + ': the burst carries words');
      if (from === 1 && said.length) lines.add(said[0]);
    }
    T.ok(road + ': growth that gives nothing is not announced', quiet > 40 && !hollow.length, quiet + ' ' + hollow.slice(0, 3).join(' / '));
    T.ok(road + ': every gift grows, and is felt where it does more', !silent.length && !stuck.length, JSON.stringify({ silent: silent.slice(0, 5), stuck: stuck.slice(0, 5) }));
    T.ok(road + ': no name, no level, no count', !bad.length, bad.slice(0, 4).join(' / '));
    T.ok(road + ': not the one line every time', lines.size >= 3, [...lines].join(' / '));
  }
  // Every place the code reads a gift's depth by hand is known to giftDepthGives.
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../../src/js'), ids = new Set(gifts.map(g => g.id)), reads = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && f !== 'app.js')) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').replace(/^\s*\/\/.*$/gm, '');
    for (const m of src.matchAll(/\b(L2|L3|level|lvl|lvlC|vLvl|abilityLevel|npcAbilityLevel|depthOf)\([^()]*'([a-z_]+)'\)/g)) if (ids.has(m[2])) reads.push(m[2]);
  }
  // (a depth can be a villager's alone: villager-magic.js GROWS_THEIRS)
  const vid = G.state.village.roster.find(x => x !== G.villagerId);
  const unknown = [...new Set(reads)].filter(id => ![2, 3].some(l => G.giftDepthGives(id, l) || G.giftDepthGives(id, l, vid)));
  T.ok('every gift whose depth the code reads counts as doing more', reads.length > 20 && !unknown.length, unknown.join(' '));
  // ...and at the right depth: the number each read is held against, on its line or by the name it was given, just below.
  const wrongDepth = []; let held = 0;
  for (const f of ['godpath.js', 'buildarounds.js']) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/).map(l => l.replace(/^\s*\/\/.*$/, ''));
    src.forEach((line, i) => { for (const m of line.matchAll(/(?:\b(\w+) = (?:[^;,]*\? )?(?:\w+\.)?|\b)(L2|L3|lvl|vLvl|lvlC|abilityLevel|npcAbilityLevel|depthOf)\((?:[\w.$]+, )*'([a-z_]+)'\)( >= ([23]))?/g)) {
      if (!ids.has(m[3])) continue;
      const depths = /^L[23]$/.test(m[2]) ? [+m[2][1]] : m[5] ? [+m[5]] : !m[1] ? [] : [...src.slice(i, i + 12).join('\n').matchAll(new RegExp('\\b' + m[1] + ' >= ([23])', 'g'))].map(x => +x[1]);
      for (const d of depths) { held++; if (!G.giftDepthGives(m[3], d)) wrongDepth.push(m[3] + ' ' + d + ' at ' + f + ':' + (i + 1)); }
    } });
  }
  T.ok('and at each depth the code holds it against', held > 25 && !wrongDepth.length, held + ' ' + wrongDepth.join(', '));
  T.ok('a gift that stays the same does not: sunlight, rain and the passenger', ['photosynthesis', 'rain_dancer', 'symbiote'].every(id => !G.giftDepthGives(id, 2) && !G.giftDepthGives(id, 3)));
  // Fear Itself asks both cries for their second depth: that depth counts for the bearer who holds both, and only then.
  const bear = (...ids) => { s.abilities = ids.map(id => ({ id, name: id, level: 1, xp: 0 })); return G.giftDepthGives('fear_aura', 2); };
  T.ok('a depth a pairing asks for counts once the bearer holds the rest of it', bear('fear_aura', 'war_cry') && !bear('fear_aura') && !bear('fear_aura', 'rain_dancer') && !G.giftDepthGives('fear_aura', 3) && (bear('fear_aura', 'war_cry'), !G.giftDepthGives('fear_aura', 2, 'someone else')), JSON.stringify([bear('fear_aura', 'war_cry'), bear('fear_aura')]));
  T.ok('one that does more, does: Green Thumb, Bloodhound, Stoke', ['green_thumb', 'bloodhound', 'stoke'].every(id => G.giftDepthGives(id, 2)));
  // A villager's growth is seen by others on the same terms.
  const v = G.state.village, who = v.roster.find(x => x !== G.villagerId), seenOf = id => { v.npcAbilities = v.npcAbilities || {}; v.npcAbilities[who] = [id]; v.npcGifts = { [who]: { [id]: { level: 1, xp: 5 } } }; const h = K.captureSays(G); let r; try { r = G.giftGrows(who, id, v.npcGifts[who][id], 1); } finally { h.restore(); } return [r, h.length]; };
  T.ok('others remark on a villager whose gift does more, and not on one whose gift does not', JSON.stringify([seenOf('green_thumb'), seenOf('photosynthesis')]) === '[[true,1],[true,0]]', JSON.stringify([seenOf('green_thumb'), seenOf('photosynthesis')]));
  // The lines as they were would be caught.
  T.ok('control: the old lines are caught', ['⬆️ Stoke deepened to L2! More.', '🍲 You feed it. Stoke deepens.', 'LEVEL UP'].every(l => LEVEL.test(l)));
  T.ok('control: an ordinary line is not', !LEVEL.test('You eat, and the fire is warm.'));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
