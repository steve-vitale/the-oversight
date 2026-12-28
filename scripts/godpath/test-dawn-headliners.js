'use strict';
// THE STAGE'S HEADLINERS AT FIRST LIGHT (ledger C2, stageBeats). The classic
// Haven panel kept a line of the headliners last reported: each one's name,
// which way from Haven, and the days left (or coming for Haven). The play
// loop answered the stage's choice as an evening ask but never said who was
// out there. Now stageBeats.js stageHeadlinerLine says it once, for both, and
// first light reads it (playloop.js dawnScreen):
// - after the dawn that fires the wake stage, the line names the headliner,
//   where it is from Haven and its days left, from the engine's own record;
// - first light carries the same line in its opened list;
// - a headliner that has claimed ground says so, never "0 days left";
// - no headliner, no line (control).
const K = require('./lib'), T = K.reporter('dawn-headliners');
const fs = require('fs'), path = require('path'), vm = require('vm');

(async () => {
  const seed = Number(process.env.SEED || 20261115);
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  try { G.endDay(); } catch (e) { T.ok('endDay ran', false, e.message); }
  const hl = G.stageHeadliners();
  T.ok('setup: the wake stage put a headliner on the map', hl.length >= 1, JSON.stringify(hl));
  const line = G.stageHeadlinerLine();
  const h = hl[0] || {};
  T.ok('the line names it, which way from Haven and its days left', line.includes(h.name) && line.includes(G._stageDirection(h.tx, h.ty)) && new RegExp(`${h.daysLeft} days? left`).test(line) && /They can move\.$/.test(line), line);

  const el = () => ({ classList: { add() {}, remove() {}, toggle() {} }, style: {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, addEventListener() {} });
  const had = [globalThis.document, globalThis.window, globalThis.localStorage];
  try {
    globalThis.document = { body: el(), head: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
    globalThis.window = globalThis.window || globalThis;
    globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
    vm.runInThisContext(fs.readFileSync(path.join(K.ROOT || path.resolve(__dirname, '..', '..'), 'src', 'js', 'playloop.js'), 'utf8'), { filename: 'playloop.js' });
    const PL = globalThis.Scattering.PlayLoop;
    const dawn = () => { const r = el(); r.innerHTML = ''; PL.ui.night = false; PL.ui.menu = false; PL.ui.dawnCastOpen = true; PL.render(r, G.status()); return r.innerHTML.replace(/&amp;/g, '&').replace(/&quot;/g, '"'); };
    const html = dawn();
    T.ok('first light carries the line', html.includes(line), html.slice(0, 400));

    const rec = G.stageBeatsState().headliners.find(r => r.hlId === h.hlId);
    const was = rec.status; rec.status = 'claimed';
    const claimed = G.stageHeadlinerLine();
    T.ok('a headliner that claimed ground says so, never "0 days left"', /claimed ground there/.test(claimed) && !/0 days left/.test(claimed), claimed);
    rec.status = was;
  } finally {
    for (const [k, v] of [['document', had[0]], ['window', had[1]], ['localStorage', had[2]]]) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; }
  }

  T.section('failing control: no headliner out');
  {
    const st = G.stageBeatsState(), keep = st.headliners;
    st.headliners = [];
    T.ok('control: no headliner, no line', G.stageHeadliners().length === 0 && G.stageHeadlinerLine() === '');
    st.headliners = keep;
  }
  T.done();
})();
