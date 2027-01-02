// test-forage-work.js: WORKING A PLACE'S GREEN IS ONE DECISION
// (decisions-not-grind 2026-12-17; w13's audit: away, the same place's
// patches were pressed one after another until the place was empty, about
// 0.85 presses a day. Steve: "We want the player making decisions, not just
// grinding out resources constantly.").
// Claims, on the real engine (fieldChoices / fieldDo / doAction forage):
//   1. with two or more safe patches, the place offers "Work the ground
//      until <next part>", and its promise says how many patches: the
//      smaller of what the time allows and what the ground holds (blind
//      study 1, G1)
//   2. one press sweeps patch after patch, best first, until the safe
//      green is gone: every plant cell is picked (regrowing), the pack
//      fills, and the clock moves a sweep's time per patch
//   3. time sets the yield: near the end of a day part it stops when the
//      part turns, leaving green unpicked; the longer stay (until the part
//      after) works on and takes more
//   1b. two lengths are offered: until the next part, or the one after
//   4. ground with something you know to avoid is left alone
//   5. one safe patch: no "work" choice (it would be one press anyway)
//   6. not while something else holds you (an encounter): refused, and an
//      encounter that comes up mid-work stops it there
//   7. what to take (Steve's Q5 (c), 2026-12-18): where the safe ground holds
//      both greens you know and greens you don't, each stay has a second
//      card, known greens only; it takes only what you know is food and
//      leaves the unfamiliar standing, even inside a patch; where it is all
//      known (or all unknown) there is no second card
//   8. the whole stay shows its whole tradeoff (w13's busy-work audit,
//      2026-12-18: the known card said what it leaves, the whole stay did not
//      say it takes the unfamiliar too): its promise says it takes unknowns,
//      to sort, when its sweeps take unfamiliar green; the count (info) is
//      each cell once, looked ahead over the patches the time allows; where
//      it is all known it says nothing of the kind
// Usage: node scripts/godpath/test-forage-work.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Work the ground');

(async () => {
  const seed = Number(process.argv[2]) || 9101;
  const G = await K.load({ seed });
  K.newRun(G);
  const s = G.state.scholar;
  // a wild place to stand on
  let wild = null;
  for (let y = 0; y < G.map.tiles.length && !wild; y++) for (let x = 0; x < G.map.tiles[y].length; x++) {
    const t = G.tileAt(x, y);
    if (t && /^(forest|forest_floor|grove|meadow|field)$/.test(t.type) && !(G.isSafeTile && G.isSafeTile(x, y))) { wild = { x, y }; break; }
  }
  T.ok('a wild place to stand', !!wild);
  G.map.px = wild.x; G.map.py = wild.y;
  const t = G.playerTile();
  const detail = G.genDetail(G.map.px, G.map.py);
  const PER = (G.TIME && G.TIME.TICKS_PER_PART) || 128;
  const reset = (clusters, ticksLeft) => {
    for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) detail[y][x] = 'dirt';
    t.detailRegrow = {}; t.plantSpecies = {}; t.bushSpecies = {}; t.secrets = {}; t.modifiers = {};
    for (const [cx, cy] of clusters) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) detail[cy + dy][cx + dx] = 'plant';
    s.mx = 4; s.my = 4; s.kcal = 2400; s.health = 100; s.hydration = 100; s.energy = 100;
    s.animal = null; G.pendingEncounter = null;
    s.inventory = [];
    // the clock: `ticksLeft` ticks before the part turns (part 0 or 1)
    const part = Math.min(1, G.dayPart || 0);
    s.dayTicks = part * PER + (PER - ticksLeft);
    G.dayPart = part;
  };
  const plantCells = () => { let n = 0; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) if (detail[y][x] === 'plant') n++; return n; };
  const work = (n) => (G.fieldChoices() || []).find(c => c.id === 'work:' + (n || 1));
  const stand = [[2, 2], [6, 2], [2, 6]];

  // 1. Offered, with what the time allows.
  reset(stand, PER);
  const w = work();
  T.ok('two or more safe patches: the place offers to work the ground', !!w, JSON.stringify((G.fieldChoices() || []).map(c => c.id)));
  const parts = G.DAY_PARTS || ['dawn', 'midday', 'dusk', 'night'];
  T.ok('its label names when you stop', !!w && w.label === 'Work the ground until ' + parts[(G.dayPart + 1) % 4], w && w.label);
  // Time for 7, but the ground holds 3: the card promises the smaller (blind
  // study 1, G1: "until night, about 14 patches" gave 4).
  T.ok('its promise says the smaller of the time (7) and what the ground holds (3)', !!w && w.promise === 'Ground holds about 3; unknowns to sort' && w.info.time === 7 && w.info.holds === 3 && w.info.sweeps === 3, w && JSON.stringify([w.promise, w.info]));
  T.ok('the promise is one short line (the phone card is one line tall)', !!w && w.promise.length <= 40, w && w.promise);
  const w2 = work(2);
  T.ok('a longer stay is offered too, until the part after (time for 15, the ground still 3)', !!w2 && w2.label === 'Work the ground until ' + parts[(G.dayPart + 2) % 4] && w2.info.time === 15 && w2.promise === 'Ground holds about 3; unknowns to sort', w2 && (w2.label + ' / ' + w2.promise));

  // 2. One press works the place until the safe green is gone.
  {
    const inv0 = s.inventory.length, ticks0 = s.dayTicks, green0 = plantCells();
    const said = [], say0 = G.say;
    G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
    const r = G.fieldDo('work:1');
    G.say = say0;
    T.ok('one press sweeps patch after patch', !!r && r.ok && r.sweeps === 3 && r.stop === 'clean', JSON.stringify(r));
    T.ok('every plant cell was picked (regrowing)', green0 === 27 && plantCells() === 0 && Object.keys(t.detailRegrow).length === 27, JSON.stringify([green0, plantCells(), Object.keys(t.detailRegrow).length]));
    T.ok('the pack holds what the sweeps took', s.inventory.length > inv0, s.inventory.length + ' vs ' + inv0);
    T.ok('the clock moved a sweep per patch', s.dayTicks - ticks0 >= 3 * 16, String(s.dayTicks - ticks0));
    T.ok('worked out, it is no longer offered', !work());
    // The stay's own account (the place's line on a phone): how many
    // patches, what came into the bag, why it stopped; said once.
    T.ok('the stay gives one account: patches, what came into the bag, why it stopped', !!r.line && /^You work 3 patches\. Into the bag: \d+ /.test(r.line) && /The safe green here is worked\.$/.test(r.line) && Array.isArray(r.got) && r.got.length > 0 && r.got.slice(0, 3).every(g => r.line.includes(g.n + ' ' + g.name)) && (r.got.length > 3) === / and more\./.test(r.line) && r.line.length <= 170, JSON.stringify({ line: r.line, got: r.got }));
    T.ok('the account is said once, last', said.filter(t => t.includes(r.line)).length === 1 && said[said.length - 1].includes(r.line), JSON.stringify(said.slice(-2)));
  }

  // 3. Time sets the yield: near the end of the part it stops as it turns.
  {
    const many = [[2, 2], [6, 2], [2, 6], [6, 6]];
    reset(many, 40);
    const part0 = G.dayPart;
    const w3 = work();
    T.ok('near the part\'s end the promise is short', !!w3 && /about 2 patches/i.test(w3.promise), w3 && w3.promise);
    const r = G.fieldDo('work:1');
    T.ok('it stops when the day part turns', !!r && r.stop === 'time' && G.dayPart === part0 + 1, JSON.stringify(r) + ' part ' + G.dayPart);
    T.ok('its account says until when', !!r && new RegExp('^You work \\d+ patch(es)? until ' + parts[part0 + 1] + '\\.').test(r.line || ''), r && r.line);
    T.ok('and leaves green it had no time for', plantCells() > 0 && r.sweeps < 4, plantCells() + ' cells, ' + (r && r.sweeps) + ' sweeps');
    // the longer stay, from the same spot, works on through the next part
    reset(many, 40);
    const p2 = G.dayPart;
    const said = []; const say0 = G.say; G.say = (m) => { said.push(String(m)); return say0.call(G, m); };
    const cc0 = G.canCarry; G.canCarry = () => true; // room for it all: the pack is not what is measured here
    const r2 = G.fieldDo('work:2');
    G.say = say0; G.canCarry = cc0;
    const pAfter = G.dayPart;
    // and a full pack ends any stay
    reset(many, PER);
    const cc1 = G.canCarry; let room = 2; G.canCarry = () => room-- > 0;
    const r3 = G.fieldDo('work:1');
    G.canCarry = cc1;
    T.ok('a full pack ends the stay', !!r3 && r3.sweeps === 2 && r3.stop === 'nothing', JSON.stringify(r3));
    // The engine's own refusal, passed through (blind study 1, G2: "Nothing
    // more comes up" hid why the sweep took nothing).
    T.ok('and its account says the pack is full, in the engine\'s words', !!r3 && /Your pack is full\./.test(r3.line || '') && !/Nothing more comes up/.test(r3.line || ''), r3 && r3.line);
    T.ok('staying on through the next part takes more of the same ground', !!r2 && r2.sweeps === 4 && r2.stop === 'clean' && r2.sweeps > r.sweeps && pAfter === p2 + 1, JSON.stringify([r, r2]) + ' part ' + p2 + '->' + pAfter + ' ' + JSON.stringify(said.slice(-2)));
  }

  // 4. Ground with something you know to avoid is left alone.
  {
    reset(stand, PER);
    const pk0 = G.plantKnown;
    G.plantKnown = (pid) => pid === 'yarrow' || pk0.call(G, pid);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t.plantSpecies[(2 + dx) + ',' + (6 + dy)] = 'yarrow';
    const r = G.fieldDo('work:1');
    let left = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (detail[6 + dy][2 + dx] === 'plant') left++;
    T.ok('the patch you know to avoid is not swept', !!r && r.ok && left === 9 && r.sweeps === 2, JSON.stringify(r) + ' left ' + left);
    G.plantKnown = pk0;
  }

  // 5. One safe patch: one press anyway, so no work choice.
  reset([[2, 2]], PER);
  T.ok('one safe patch: no work choice (the patch row is the press)', !work() && (G.fieldChoices() || []).some(c => /^patch:/.test(c.id)));

  // 6. Not while an encounter holds you.
  reset(stand, PER);
  G.pendingEncounter = { kind: 'test' };
  const r6 = G.fieldDo('work:1');
  T.ok('an encounter waiting: refused, nothing swept', !!r6 && !r6.ok && plantCells() === 27, JSON.stringify(r6));
  G.pendingEncounter = null;
  // ...and something that comes up mid-work stops it there.
  reset(stand, PER);
  const ci0 = G.cellInteract;
  G.cellInteract = function () { const r = ci0.apply(this, arguments); G.pendingEncounter = { kind: 'test' }; return r; };
  const r7 = G.fieldDo('work:1');
  G.cellInteract = ci0; G.pendingEncounter = null;
  T.ok('an encounter mid-work stops it after that patch', !!r7 && r7.sweeps === 1 && r7.stop === 'interrupted', JSON.stringify(r7));
  T.ok('and its account says the work was cut short', !!r7 && /Something cuts the work short\./.test(r7.line || ''), r7 && r7.line);

  // 7. What to take: known greens only.
  {
    const pk0 = G.plantKnown;
    G.plantKnown = (pid) => pid === 'dandelion' || (pid !== 'cattail' && pk0.call(G, pid));
    const sow = (known) => {
      for (const [cx, cy] of stand) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) t.plantSpecies[(cx + dx) + ',' + (cy + dy)] = known(cx, cy, dx, dy) ? 'dandelion' : 'cattail';
    };
    // (2,2) all known; (6,2) known at its centre and one beside it; (2,6) all unknown
    const mixedSow = (cx, cy, dx, dy) => (cx === 2 && cy === 2) || (cx === 6 && cy === 2 && dy === 0 && (dx === 0 || dx === 1));
    reset(stand, PER); sow(mixedSow);
    const kc = (G.fieldChoices() || []).find(c => c.id === 'known:1');
    T.ok('mixed ground: a stay has a second card, known greens only', !!kc && !!work() && kc.label === 'Take only known greens until ' + parts[(G.dayPart + 1) % 4] && kc.cost === work().cost, JSON.stringify(kc));
    T.ok('its promise says it leaves the unfamiliar, and how much known green there is (2 sweeps)', !!kc && kc.promise === 'About 2 known patches; the rest stands' && kc.info.holds === 2 && kc.promise.length <= 40, kc && kc.promise);
    T.ok('and the longer stay has its own', !!(G.fieldChoices() || []).find(c => c.id === 'known:2'));
    const r = G.fieldDo('known:1');
    const cellAt = (x, y) => detail[y][x];
    let unknownLeft = 0, knownLeft = 0;
    for (const [cx, cy] of stand) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = cx + dx, y = cy + dy;
      if (t.plantSpecies[x + ',' + y] === 'cattail') { if (cellAt(x, y) === 'plant') unknownLeft++; }
      else if (cellAt(x, y) === 'plant') knownLeft++;
    }
    T.ok('known greens only: every known cell taken, every unfamiliar one left standing (inside a patch too)', !!r && r.ok && knownLeft === 0 && unknownLeft === 16, JSON.stringify({ r, knownLeft, unknownLeft }));
    T.ok('nothing unnamed came into the bag', !!r && r.got.length > 0 && r.got.every(g => !/unknown|unfamiliar/i.test(g.name)) && !/Sort the unknowns/.test(r.line), JSON.stringify(r && r.got));
    T.ok('its account says the green you know is worked', !!r && /The green you know here is worked\.$/.test(r.line || ''), r && r.line);
    // the contrast: the same ground, worked whole, takes the unfamiliar too
    reset(stand, PER); sow(mixedSow);
    const wm = work();
    T.ok('8. mixed ground: the whole stay says it takes unknowns, to sort (16 unfamiliar cells)', !!wm && wm.promise === 'Ground holds about 3; unknowns to sort' && wm.info.unfamiliar === 16, wm && wm.promise);
    const rw = G.fieldDo('work:1');
    T.ok('8. and it does: the stay\'s account sends the unknowns to camp', !!rw && /Sort the unknowns at camp\./.test(rw.line || ''), rw && rw.line);
    T.ok('control: working it whole takes the unfamiliar too', !!rw && rw.ok && plantCells() === 0, JSON.stringify(rw));
    // all known: the two cards would be the same, so there is one
    reset(stand, PER); sow(() => true);
    T.ok('all known: no second card', !!work() && !(G.fieldChoices() || []).some(c => /^known:/.test(c.id)));
    T.ok('8. all known: the whole stay takes nothing to sort, and says nothing of it', !!work() && work().promise === 'The ground holds about 3 patches' && !work().info.unfamiliar, work() && work().promise);
    reset(stand, PER); sow(() => false);
    T.ok('all unfamiliar: no second card', !!work() && !(G.fieldChoices() || []).some(c => /^known:/.test(c.id)));
    G.plantKnown = pk0;
  }

  // 8. The whole stay's count: all unfamiliar, each cell once, what the time allows.
  {
    reset(stand, PER);
    const w8 = work();
    T.ok('8. all unfamiliar: the whole stay counts all 27 cells, in one line', !!w8 && w8.promise === 'Ground holds about 3; unknowns to sort' && w8.info.unfamiliar === 27 && w8.promise.length <= 40, w8 && w8.promise);
    reset(stand, 2 * 17 + 1);
    const w9 = work();
    T.ok('8. near the part\'s end: only the patches the time allows (2 of 3)', !!w9 && w9.promise === 'About 2 patches; unknowns to sort' && w9.info.unfamiliar === 18, w9 && w9.promise);
    // two patches whose sweeps share a column: 15 cells, not 18
    reset([[2, 2], [4, 2]], PER);
    const w10 = work();
    T.ok('8. patches that share cells count each cell once', !!w10 && w10.info.unfamiliar === 15 && plantCells() === 15, w10 && JSON.stringify([w10.promise, plantCells()]));
    // more patches than the three rows show (the phone pass: a stay of 8
    // patches under a card that counted the first three): the count looks
    // ahead the whole stay, and the stay takes what it said
    const five = [[1, 1], [4, 1], [7, 1], [1, 4], [7, 4]];
    reset(five, PER);
    const w11 = work();
    T.ok('8. five patches, time for 7: the ground holds 5, the count is all 45 (the pack may end the stay sooner, and its account says so)', !!w11 && w11.promise === 'Ground holds about 5; unknowns to sort' && w11.info.unfamiliar === 45 && w11.info.holds === 5, w11 && JSON.stringify(w11.info));
    reset(five, 3 * 17 + 1);
    const w12 = work();
    const r12 = G.fieldDo('work:1');
    T.ok('8. time for 3 of the 5: the count is what 3 sweeps take, and they take it', !!w12 && w12.info.unfamiliar === 27 && !!r12 && r12.sweeps === 3 && plantCells() === 45 - 27, w12 && JSON.stringify([w12.promise, r12 && r12.sweeps, plantCells()]));
  }

  // 9. A wound ends the stay (tile fun 2026-12-31: a goose's eleven
  // wing-beats inside one stay, 71 -> 2). The world's hurt is stood in for by
  // a real addHealth debit on the second sweep; the control stays whole.
  {
    const four = [[2, 2], [6, 2], [2, 6], [6, 6]];
    reset(four, 4 * 17 + 1);
    const ci = G.cellInteract;
    let calls = 0;
    G.cellInteract = function () { const r = ci.apply(this, arguments); if (++calls === 2) G.addHealth(-5, {}); return r; };
    const hp0 = s.health;
    let r;
    try { r = G.fieldDo('work:1'); } finally { G.cellInteract = ci; }
    T.ok('9. hurt on the second sweep, the stay breaks off there', !!r && r.stop === 'hurt' && r.sweeps === 2 && s.health < hp0, JSON.stringify(r && { stop: r.stop, sweeps: r.sweeps, hp: [hp0, s.health] }));
    T.ok('9. its account says so', !!r && /You break off, hurt\.$/.test(r.line || ''), r && r.line);
    reset(four, 4 * 17 + 1);
    const rc = G.fieldDo('work:1');
    T.ok('9. control: unhurt, the same stay works on past the second sweep', !!rc && rc.sweeps > 2 && rc.stop !== 'hurt', JSON.stringify(rc && { stop: rc.stop, sweeps: rc.sweeps, line: rc.line }));
  }

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
