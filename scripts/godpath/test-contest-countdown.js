'use strict';
// THE CONTEST COUNTDOWN AT FIRST LIGHT (ledger C2, contests). The classic
// status card kept a row while a grab was announced: the contest, everyone
// taken, and how many days (Steve 2026-10-05: "visible countdown so player
// knows what's coming"; 2026-10-06: "the countdown is the dread"). The play
// loop heard it once in the System's line. Now first light leads with it
// (playloop-contest.js countdown, read in playloop.js dawnScreen):
// - from the engine's own announcement (fireContest), the contest's name and
//   who is taken, by name, and when;
// - every one taken is named, the bearer as "you";
// - no grab pending, no line (control); a line said at dawn is not dropped.
const K = require('./lib'), T = K.reporter('contest-countdown');
const fs = require('fs'), path = require('path'), vm = require('vm');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 1228), narration: true });
  K.newRun(G);
  const s = G.state.scholar;
  G.state.systemArrived = true; s.day = 20; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null;
  G.state.activeContest = null; G.state.pendingContest = null; G.state.worldMonsters = [];
  const el = () => ({ classList: { add() {}, remove() {}, toggle() {} }, style: {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, addEventListener() {} });
  const had = [globalThis.document, globalThis.window, globalThis.localStorage];
  try {
    globalThis.document = { body: el(), head: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
    globalThis.window = globalThis.window || globalThis;
    globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
    const ROOT = K.ROOT || path.resolve(__dirname, '..', '..');
    for (const f of ['playloop.js']) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'src', 'js', f), 'utf8'), { filename: f });
    const S = globalThis.Scattering, CX = S.PlayLoopContest, PL = S.PlayLoop;
    const dawn = () => { const r = el(); r.innerHTML = ''; PL.ui.night = false; PL.ui.menu = false; PL.render(r, G.status()); const m = /class="pl-cast-strip[^"]*"[^>]*><span class="pl-cast-line">([^<]*)<\/span>/.exec(r.innerHTML); return { html: r.innerHTML, first: m ? m[1] : '' }; };

    T.section('no grab, no countdown');
    T.ok('control: nothing pending says nothing', CX.countdown(G) === '');
    const before = dawn();
    T.ok('control: first light does not mention a grab', !/the grab takes/.test(before.html), before.first);

    T.section('a grab announced by the engine');
    const roster = G.state.village.roster.map(r => r.id || r).filter(v => v !== G.villagerId && v !== 'player');
    const contest = G.contestPool().find(c => c.id === 'lies');
    G.fireContest(contest);
    const pc = G.state.pendingContest;
    T.ok('setup: fireContest leaves a pending grab for the next dawn', !!pc && pc.firesDay === s.day + 1, JSON.stringify(pc));
    const ids = (pc.participants && pc.participants.length) ? pc.participants : [pc.participant];
    const names = ids.map(id => id === 'player' ? 'you' : G.displayName(id));
    const line = CX.countdown(G);
    T.ok('it names the contest, everyone taken and when', line.includes(contest.name) && names.every(n => line.includes(n)) && /at the next dawn: the grab/.test(line), line);
    const d = dawn();
    T.ok('first light leads with it', d.first.replace(/&amp;/g, '&') === line, JSON.stringify({ first: d.first, line }));

    T.section('everyone taken, the bearer as you');
    G.state.pendingContest = Object.assign({}, pc, { participant: 'player', participants: ['player', roster[0], roster[1]], firesDay: s.day + 3 });
    const many = CX.countdown(G);
    T.ok('three taken: you, and both by name, in three days', /takes you, /.test(many) && /in 3 days:/.test(many) && many.includes(G.displayName(roster[0])) && many.includes(' and ' + G.displayName(roster[1])) , many);
    G.state.pendingContest = Object.assign({}, pc, { firesDay: s.day });
    T.ok('on the day itself, today', / today: the grab/.test(CX.countdown(G)), CX.countdown(G));
    G.state.pendingContest = null;
    T.ok('control: once it is no longer pending the line is gone', CX.countdown(G) === '' && !/the grab takes/.test(dawn().html));
  } finally {
    for (const [k, v] of [['document', had[0]], ['window', had[1]], ['localStorage', had[2]]]) { if (v === undefined) delete globalThis[k]; else globalThis[k] = v; }
  }
  T.done();
})();
