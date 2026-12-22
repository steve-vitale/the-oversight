#!/usr/bin/env node
// test-confront-causes.js: confronting gossip is read from causes, once per
// story, and only for what you know (w13 r4, 2026-12-18; the busy-work audit:
// confront was the biggest press, a Math.random roll offered again every
// evening, 952 presses in 9 bot runs. Steve: "Very few things dice-driven."
// "Decisions, not chores."). On the real engine (game.js confrontStory,
// confrontRead, confrontGossip, askAbout; havenLife.js havenPersonActs):
// 1. a story about you that you do not know they carry offers no confront;
//    once they tell you of it (askAbout gossip), or you overhear them tell
//    it at the fire (spreadGossip), the card offers it;
// 2. gossip about someone else never offers a confront;
// 3. the outcome is the causes', not a draw: two people with the same causes
//    come out the same under opposite Math.random streams;
// 4. each cause moves it: honest standing, trust, the confronter's
//    temperament, and how far the story has grown from what happened;
// 5. the card's line reads the causes in words (no numbers, no verdict);
// 6. one confrontation answers a story: it is not offered again, and a
//    second confront changes nothing;
// 7. a cleared story loses its teeth (x0.4), a hardened one grows (x1.3).
// Failing control (a child process): the same determinism probe on the old
// roll (confrontRead's verdict drawn from Math.random) finds the outcome
// moves with the dice.
// Mutants: confront-known-only, confront-once, confront-no-roll,
// confront-grown, confront-temper, confront-askabout-known,
// confront-overheard-known.
// Usage: node scripts/godpath/test-confront-causes.js [seed]
'use strict';
const { execFileSync } = require('child_process');
const K = require('./lib');

async function setup(seed) {
  const G = await K.load({ seed });
  await K.newRun(G);
  G.say = () => {};
  const v = G.state.village; v.trust = v.trust || {}; v.gossip = v.gossip || [];
  const ids = (v.roster || []).filter(id => id !== G.villagerId && G.getPerson(id) && !G.getPerson(id).dead);
  const me = (G.data.villagers || []).find(x => x.id === G.villagerId);
  const setTemper = t => { if (me) { me.personality = me.personality || {}; me.personality.temperament = t; } };
  let n = 0;
  const story = (vid, o = {}) => {
    const g = { action: 'theft', dims: Object.assign({ honest: -15 }, o.dims || {}), heard: [vid], distortion: o.distortion || 0, day: G.state.scholar.day, partKey: 'test:' + (n++), noTrust: true };
    if (o.known !== false) g.pk = { [vid]: G.state.scholar.day };
    v.gossip.push(g); return g;
  };
  const cause = (vid, trust, honest) => { v.trust[vid] = trust; G.repOf(vid).honest = honest; };
  return { G, v, ids, story, cause, setTemper };
}

// determinism: same causes, opposite dice
async function dice(seed, control) {
  const { G, ids, story, cause, setTemper } = await setup(seed);
  if (control) {
    const read = G.confrontRead.bind(G);
    G.confrontRead = (vid, g) => { const r = read(vid, g); r.clears = Math.random() * 100 < r.lean + 50; return r; };
  }
  setTemper('steady');
  const out = [];
  for (const [i, rnd] of [[0, 0.001], [1, 0.999], [2, 0.001], [3, 0.999]]) {
    const vid = ids[i]; cause(vid, 30, 0); story(vid);
    const mr = Math.random; Math.random = () => rnd;
    try { out.push(!!(G.confrontGossip(vid) || {}).cleared); } finally { Math.random = mr; }
  }
  return out;
}

(async () => {
  const seed = Number(process.argv[2]) || 7;
  if (process.argv[3] === 'control') { console.log('RESULT ' + JSON.stringify(await dice(seed, true))); return; }
  const T = K.reporter('confront-causes');
  const { G, v, ids, story, cause, setTemper } = await setup(seed);
  const card = vid => (G.havenPersonActs(vid) || []).find(a => a.id === 'confront') || null;
  setTemper('steady');

  // 1. known only, through askAbout
  const a = ids[0]; cause(a, 90, 0);
  const ga = story(a, { known: false, distortion: 6 });
  T.ok('a story you do not know they carry offers no confront', !G.confrontStory(a) && !card(a), JSON.stringify(card(a)));
  let told = false;
  for (let i = 0; i < 40 && !told; i++) { const r = G.askAbout(a, 'gossip'); told = !!(r && r.gossip === ga); }
  T.ok('once they tell you of it (askAbout gossip) you know they carry it, and the card offers it', told && !!(ga.pk && ga.pk[a]) && G.confrontStory(a) === ga && !!card(a), JSON.stringify({ told, pk: ga.pk }));

  // 2. about someone else
  const b = ids[1]; cause(b, 50, 0);
  story(b, { dims: { who: ids[2], honest: -15 } });
  T.ok('gossip about someone else never offers a confront', !G.confrontStory(b) && !card(b));

  // 5. the card reads the causes in words
  const c0 = card(a);
  T.ok('the card line reads the causes in words: no numbers, no verdict', !!c0 && /trust|word/.test(c0.sub) && /story|happened/.test(c0.sub) && !/\d/.test(c0.sub) && !/clear|work|fail/i.test(c0.sub), c0 && c0.sub);

  // 6 and 7. once; cleared loses its teeth
  const r1 = G.confrontGossip(a);
  T.ok('honest standing, trust 90, a story grown in the telling: it clears, and the story loses its teeth (x0.4)', r1 && r1.cleared && ga.dims.honest === -6, JSON.stringify({ r1, dims: ga.dims }));
  const snap = JSON.stringify(ga), t0 = v.trust[a];
  const r2 = G.confrontGossip(a);
  T.ok('one confrontation per story: not offered again, a second press changes nothing', !card(a) && r2 == null && JSON.stringify(ga) === snap && v.trust[a] === t0);

  // 3. determinism, and its failing control
  const d = await dice(seed, false).catch(e => { console.warn(e); return null; });
  T.ok('same causes, opposite dice: the same outcome', !!d && d.every(x => x === d[0]), JSON.stringify(d));
  let c = null;
  try {
    const out = execFileSync(process.execPath, [__filename, String(seed), 'control'], { encoding: 'utf8', maxBuffer: 64 << 20 });
    const m = /RESULT (.*)/.exec(out); c = m ? JSON.parse(m[1]) : null;
  } catch (e) { console.warn('[test] control run', e && e.message); }
  T.ok('failing control: on the old roll the outcome moves with the dice', !!c && c.some(x => x !== c[0]), JSON.stringify(c));

  // 4. each cause moves it (fresh people, fresh stories)
  const run = (vid, trust, honest, temper, distortion) => { setTemper(temper); cause(vid, trust, honest); const g = story(vid, { distortion }); const r = G.confrontGossip(vid); return { cleared: !!(r && r.cleared), dims: g.dims.honest }; };
  const p = ids.slice(3);
  // (the swept numbers: base -50, view +10/-10, trust x0.4, temperament
  // +15..-15, growth 2 a retelling up to 20; each pair differs in one cause)
  const doubt = run(p[0], 90, -5, 'steady', 6);
  const believed = run(p[1], 90, 0, 'steady', 6);
  T.ok('they doubt your word: it hardens, and the story grows (x1.3); the same with your word believed clears (honest standing is a cause)', !doubt.cleared && doubt.dims === Math.round(-15 * 1.3) && believed.cleared, JSON.stringify({ doubt, believed }));
  const stranger = run(p[2], 20, 0, 'steady', 6);
  const trusted = run(p[3], 100, 0, 'steady', 6);
  T.ok('the same standing and story: barely trusted hardens, full trust clears (trust is a cause)', !stranger.cleared && trusted.cleared, JSON.stringify({ stranger, trusted }));
  const grown = run(p[4], 90, 0, 'steady', 11);
  const close = run(p[5], 90, 0, 'steady', 0);
  T.ok('the same standing and trust: a story grown in the telling clears, one close to what happened hardens', grown.cleared && !close.cleared, JSON.stringify({ grown, close }));
  const hard = run(p[6], 90, 0, 'prickly', 1);
  const warm = run(p[7], 90, 0, 'warm', 1);
  T.ok('the same standing and trust: a prickly confronter hardens it, a warm one clears it', !hard.cleared && warm.cleared, JSON.stringify({ hard, warm }));
  // 1b (last: spreading moves everyone's view). known by overhearing them at the fire (spreadGossip's fragments line)
  const o = ids[11] || ids[ids.length - 1]; const go = story(o, { known: false, distortion: 2 });
  const atHaven = G.scholarAtHaven();
  { const mr = Math.random; Math.random = () => 0; try { G.spreadGossip(); } finally { Math.random = mr; } }
  const lst = go.heard.find(x => x !== o);
  T.ok('overhearing them tell it at the fire: you know the teller and the listener carry it', atHaven && !!(go.pk && go.pk[o] && lst && go.pk[lst]) && G.confrontStory(o) === go, JSON.stringify({ atHaven, heard: go.heard, pk: go.pk }));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
