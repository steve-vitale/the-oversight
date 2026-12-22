#!/usr/bin/env node
// test-ask-now-state.js: on "Ask for help", the task a person already does
// each day is a state, not a press (w13 r4, 2026-12-18; the busy-work audit:
// 96 of 273 forage asks, 35%, re-asked a standing task and changed nothing.
// Steve: "Make sure there's no busy work."). On the real engine (havenLife.js
// havenPersonActs 'ask', havenPersonDo; game.js assignTask standing asks):
// 1. once someone does a task each day, its choice reads "Doing it each day"
//    and is marked now (drawn as text by playloop-haven.js), and no other
//    choice is;
// 2. pressing it through the engine runs nothing: the saved state is
//    byte-identical and nothing is said, and the answer is {ok, now};
// 3. asking for a different task is still a real ask, and the "now" mark
//    moves to it; "You should rest." is never a "now".
// Failing control (a child process, one harness per process): the same
// probe on the old card (the now marks stripped) finds the re-ask is a press
// that changes saved state.
// Mutants: ask-now-state-shown, ask-now-state-no-press (scripts/mutants.json).
// Usage: node scripts/godpath/test-ask-now-state.js [seed]
'use strict';
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const K = require('./lib');

const hash = G => crypto.createHash('sha1').update(JSON.stringify(G.state, (k, v) => (k === 'pacing' ? undefined : v))).digest('hex');

async function probe(seed, control) {
  const G = await K.load({ seed });
  await K.newRun(G);
  const lines = []; G.say = t => lines.push(String(t));
  if (control) {
    // the old card: no "now" marks
    const acts = G.havenPersonActs.bind(G);
    G.havenPersonActs = vid => (acts(vid) || []).map(a => (a.opts ? Object.assign({}, a, { opts: a.opts.map(o => { const c = Object.assign({}, o); delete c.now; if (c.sub === 'Doing it each day') { c.sub = ''; delete c.ok; } return c; }) }) : a));
  }
  const v = G.state.village; v.trust = v.trust || {};
  const vid = (G.havenPeople() || []).map(p => p.vid).find(id => id !== G.villagerId);
  v.trust[vid] = 90;
  const ask = () => (G.havenPersonActs(vid) || []).find(a => a.id === 'ask') || {};
  const first = G.havenPersonDo(vid, 'ask', 'water');
  const standing = ((v.assignments || {})[vid] || {}).task;
  const opts = ask().opts || [];
  const nowIds = opts.filter(o => o.now).map(o => o.id);
  const water = opts.find(o => o.id === 'water') || {};
  const h0 = hash(G), n0 = lines.length;
  const again = G.havenPersonDo(vid, 'ask', 'water');
  const same = hash(G) === h0, said = lines.slice(n0);
  const fish = G.havenPersonDo(vid, 'ask', 'fish');
  const after = ((v.assignments || {})[vid] || {}).task;
  const opts2 = ask().opts || [];
  return {
    vid, first: !!(first && first.ok), standing, nowIds, waterSub: water.sub, waterOk: water.ok,
    again: again && { ok: again.ok, now: !!again.now }, same, said,
    fish: !!(fish && fish.ok), after, nowIds2: opts2.filter(o => o.now).map(o => o.id),
    restNow: opts.concat(opts2).some(o => o.id === 'rest' && o.now),
  };
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  if (process.argv[3] === 'control') { console.log('RESULT ' + JSON.stringify(await probe(seed, true))); return; }
  const T = K.reporter('ask-now-state');
  const r = await probe(seed, false);
  T.ok('the first ask is a real ask: they take water each day', r.first && r.standing === 'water', JSON.stringify(r));
  T.ok('the task they already do reads "Doing it each day" and is a state, not an open press', r.waterSub === 'Doing it each day' && r.waterOk === false && r.nowIds.length === 1 && r.nowIds[0] === 'water', JSON.stringify(r));
  T.ok('pressing it runs nothing: saved state unchanged, nothing said, answered {ok, now}', r.same && r.said.length === 0 && r.again && r.again.ok && r.again.now, JSON.stringify(r));
  T.ok('a different task is still a real ask, and the state moves to it', r.fish && r.after === 'fish' && r.nowIds2.length === 1 && r.nowIds2[0] === 'fish', JSON.stringify(r));
  T.ok('"You should rest." is never a state', !r.restNow, JSON.stringify(r));
  let c = null;
  try {
    const out = execFileSync(process.execPath, [__filename, String(seed), 'control'], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const m = /RESULT (.*)/.exec(out); c = m ? JSON.parse(m[1]) : null;
  } catch (e) { console.warn('[test] control run', e && e.message); }
  T.ok('failing control: on the old card the re-ask is a press that changes saved state', !!c && c.first && !c.same && c.nowIds.length === 0, JSON.stringify(c));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
