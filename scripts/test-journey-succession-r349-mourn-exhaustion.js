// Proof: journey-succession r349 — mourning shape steer survives a
// blocked t2change ack (r341/r349 MOURN-TEMPLATE village-window repeat).
// r349 band reproduced 2 repeats; both SECOND servings carried a
// t2change ack inside topic2Ask. convoWouldBlock keys on the first
// chunk, so ack+alt reads blocked for every alternate when the ack
// chunk is in the run ledger, the r280 steer retry no-ops, and the
// already-served shape repeats verbatim in another mouth.
// Fix: judge retry alternates on their own line; drop a blocked ack
// (delivery, not content) instead of letting it kill the steer.
// Cases: exhaust (forced pick + stale t2snap + ack chunks ledgered:
// B must serve a DIFFERENT template; RED on base), control (r280
// control unchanged).
// Usage: node scripts/test-journey-succession-r280-mourn-shape-steer.js [case]
//   case: steer | control | exhaustion | all (default: all, sequential children)
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['exhaust', 'control'];
const SEED = { exhaust: 5802, control: 5803 };

const DRY = [
  '"...Sorry, lost my train of thought."',
  '"Hm. Never mind — go on."',
  '"...Actually, forget it."',
  '"...Where was I? Gone. Ask me something else."',
  '"Huh. That went clean out of my head."',
  '"...No, it\'s not coming back. What were you saying?"',
  '"Lost it. The thought, I mean. Go on."',
  '"...Sorry — that one slipped away from me."',
];
const isDry = (t) => DRY.some(d => String(t || '').includes(d.replace(/"/g, '')));
function lastNpcLine(Game, vid) {
  const c = Game.convoGet(vid);
  const tr = (c && c.transcript) || [];
  for (let i = tr.length - 1; i >= 0; i--) {
    if (tr[i].who === 'them') return String(tr[i].text || '');
  }
  return '';
}
function transcriptHasDry(Game, vid) {
  const c = Game.convoGet(vid);
  const tr = (c && c.transcript) || [];
  return tr.some(e => e.who === 'them' && isDry(e.text));
}
function firstName(n) { return String(n || 'Someone').split(' ')[0]; }
// Stage a BEARER death: fresh corpse (dayDied) + lineage entry (same day,
// with a cause) so the d+3 sitting rides the fresh branch and the d+8
// sitting rides the mantle branch. Returns the dead's first name.
function stageDeath(Game, vid, dayDied) {
  let name = null;
  try {
    const rc = ((Game.state.village || {}).rosterChars || {})[vid];
    if (rc && rc.name) name = rc.name;
  } catch (e) {}
  if (!name) {
    try { const ch = (Game.data.villagers || []).find(x => x.id === vid); if (ch && ch.name) name = ch.name; } catch (e) {}
  }
  if (!name) name = String(vid);
  Game.state.corpses = [{ villagerId: vid, name, kind: 'person', dayDied, witnesses: [] }];
  try {
    const lin = (typeof Game.lineage === 'function') ? Game.lineage() : null;
    if (lin) lin.push({ name, villagerId: vid, day: dayDied, cause: 'the wild' });
  } catch (e) {}
  return firstName(name);
}
// Which of the pool's templates produced the served line: fill each
// candidate for this speaker and substring-match the filled core.
function templateOf(Game, vid, served, pool) {
  for (const cand of pool) {
    let filled = null;
    try { filled = Game.t2fill(cand, Game.vpOf(vid), vid); } catch (e) { filled = null; }
    if (!filled) continue;
    const core = String(filled).replace(/^"|"$/g, '');
    if (core && String(served).indexOf(core) !== -1) return cand;
  }
  return null;
}
// Flood the run ledger with dummy chunks (trimmed to the 48-entry window)
// so the first sitting's line is evicted — the wild 5-day gap, in miniature.
function floodRunLedger(Game) {
  try {
    const ledger = Game.convoRunLedger();
    for (let i = 0; i < 48; i++) ledger.push('proof-flood-chunk-' + i);
    while (ledger.length > 48) ledger.shift();
  } catch (e) {}
}
async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: SEED[mode], mode: 'succession-r280-mourn-shape-steer-proof', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  v.trust = v.trust || {};
  for (const id of roster) v.trust[id] = 90;
  v.grief = 1;
  Game.state.scholar.day = 40;
  const results = [];
  function ok(label, cond, detail) { results.push([label, !!cond, String(detail == null ? '' : detail)]); }
  ok(mode + ': roster has >= 3 villagers', roster.length >= 3, 'roster=' + roster.length);
  if (roster.length < 3) { console.log('FAIL roster too small'); process.exit(1); }
  const speakerA = roster[0];
  const speakerB = roster[2];
  const deadVid = roster[1];
  const dname = stageDeath(Game, deadVid, 37);
  const evA = (typeof Game.t2LatelyEvent === 'function') ? Game.t2LatelyEvent(speakerA) : null;
  ok(mode + ': d+3 event is named mourning for ' + dname, !!(evA && evA.kind === 'mourning' && evA.name === dname && evA.deadId === deadVid), JSON.stringify(evA));
  if (!evA || evA.kind !== 'mourning') { console.log('FAIL no d+3 mourning event'); process.exit(1); }
  const poolA = (typeof Game.t2gen_lately === 'function') ? Game.t2gen_lately(speakerA) : [];
  ok(mode + ': d+3 mourning pool has >=5 generics', Array.isArray(poolA) && poolA.length >= 5, 'pool=' + poolA.length);
  if (!Array.isArray(poolA) || poolA.length < 5) { console.log('FAIL pool too small'); process.exit(1); }
  // Sitting A (d+3): ask about the dead, record the served template.
  Game.startConvo(speakerA);
  Game.convoTurn(speakerA, 'alive:event:mourning');
  const servedA = lastNpcLine(Game, speakerA);
  const t1 = templateOf(Game, speakerA, servedA, poolA);
  ok(mode + ': d+3 serving names the dead', servedA.indexOf(dname) !== -1, JSON.stringify(servedA));
  ok(mode + ': d+3 template identified', !!t1, JSON.stringify(servedA));
  ok(mode + ': d+3 no dry line', !transcriptHasDry(Game, speakerA), '');
  if (!t1) { console.log('FAIL could not identify d+3 template'); process.exit(1); }
  // Advance to d+8: grief decayed (the wild condition), mantle branch names
  // the same dead with the same deadId and the same 5-template pool.
  Game.state.scholar.day = 45;
  v.grief = 0;
  const evB = (typeof Game.t2LatelyEvent === 'function') ? Game.t2LatelyEvent(speakerB) : null;
  ok(mode + ': d+8 event is named mourning for ' + dname, !!(evB && evB.kind === 'mourning' && evB.name === dname && evB.deadId === deadVid), JSON.stringify(evB));
  if (!evB || evB.kind !== 'mourning') { console.log('FAIL no d+8 mourning event'); process.exit(1); }
  const poolB = (typeof Game.t2gen_lately === 'function') ? Game.t2gen_lately(speakerB) : [];
  ok(mode + ': d+8 mourning pool has >=5 generics', Array.isArray(poolB) && poolB.length >= 5, 'pool=' + poolB.length);
  if (mode === 'exhaust') {
    floodRunLedger(Game);
    // r349 wild mechanism: every generic shape already served for this
    // dead (118904 Elena 7th ask, 118906 Abigail 6th ask). Record the
    // whole pool in a known order; the pick is forced to the NEWEST
    // shape below. FIXED: B serves the OLDEST recorded shape (stalest
    // repeat) or a fresh pool shape; UNFIXED: B repeats the newest.
    try {
      v.mournShapesServed = v.mournShapesServed || {};
      v.mournShapesServed[deadVid] = poolB.slice();
    } catch (e) {}
  }
  if (mode === 'exhaustion') {
    // All 5 templates already recorded for this dead: the retry finds
    // nothing and the original pick returns unchanged.
    try {
      v.mournShapesServed = v.mournShapesServed || {};
      v.mournShapesServed[deadVid] = poolB.slice();
    } catch (e) {}
  }
  Game.startConvo(speakerB);
  if (mode === 'exhaust') {
    // Force the pick to A's template: pre-populate B's per-villager dedupe
    // with the other 4, so convoPick MUST draw T1 (as the wild pick did).
    const cB = Game.convoGet(speakerB);
    cB.said = cB.said || {};
    cB.said['t2:lately'] = poolB.filter(t => t !== poolB[poolB.length - 1]);
  }
  Game.convoTurn(speakerB, 'alive:event:mourning');
  const servedB = lastNpcLine(Game, speakerB);
  const t2 = templateOf(Game, speakerB, servedB, poolB);
  ok(mode + ': d+8 serving names the dead', servedB.indexOf(dname) !== -1, JSON.stringify(servedB));
  ok(mode + ': d+8 template identified', !!t2, JSON.stringify(servedB));
  ok(mode + ': d+8 no dry line', !transcriptHasDry(Game, speakerB), '');
  if (mode === 'exhaust') {
    ok('exhaust: d+8 template is NOT the newest recorded shape', !!t2 && t2 !== poolB[poolB.length - 1], 'd+3=' + JSON.stringify(t1) + ' d+8=' + JSON.stringify(t2));
  }
  let fails = 0;
  for (const [label, pass, detail] of results) {
    console.log((pass ? 'PASS' : 'FAIL') + ' ' + label + (detail ? ' — ' + detail : ''));
    if (!pass) fails++;
  }
  console.log(mode.toUpperCase() + ' ' + (fails === 0 ? 'PASS' : 'FAIL') + ' (' + (results.length - fails) + '/' + results.length + ')');
  process.exit(fails === 0 ? 0 : 1);
}
if (CASE === 'all') {
  let fails = 0;
  for (const name of CASES) {
    try {
      execFileSync(process.execPath, [__filename, name], { stdio: 'inherit' });
    } catch (e) { fails++; }
  }
  console.log('ALL ' + (fails === 0 ? 'PASS' : 'FAIL'));
  process.exit(fails === 0 ? 0 : 1);
}
runCase(CASE).catch(e => { console.error(e); process.exit(1); });
