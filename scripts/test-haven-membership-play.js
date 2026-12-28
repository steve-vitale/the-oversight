#!/usr/bin/env node
// test-haven-membership-play.js (C7, world lane 2026-12-28): what the
// classic Haven panel's membership line and Place's "Waiting at Haven" said
// is in the play loop. Who is away on Haven's business (membership.js
// awayMembers: lent, a party, healing) is part of the one who-is-out
// paragraph under Haven's people (playloop-haven.js outLines), with what
// membership keeps for them said as people would (memberBenefits). Every decision havenDecisionsWaiting names is an ask or
// a row at the evening fire, and the one-time pointer names the fire.
// Real game (sim-harness).
// PREPARED: a loaned member (membership's own loan record); each waiting
// decision set as its own state field, one at a time.
// Usage: node scripts/test-haven-membership-play.js [seed]
'use strict';
const path = require('path');
const { loadGame, setupGame, quietLog } = require(path.join(__dirname, 'sim-harness.js'));
const PH = require(path.join(__dirname, 'lib', 'playloop-html.js'));
let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) { pass++; console.log('ok - ' + name); } else { fail++; console.log('FAIL - ' + name + (extra ? ' :: ' + extra : '')); } };

(async () => {
  const { Game: G } = await loadGame({ seed: Number(process.argv[2]) || 7 });
  await quietLog(() => setupGame(G, 'Columbus, Ohio'));
  const s = G.state.scholar, m = G.mshipState();
  const others = (G.state.village.roster || []).filter(id => id !== G.villagerId);
  ok('fixture: Haven has people', others.length >= 2);
  // The fire's people list on the real screen (scripts/lib/playloop-html.js).
  const H = (PH.install(G), globalThis.Scattering.PlayLoopHaven);
  G.dayPart = 3; PH.render(G); H.ui.open = 'list';
  let html = '';
  const para = () => ((html.match(/<p class="pl-trend pl-out">([\s\S]*?)<\/p>/) || [])[1] || '');
  const plain = () => PH.text(para());
  const lineOf = id => ([...para().matchAll(/<span data-plh-out="([^"]*)">([^<]*)<\/span>/g)].find(x => x[1].split(' ').includes(id)) || [null, null, ''])[2].replace(/&#39;/g, "'");
  // Nobody out on their own trips or on the map for the control.
  for (const id of Object.keys(G.state.village.away || {})) delete G.state.village.away[id];
  const pos0 = G.npcNodePos; G.npcNodePos = () => null;
  m.loaned = null; m.awayParties = []; m.woundedUntil = {};
  html = PH.render(G);
  ok('control: nobody away, no Out line', !/pl-out/.test(html) && G.awayMembers().length === 0, JSON.stringify(G.awayMembers()));
  const vid = others[0];
  // Haven knows the name of its own speaker (a stranger would be counted).
  await quietLog(() => G.revealName(vid, 'told'));
  const first = String(G.displayName(vid)).split(' ')[0];
  const ov = G.state.otherVillages[0];
  m.loaned = { vid, untilDay: s.day + 3, to: ov.id };
  html = PH.render(G);
  ok('a member lent to another fire is in the one who-is-out paragraph, by name, where and for how long', /^Away for Haven: /.test(plain()) && lineOf(vid).includes(first) && lineOf(vid).includes(`at ${ov.name}'s fire`) && /back in 3 days$/.test(lineOf(vid)), plain());
  ok('what membership keeps for them, said as people would (memberBenefits pantry)', /Haven still feeds them\./.test(plain()) && !/check-ins|codex|pantry share|Cast/.test(plain()), plain());
  ok('one paragraph and no row of its own at the fire', (html.match(/pl-out/g) || []).length === 1 && !G.havenGatherings().some(r => r.id === 'away') && !/<button[^>]*data-plh-out/.test(html));
  m.loaned = null;
  m.awayParties = [{ vids: [others[1]], untilDay: s.day + 2, to: ov.id, kind: 'raid' }];
  html = PH.render(G);
  ok('a raid party Haven sent says where', lineOf(others[1]).includes(`with the raid on ${ov.name}`), plain());
  // Someone on their own trip and lent at once is said once, as their trip.
  G.state.village.away[others[1]] = { purpose: 'forage', saidBack: s.day * 4 + 5 };
  html = PH.render(G);
  ok('nobody is said twice', (para().match(new RegExp(`data-plh-out="[^"]*\\b${others[1]}\\b`, 'g')) || []).length === 1 && !/Away for Haven/.test(plain()), plain());
  delete G.state.village.away[others[1]];
  m.awayParties = []; G.npcNodePos = pos0;

  // Place's "Waiting at Haven" (havenDecisionsWaiting): each is answered at the fire.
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
