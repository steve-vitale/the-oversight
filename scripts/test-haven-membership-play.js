#!/usr/bin/env node
// test-haven-membership-play.js (C7, world lane 2026-12-28): what the
// classic Haven panel's membership line and Place's "Waiting at Haven" said
// is in the play loop. Who is away tonight is a line at the fire with what
// membership keeps for them (havenLife.js havenAwayRow: awayMembers,
// memberBenefits). Every decision havenDecisionsWaiting names is an ask or
// a row at the evening fire, and the one-time pointer names the fire.
// Real game (sim-harness).
// PREPARED: a loaned member (membership's own loan record); each waiting
// decision set as its own state field, one at a time.
// Usage: node scripts/test-haven-membership-play.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, m = G.mshipState();
  const others = (G.state.village.roster || []).filter(id => id !== G.villagerId);
  ok('fixture: Haven has people', others.length >= 2);
  // Nobody out on the map for the control: awayMembers also counts node travel.
  const pos0 = G.npcNodePos; G.npcNodePos = () => null;
  const row = () => G.havenGatherings().find(r => r.id === 'away');
  m.loaned = null; m.awayParties = []; m.woundedUntil = {};
  ok('control: nobody away, no line', !row() && G.awayMembers().length === 0, JSON.stringify(G.awayMembers()));
  const vid = others[0];
  m.loaned = { vid, untilDay: s.day + 3 };
  const r = row(), name = G.displayName(vid);
  ok('a loaned member is away tonight, by name, as a line to read', !!r && r.ok === false && r.label.includes(name), JSON.stringify(r));
  ok('it says what membership keeps for them (memberBenefits)', !!r && /no check-ins: pantry share, codex/.test(r.sub), r && r.sub);
  const fl = G.havenFireLines();
  ok('the line is at the evening fire (havenFireLines)', fl.haven.fire.some(g => g.id === 'away'), JSON.stringify(fl.haven.fire.map(g => g.id)));
  const before = JSON.stringify(m.loaned);
  const pressed = await quietLog(() => G.havenGatherDo('away'));
  ok('pressing it does nothing', pressed.ok === false && JSON.stringify(m.loaned) === before);
  m.loaned = null; G.npcNodePos = pos0;

  // Place's "Waiting at Haven" (havenDecisionsWaiting): each is answered at the fire.
  const ov = G.state.otherVillages[0];
  const kinds = () => G.havenAsks().map(a => a.kind);
  const cases = [
    ['applicant', () => { m.applications = [{ id: 'app_t', name: 'Ada Bell', reason: 'hungry', formerOccupation: 'baker', day: s.day }]; }, () => { m.applications = []; }, 'app'],
    ['counter', () => { G.state.pendingCounter = { targetId: ov.id, terms: 'half the ground' }; }, () => { G.state.pendingCounter = null; }, 'counter'],
    ['raid', () => { G.state.pendingRaid = { target: ov.id, fighters: [others[0]] }; }, () => { G.state.pendingRaid = null; }, 'warparty'],
    ['global', () => { G.state.pendingGlobal = { day: s.day }; }, () => { G.state.pendingGlobal = null; }, 'watchers'],
    ['national', () => { G.state.pendingNational = { shape: 'chaos', villages: [] }; }, () => { G.state.pendingNational = null; }, 'national'],
  ];
  for (const [id, set, unset, kind] of cases) {
    set();
    const waits = G.havenDecisionsWaiting().map(w => w.id), ks = kinds();
    ok(`waiting "${id}" is the fire's ${kind} ask`, waits.includes(id) && ks.includes(kind), JSON.stringify({ waits, ks }));
    unset();
  }
  // The one-time pointer names the fire, not only the classic Place.
  const said = []; const say0 = G.say; G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  G.state._havenPointed = {}; G.state.pendingGlobal = { day: s.day };
  G.havenPointerTick();
  G.say = say0; G.state.pendingGlobal = null;
  ok('the pointer line says it is answered at the evening fire', said.some(l => /answered at Haven: at the evening fire/.test(l)), JSON.stringify(said));

  console.log(`\ntest-haven-membership-play: ${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
