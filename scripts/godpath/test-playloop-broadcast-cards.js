'use strict';
// THE BROADCAST CARDS IN THE PLAY LOOP'S PICTURE (lane long, 2026-12-28).
// When a broadcast starts, drama.js shows a title card (2 s) and a name card
// (2.6 s). In the classic view they stand over the grid. In the play loop the
// picture is a short strip whose top carries the place's pills, LIVE among
// them, and the classic title card, centred at 38%, covered them both. Now:
// - in the play loop (body.playloop) the title card is one slim line just
//   under the screen's pills, and the name card follows it there once it has
//   gone (a contest's picture is ~115 px: the pills sit in its middle);
// - both say the same things: LIVE, the kind, the show; the name and title;
// - control: outside the play loop (a fight drops body.playloop, the classic
//   view never has it) the classic cards are unchanged.
const K = require('./lib'), T = K.reporter('playloop-broadcast-cards');
const fs = require('fs'), path = require('path'), vm = require('vm');

const root = K.ROOT || path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(root, 'src', 'js', 'drama.js'), 'utf8');

function load(playloop) {
  const made = [], timers = [];
  const el = () => {
    const e = { style: { cssText: '' }, children: [], classList: { add() {}, remove() {}, contains: (c) => c === 'playloop' && playloop }, setAttribute() {}, appendChild(c) { this.children.push(c); }, remove() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 190 }) };
    Object.defineProperty(e, 'innerHTML', { set(v) { e._html = v; }, get() { return e._html || ''; } });
    made.push(e);
    return e;
  };
  const body = el();
  const sandbox = {
    console, setTimeout: (fn, ms) => { timers.push({ fn, ms }); return 0; }, clearTimeout() {}, requestAnimationFrame: () => 0,
    matchMedia: () => ({ matches: false }), getComputedStyle: () => ({}),
    document: { body, head: el(), createElement: el, getElementById: () => null, querySelector: (q) => (playloop && q === '.pl .pl-pills' ? { getBoundingClientRect: () => ({ top: 52, bottom: 84, left: 20, right: 370 }) } : null), querySelectorAll: () => [], contains: () => true, addEventListener() {} },
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox; sandbox.Scattering = {};
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox, { filename: 'drama.js' });
  const D = sandbox.Scattering.Drama;
  const spawned = [];
  const real = D.spawn;
  D.spawn = function (html, css, anim, dur, layer) { spawned.push({ html, css, anim, dur }); return real.call(this, html, css, anim, dur, layer); };
  return { D, spawned, timers };
}

try {
  let { D, spawned, timers } = load(true);
  D.broadcastFlash({ type: 'entry', showName: 'Lie Detector', kind: 'contest-watch' });
  const t0 = timers.length;
  D.broadcastFlash({ type: 'lowerthird', name: 'Cameron', title: 'Villager, Doomed' });
  const entry = spawned.find(s => s.anim === 'drama-broadcast-entry');
  T.ok('play loop: the title card is one slim line just under the pills (their foot at 84 px: top 90 px)', !!entry && /top:90px/.test(entry.css) && !/bottom:|top:38%/.test(entry.css) && entry.dur === 2000, entry && entry.css);
  T.ok('it still says LIVE, the kind and the show', !!entry && /● LIVE/.test(entry.html) && /CONTEST — LIVE COVERAGE/.test(entry.html) && /Lie Detector/.test(entry.html), entry && entry.html.slice(0, 200));
  const early = spawned.find(s => s.anim === 'drama-broadcast-lowerthird'), wait = timers.slice(t0).find(t => t.ms >= 1900 && t.ms <= 2200);
  T.ok('play loop: the name card waits for the title line to go (they share the band)', !early && !!wait, { early: !!early, timers: timers.map(t => t.ms) });
  if (wait) wait.fn();
  const low = spawned.find(s => s.anim === 'drama-broadcast-lowerthird');
  T.ok('then it shows in the same place: the name and the title, one line', !!low && /top:90px/.test(low.css) && /CAMERON/.test(low.html) && /Villager, Doomed/.test(low.html) && low.dur === 2600, low && low.css);
  ({ D, spawned } = load(false));
  D.broadcastFlash({ type: 'entry', showName: 'Lie Detector', kind: 'contest-watch' });
  D.broadcastFlash({ type: 'lowerthird', name: 'Cameron', title: 'Villager, Doomed' });
  const e2 = spawned.find(s => s.anim === 'drama-broadcast-entry'), l2 = spawned.find(s => s.anim === 'drama-broadcast-lowerthird');
  T.ok('control: outside the play loop the classic title card is unchanged (centred at 38%, its flavour line)', !!e2 && /top:38%/.test(e2.css) && /This is television, not your life/.test(e2.html), e2 && e2.css);
  T.ok('control: and the classic name card at 12% from the foot', !!l2 && /bottom:12%/.test(l2.css), l2 && l2.css);
} catch (e) { T.ok('ran', false, e.stack); }
T.done();
