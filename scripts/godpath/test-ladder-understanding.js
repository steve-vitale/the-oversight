#!/usr/bin/env node
// test-ladder-understanding.js: the ladder's stage-3 reward never binds a
// village Haven has an understanding with, and passes over one an
// understanding is open with while another fits (w10, the lead 2026-12-25:
// w11 counted 0 days an understanding was on offer in 4 runs; the reward
// took the warmest unlinked village, the one an understanding suited best,
// and said only that they would bow). On the real engine
// (metaProgression.js _ladderRewardLink, _ladderUnderstandingOpen;
// membership.js allianceBlock, formAlliance; hierarchy.js _formLink):
// 1. with an allied village, an open one and a cool one known, the cool one
//    is bound, the other two are not, and the line says what binding closes;
// 2. with only the allied and the open village known, nothing is bound and
//    the reward is the free shelter (reason understanding-open);
// 3. with none known at all, the free shelter (reason no-link-candidate).
// Failing control: the old rule (warmest known unlinked village) would have
// bound the allied village in case 1 and the open one in case 2.
// Mutants: ladder-binds-understanding (scripts/mutants.json).
'use strict';
const K = require('./lib');

async function board(seed, n) {
  const G = await K.load({ seed, narration: true });
  K.newRun(G);
  const vs = (G.state.otherVillages || []).filter(v => v && v.id !== 'haven' && !(G.linkWith && G.linkWith(v.id))).slice(0, n);
  for (const v of vs) { v.extinct = false; }
  // nobody known but those the test names
  for (const v of (G.state.otherVillages || [])) if (v && v.id !== 'haven') { v.generated = false; v.rumored = false; }
  G.state.villageLore = {};
  return { G, vs };
}
const know = (G, v) => G.recordVillageLore(G.playerKnowerId(), v.id, { how: 'visit' });
// the old rule, kept here as the failing control: warmest known unlinked village
const oldPick = G => { let best = null; for (const v of G.state.otherVillages || []) { if (!v || !v.id || v.id === 'haven' || G.linkWith(v.id) || !G.knowsVillage(v)) continue; if (!best || (v.opinion || 0) > (best.opinion || 0)) best = v; } return best; };

async function main() {
  const T = K.reporter('ladder-understanding');
  // 1. allied (warmest), open, cool
  {
    const { G, vs } = await board(4101, 3);
    T.ok('three neighbours to work with', vs.length === 3, String(vs.length));
    const [ally, open, cool] = vs;
    ally.opinion = 60; open.opinion = 40; cool.opinion = 5;
    for (const v of vs) know(G, v);
    G.formAlliance(ally.id);
    G.stockPantry ? G.stockPantry(3000, 'test') : null;
    T.ok('the old rule would bind the allied village (failing control)', oldPick(G) === ally, oldPick(G) && oldPick(G).id);
    T.ok('an understanding is open with the second (they would meet as equals)', G._ladderUnderstandingOpen(open) === true && G._ladderUnderstandingOpen(cool) === false, JSON.stringify(G.allianceBlock(open.id)));
    G.log = [];
    const r = G._ladderRewardLink();
    T.ok('the cool village is bound, Haven on top', r.ok && r.kind === 'link' && r.detail.village === cool.id && !!G.linkWith(cool.id), JSON.stringify(r));
    T.ok('the allied village is never bound and keeps its understanding', !G.linkWith(ally.id) && G.isAllied('haven', ally.id));
    T.ok('the open village is passed over', !G.linkWith(open.id));
    const said = (G.log || []).map(l => typeof l === 'string' ? l : (l && (l.text || l.msg)) || '').join(' ');
    T.ok('the line says binding closes meeting them as equals', /no meeting them as equals/.test(said), said.slice(-300));
  }
  // 2. only the allied and the open village known
  {
    const { G, vs } = await board(4102, 2);
    const [ally, open] = vs;
    ally.opinion = 60; open.opinion = 40;
    for (const v of vs) know(G, v);
    G.formAlliance(ally.id);
    T.ok('the old rule would bind one of them (failing control)', !!oldPick(G));
    const r = G._ladderRewardLink();
    T.ok('nothing is bound: the free shelter, because an understanding is open', r.ok && r.kind === 'shelter-fallback' && r.detail.reason === 'understanding-open' && !G.linkWith(ally.id) && !G.linkWith(open.id), JSON.stringify(r));
  }
  // 3. nobody known
  {
    const { G } = await board(4103, 0);
    const r = G._ladderRewardLink();
    T.ok('no village known: the free shelter', r.ok && r.kind === 'shelter-fallback' && r.detail.reason === 'no-link-candidate', JSON.stringify(r));
  }
  T.done();
}
main().catch(e => { console.error(e); process.exit(1); });
