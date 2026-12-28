'use strict';
// RECORDS FROM THE PLAY LOOP (ledger C13, metaProgression). The original kept
// every run's records (metaProgression.js) behind the title screen's Records
// button; the play loop's ••• menu now reaches the same list mid-run, its row
// saying how much is remembered from the live Game.metaSummary, and Back
// returns to the day (app.js recordsScreen(back); the press is proven by touch
// in the browser check). Every count is the engine's; nothing here keeps its own.
const K = require('./lib'), T = K.reporter('playloop-records');
const fs = require('fs'), path = require('path'), vm = require('vm');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 1228) });
  K.newRun(G);
  const el = () => ({ classList: { add() {}, remove() {}, toggle() {} }, style: {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, addEventListener() {} });
  const had = [globalThis.document, globalThis.window, globalThis.localStorage];
  try {
    globalThis.document = { body: el(), head: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
    globalThis.window = globalThis.window || globalThis;
    const store = {}; globalThis.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
    vm.runInThisContext(fs.readFileSync(path.join(K.ROOT || path.resolve(__dirname, '..', '..'), 'src', 'js', 'playloop.js'), 'utf8'), { filename: 'playloop.js' });
    const PL = globalThis.Scattering.PlayLoop;
    const row = () => { PL.ui.menu = true; const r = el(); r.innerHTML = ''; PL.render(r, G.status()); PL.ui.menu = false; const m = /data-pl-menu="records"[^>]*><span>([^<]*)<\/span>/.exec(r.innerHTML); return m ? m[1] : null; };

    T.section('the ••• menu reaches the records');
    G._metaCache = null; G.metaReset && G.metaReset();
    const sum0 = G.metaSummary();
    T.ok('setup: there are records to keep and none kept', sum0.total > 10 && sum0.unlocked === 0, JSON.stringify({ total: sum0.total, unlocked: sum0.unlocked }));
    const r0 = row();
    T.ok('a Records row is in the menu, saying none of all', r0 === `Records · 0 of ${sum0.total}`, r0);
    const id = G.metaList().find(a => !a.unlocked && a.cat === 'flora') || G.metaList().find(a => !a.unlocked);
    G.metaUnlock(id.id);
    const sum1 = G.metaSummary(), r1 = row();
    T.ok('a record kept is counted at once, from the engine\'s own summary', sum1.unlocked === 1 && r1 === `Records · 1 of ${sum1.total}`, r1);
    const real = G.metaSummary;
    G.metaSummary = () => ({ total: 0, unlocked: 0, byCat: {} });
    T.ok('control: with nothing to count the row is still there, without a number', row() === 'Records');
    G.metaSummary = real;

    T.section('the menu keeps its other rows');
    PL.ui.menu = true; const r = el(); r.innerHTML = ''; PL.render(r, G.status()); PL.ui.menu = false;
    const keys = [...r.innerHTML.matchAll(/data-pl-menu="(\w+)"/g)].map(m => m[1]);
    T.ok('Pack, the Codex, You, Records, Classic view and Settings, in that order', JSON.stringify(keys.filter(k => k !== 'people')) === JSON.stringify(['pack', 'codex', 'you', 'records', 'classic', 'settings']), keys.join());
    const src = fs.readFileSync(path.join(K.ROOT || path.resolve(__dirname, '..', '..'), 'src', 'js', 'playloop.js'), 'utf8');
    T.ok('its press opens the title screen\'s records and comes back to the day', /k === 'records' && u\.recordsScreen\) u\.recordsScreen\(\(\) => rerender\(\)\)/.test(src));
  } finally {
    for (const [k, v] of [['document', had[0]], ['window', had[1]], ['localStorage', had[2]]]) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; }
  }
  T.done();
})();
