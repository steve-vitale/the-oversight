'use strict';
// test-landing-r383-secret-plain-20261219.js -- R383 proof.
// Blank (r379 Q3 outcome-derail 1/3): Greta answered comfort
// "Thank you for trusting me" with "Why do you ask? Saying it out
// loud — I didn't think it would help…". Root cause: the secret
// handler wraps the authored reply in voiceLine, whose merged
// voice-state openers include betrayed "Why do you ask? " /
// "What's this about? " (characterGen voice.states.betrayed) —
// a suspicion question stacked on a confession answer reverses
// its meaning. Fix: secret replies speak plain (the authored
// line verbatim), same shape as voiceLine's ask_favor guard.
// Cases (engine, real Game, betrayed-state villager, decoration
// RNG forced on with Math.random=0.01):
// (1) secret:comfort line is EXACTLY a comfort-pool member
//     (RED pre-fix: voice decoration prefixes/suffixes it);
// (2) secret:promise exact pool member (RED pre-fix);
// (3) secret:silence exact pool member (RED pre-fix);
// (4) secret:offer exact pool member (RED pre-fix);
// (5) secret:deflect exact authored line (RED pre-fix);
// (6) control: ordinary voiceLine still decorates the same
//     villager (voice not killed globally; passes both ways).
const K = require('./godpath/lib');
const T = K.reporter('R383 secret replies speak plain (engine)');
const POOLS = {
  promise: [
    'Thank you. ...I needed someone to know, and I needed it to stop there.',
    'I needed someone to know — just one person. Thank you for being that person.',
    'Thank you. I needed someone to know, and now someone does. Please keep it there.',
    'Thank you for hearing it. I needed someone to know — and I needed it to stop with you.',
  ],
  comfort: [
    'It helps, just saying it out loud. ...Thanks for not looking away.',
    "Saying it out loud — I didn't think it would help. It does. ...Thanks for not looking away.",
    "You're the first person I've told. ...Thanks for not looking away.",
    'I carried that a long time. ...Thanks for not looking away.',
  ],
  offer: [
    "Just knowing someone knows helps. ...If it ever matters, you'll know first.",
    "It helps. Just knowing someone knows helps, and that's enough for now. If it ever matters, I'll come to you first.",
    "Having someone else hold a corner of it — Just knowing someone knows helps. ...You'll hear it from me first.",
    "Thank you for offering. Just knowing someone knows helps — and you'll know first if it matters.",
  ],
  silence: [
    "...Thanks. ...That's enough, for now.",
    "...Yeah. ...That's enough, for now. Thank you for sitting with it.",
    "...I don't need words for it. That's enough, for now.",
    "...Just sit with me a minute. ...That's enough, for now.",
  ],
  deflect: ['...Right. Forget I said anything.'],
};
function stripQuotes(s) {
  let t = String(s || '').trim();
  if (t.length >= 2 && t.startsWith('"') && t.endsWith('"')) t = t.slice(1, -1);
  return t;
}
(async () => {
  const G = await K.load({ seed: 38307 });
  const store = new Map();
  globalThis.localStorage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
  const seededRandom = Math.random;
  let v, _used;
  function freshRun() {
    // One secret sitting per run: on current master a second
    // staged secret opener does not fire for another villager
    // (r125 proof harness breaks the same way on unmodified
    // base — pre-existing, named in the r383 evidence gate).
    K.newRun(G);
    v = G.state.village;
    const s = G.state.scholar;
    s.languages = { english: 2 }; s.langExposure = {};
    s.day = 4; s.dayTicks = 0; G.dayPart = 0; s.kcal = 6000; s.health = 100; s.hydration = 100;
    s.mx = 4; s.my = 4; s.insideHaven = false;
    v.away = {}; v.engaged = {}; v.promises = {}; v.favorLedger = {};
    _used = new Set();
  }
  function secretSitting() {
    for (let attempt = 0; attempt < 12; attempt++) {
      const vid = v.roster.find(id => id !== G.villagerId && !_used.has(id) && !G.getPerson(id).dead);
      if (!vid) throw Error('setup: no fresh roster villager left');
      _used.add(vid);
      const p = G.getPerson(vid);
      p.languages = { native: 'english' };
      v.away = {}; v.trust = v.trust || {}; v.trust[vid] = 90;
      // Betrayed voice state: a broken promise inside 7 days is
      // what put "Why do you ask?" in Greta's opener pool.
      v.memory = v.memory || {};
      v.memory[vid] = [{ t: 'promise_broken', day: 3 }];
      const proto = G.synthPrototype(p);
      proto.secret = "I don't actually know how to swim and I'm terrified someone will find out.";
      p.prototype = proto;
      Math.random = () => 0.05;
      let st = null;
      try { st = G.startConvo(vid); } finally { Math.random = seededRandom; }
      if (st && typeof st.line === 'string' && st.line.indexOf('Can I tell you something?') >= 0) return vid;
      try { G.endConvo(vid, 'done'); } catch (e) { /* sitting already over */ }
    }
    throw Error('setup: no secret opener in 12 villagers');
  }
  let controlVid = null;
  for (const kind of ['comfort', 'promise', 'silence', 'offer', 'deflect']) {
    freshRun();
    const vid = secretSitting();
    controlVid = vid;
    const mods = G.voiceMods(vid);
    Math.random = () => 0.01; // decoration gate + opener pick forced on
    let r = null;
    try { r = G.convoTurn(vid, 'secret:' + kind); } finally { Math.random = seededRandom; }
    const line = stripQuotes(r && r.line);
    console.log('  ' + kind + ' mods=' + JSON.stringify(mods) + ' line=' + JSON.stringify(r && r.line));
    T.ok('R383 secret:' + kind + ' speaks the authored line verbatim (no voice decoration)',
      POOLS[kind].includes(line),
      'line=' + JSON.stringify(r && r.line));
    try { G.endConvo(vid, 'done'); } catch (e) { /* sitting over */ }
  }
  // (6) control: voice itself is alive for ordinary lines.
  Math.random = () => 0.01;
  let decorated = null;
  try { decorated = G.voiceLine(controlVid, '"The pantry held through the night."'); }
  finally { Math.random = seededRandom; }
  console.log('  control voiceLine: ' + JSON.stringify(decorated));
  T.ok('R383 control: ordinary voiceLine still decorates',
    decorated !== '"The pantry held through the night."',
    'decorated=' + JSON.stringify(decorated));
  T.done();
})().catch(e => { console.error('HARNESS ERROR:', e); process.exit(2); });
