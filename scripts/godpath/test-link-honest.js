// test-link-honest: a link's price is said before the press, and the fire's
// list never offers a proposal the game would refuse.
//
// 1. A villager's link suggestion says what a yes does: the village would
//    bow to Haven, and a bound village has no understanding with Haven
//    (proposeAlliance refuses a linked village). Every voice pool carries
//    it, and the old classifier phrase still reads. Control: a village
//    Haven already has an understanding with is not told it loses one.
// 2. The fire's list uses linkWith, the test every proposal refuses on: no
//    bow / ask-to-bow / covenant / trade / muster / understanding row for
//    a village bound to Haven by any kind of link (Haven over them, Haven
//    under them, covenant, trade). Control: unbound, the rows are there.
// 3. The understanding reads allianceBlock, the rule proposeAlliance
//    refuses on: short of regard (or of the feast) it shows shut, with the
//    refusal's own words; with regard and food it is open, and pressing it
//    seals the understanding. Held already: no row.
//
// Run: node scripts/godpath/test-link-honest.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-link-honest');

(async () => {
  const G = await K.load({ seed: 64302 });
  K.newRun(G);
  const S = G.state;
  const ovs = (S.otherVillages || []).filter(o => o && !o.extinct && o.id !== 'haven');
  for (const o of ovs) o.generated = true; // Haven knows them all
  const ov = ovs[0];
  const unlink = () => { const h = G.hierarchyState(); h.length = 0; };
  const unally = () => { const m = G.mshipState(); m.allies = []; };
  const fill = kcal => { S.village.pantry = [{ name: 'Foraged food', kcalEach: kcal, units: 1 }]; };
  const rowsFor = id => (G.havenGatherings() || []).filter(r => String(r.id).split(':').slice(1).join(':') === id);
  const RAISE_LINE = /We should link with .* — we'd be stronger together\./;

  T.section('1. the villager says what a yes costs');
  unlink(); unally();
  const vid = (S.village.roster || []).find(id => id !== G.villagerId);
  T.ok('a villager to raise the link', !!vid);
  const raise = () => { G.state.village.linkRaises = { [vid]: { villageId: ov.id, day: S.scholar.day } }; return G.linkRaiseLine(vid); };
  for (const how of [null, 'visit', 'seen-nearby', 'rumor', 'told']) {
    const lore = G.villageLoreOf(vid); delete lore[ov.id];
    if (how) G.recordVillageLore(vid, ov.id, { how });
    const seen = new Set();
    for (let d = 0; d < 12; d++) { S.scholar.day = 40 + d; seen.add(raise()); }
    const lines = [...seen];
    T.ok(`${how || 'no lore'}: every line says they would bow to Haven`, lines.every(l => /bow to Haven/.test(l)), lines.find(l => !/bow to Haven/.test(l)));
    // Changed 2026-12-25 on purpose (w10, the lead's two ways): the price
    // is said whenever binding is on offer; when that village would not bow,
    // the line says so instead and the bind answer is not offered.
    const ways = new Set();
    for (let d = 0; d < 12; d++) { S.scholar.day = 40 + d; const l = raise(); ways.add((G.linkRaiseWays(vid, G.state.village.linkRaises[vid]).bind ? 'bind|' : 'shut|') + l); }
    const priced = l => l.startsWith('bind|') ? /no understanding with them/.test(l) : /wouldn't bow to Haven yet/.test(l);
    T.ok(`${how || 'no lore'}: every line says a bound village has no understanding, or that they would not bow`, [...ways].every(priced), [...ways].find(l => !priced(l)));
    T.ok(`${how || 'no lore'}: the old raise phrase still reads`, lines.every(l => RAISE_LINE.test(l)));
  }
  // The remembered voices (a refused ask, one and two unanswered) keep it.
  const key = G.bondKey ? G.bondKey(vid, ov.id) : (vid < ov.id ? vid + '|' + ov.id : ov.id + '|' + vid);
  for (const [name, rec] of [['refused before', { outcome: 'refused', day: 1 }], ['unanswered once', { outcome: 'expired', expiredCount: 1, day: 1 }], ['unanswered twice', { outcome: 'expired', expiredCount: 3, day: 1 }]]) {
    S.village.linkRaiseState = { [key]: rec };
    const seen = new Set();
    for (let d = 0; d < 12; d++) { S.scholar.day = 70 + d; seen.add(raise()); }
    const lines = [...seen];
    const bindOn2 = G.linkRaiseWays(vid, G.state.village.linkRaises[vid]).bind;
    T.ok(`${name}: the remembered voice keeps the price`, lines.length > 0 && lines.every(l => /bow to Haven/.test(l) && (bindOn2 ? /no understanding with them/ : /wouldn't bow to Haven yet/).test(l)), lines.find(l => !/no understanding|wouldn't bow/.test(l)));
  }
  S.village.linkRaiseState = {};
  // What a yes does, in the engine: proposeLink with no options puts Haven
  // on top, and the understanding is then refused.
  G._formLink(ov.id, {}, null);
  const l0 = G.linkWith(ov.id);
  T.ok('the link a yes carries puts Haven on top: they bow', l0 && l0.primary === 'haven' && l0.subordinate === ov.id);
  ov.opinion = 40; fill(20000);
  T.ok('and the understanding is closed while bound', G.allianceBlock(ov.id).gate === 'linked' && G.proposeAlliance(ov.id) === null);
  unlink();
  // Control: an understanding Haven already holds is not said to be lost.
  G.formAlliance(ov.id);
  S.scholar.day = 60;
  const al = raise();
  T.ok('control: allied already, the line still says they would bow', /bow to Haven/.test(al));
  T.ok('control: allied already, no claim the understanding closes', !/no understanding/.test(al), al);
  unally(); delete S.village.linkRaises[vid];

  T.section('2. the list offers no proposal to a bound village, any kind');
  const PROPOSE = ['bow', 'askbow', 'covenant', 'trade', 'muster', 'understanding'];
  unlink(); unally(); ov.opinion = 40; fill(20000);
  const free = rowsFor(ov.id).map(r => r.id.split(':')[0]);
  T.ok('control: unbound, every proposal row is there', PROPOSE.every(k => free.includes(k)), free.join(','));
  const KINDS = {
    'Haven over them': () => G._formLink(ov.id, {}, null),
    'Haven under them': () => G._formLink(ov.id, { asSubordinate: true }, null),
    'a covenant': () => G._formPeerLink(ov.id, { kind: 'covenant' }),
    'a trade league': () => G._formPeerLink(ov.id, { kind: 'trade' }),
  };
  for (const [name, make] of Object.entries(KINDS)) {
    unlink(); make();
    T.ok(`${name}: linkWith sees the link`, !!G.linkWith(ov.id));
    const ids = rowsFor(ov.id).map(r => r.id.split(':')[0]).filter(k => PROPOSE.includes(k));
    T.ok(`${name}: no proposal row is offered`, ids.length === 0, ids.join(','));
    const says = K.captureSays(G);
    const r = G.proposeAlliance(ov.id); says.restore();
    T.ok(`${name}: the proposal it would have been is refused`, r === null && says.some(s => /already a link/.test(s)), says.join(' | '));
  }
  unlink();
  // Every open understanding row is one the proposal accepts.
  for (const o of ovs) o.opinion = 30;
  const open = (G.havenGatherings() || []).filter(r => /^understanding:/.test(r.id) && r.ok !== false);
  T.ok('every open understanding row passes allianceBlock', open.length > 0 && open.every(r => G.allianceBlock(r.id.slice(14)).ok));

  T.section('3. short of regard, the understanding shows shut with its reason');
  unlink(); unally(); fill(20000);
  ov.opinion = 5;
  let u = rowsFor(ov.id).find(r => /^understanding:/.test(r.id));
  T.ok('regard 5: the row is there', !!u);
  T.ok('regard 5: it is shut', u && u.ok === false);
  T.ok('regard 5: its reason is the regard line', u && /isn't ready for an understanding/.test(u.why) && /Regard: 5/.test(u.why), u && u.why);
  let says = K.captureSays(G);
  const r5 = G.proposeAlliance(ov.id); says.restore();
  T.ok('regard 5: the shown reason is the refusal itself', r5 === null && u && says[0] === u.why, says[0]);
  ov.opinion = 15;
  u = rowsFor(ov.id).find(r => /^understanding:/.test(r.id));
  T.ok('control: regard 15 and food, the row is open', u && u.ok !== false && !u.why);
  fill(800);
  u = rowsFor(ov.id).find(r => /^understanding:/.test(r.id));
  T.ok('short of the feast: shut with the feast line', u && u.ok === false && /sealed with a feast/.test(u.why), u && u.why);
  fill(20000);
  says = K.captureSays(G);
  const ok15 = G.proposeAlliance(ov.id); says.restore();
  T.ok('control: regard 15, the press seals the understanding', ok15 === true && G.isAllied('haven', ov.id));
  T.ok('held already: no understanding row', !rowsFor(ov.id).some(r => /^understanding:/.test(r.id)));

  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
