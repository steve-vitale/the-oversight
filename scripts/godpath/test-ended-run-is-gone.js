'use strict';
// AN ENDED RUN CANNOT BE CONTINUED (w16 2026-12-25). Break-it persistence 2
// (2026-10-08) found it broken twice: a run won at the Table kept its save, so
// Continue put the last question back and another ending could be picked, and a
// death that threw half way left the last save behind. Its own proof played an
// ending the game no longer has and matched source text that has since changed,
// so it proved nothing about today's game. This one plays today's: every way
// the Table ends, pressed through chooseTableOption from a run that was saved
// and reopened just before the last answer, and every place that catches a
// death that throws.
// "Gone" means nothing kept on the device still holds the run, and its save
// does not open.
// Usage: node scripts/godpath/test-ended-run-is-gone.js
const kept = {};
globalThis.localStorage = {
  getItem: (k) => (k in kept ? kept[k] : null),
  setItem: (k, v) => { kept[k] = String(v); },
  removeItem: (k) => { delete kept[k]; },
  key: (i) => Object.keys(kept)[i] || null,
  get length() { return Object.keys(kept).length; },
};
const K = require('./lib'), T = K.reporter('ended-run-is-gone');

(async () => {
  const G = await K.load({ seed: 72611 });
  const S = globalThis.Scattering.state;
  const quiet = () => {};
  let runs = 0;
  // Each case is its own run: an ended run stays ended, so none can be reused.
  const fresh = () => {
    for (const k of Object.keys(kept)) delete kept[k];
    G.over = false; G.won = false; G.tbfight = null;
    K.newRun(G);
    G.state.startedAt = 1700000000000 + (++runs) * 1000;
    G.say = quiet;
  };
  const saved = () => S.listSaves().map(r => r.key);
  // Any stored text that still holds a person's run, under any name.
  const holdsRun = () => Object.keys(kept).filter(k => {
    try { const v = JSON.parse(kept[k]); return !!(v && v.scholar); } catch (e) { return false; }
  });
  const gone = (label, key) => {
    T.ok(`${label}: the run is over`, G.over === true);
    T.ok(`${label}: nothing kept still holds the run`, saved().length === 0 && holdsRun().length === 0, holdsRun().join(', '));
    T.ok(`${label}: its save does not open`, G.load(key) === false);
  };

  // ---------------------------------------------------------------- 1
  T.section('1. Every way the Table ends');
  // Prepared: a full seat and a strong run's price, so a door can be walked to
  // its end; no grid fight in the walk. The choosing, ending and saving are real.
  const real = { seat: G.tableSeat, price: G.tablePrice, branch: G.tableBranch, trial: G.tableTrialByCombat, offer: G.podConscriptOffer, champ: G.podChampioned };
  let open = 30, moral = 'light';
  G.tableSeat = () => ({ seat: 'full', detail: {} });
  G.tablePrice = () => ({ open, terms: [], line: 'prepared' });
  G.tableBranch = () => ({ branch: moral, light: moral === 'light' ? 3 : 0, dark: moral === 'dark' ? 3 : 0, notes: [] });
  G.podConscriptOffer = null;
  const sheet = () => ((G.state.scholar || {}).tableChoices || {}).options || [];
  const sit = (path) => {
    fresh();
    G.state.systemArrived = true; G.state.scholar.day = 95;
    const pg = G.progState(); pg.table = {}; pg.tableDone = true;
    G.tableState().phase = 'paths';
    G.tableStartPath(path);
  };
  // walk(): answer until `stop` says to, always the option `pick` names.
  const walk = (pick, stop) => {
    for (let i = 0; i < 60 && !G.over && sheet().length && !stop(); i++) G.chooseTableOption(pick(sheet(), i).id);
  };
  const toFinals = (path) => {
    for (let n = 0; n < 24; n++) {
      sit(path);
      walk((o, i) => o[(n >> (i * 2)) % o.length] || o[0], () => ['finals', 'downgrade'].includes(G.tableState().phase));
      if (G.tableState().phase === 'finals') return true;
    }
    return false;
  };
  // last(): the run is saved with the last question open, reopened from that
  // save as Continue does, answered, and must then be gone.
  const last = (label, id, want) => {
    G.save();
    const key = saved()[0];
    const opened = !!key && G.load(key) === true;
    T.ok(`${label}: before the answer, Continue reopens the question`, opened && sheet().some(o => o.id === id), JSON.stringify(sheet().map(o => o.id)));
    G.say = quiet;
    G.chooseTableOption(id);
    T.ok(`${label}: ends as ${want.result}`, G.tableState().result === want.result && G.won === want.won, JSON.stringify([G.tableState().result, G.won, G.tableState().phase]));
    gone(label, key);
  };
  for (const path of ['beloved', 'indispensable', 'witness', 'defiant']) {
    if (!toFinals(path)) { T.ok(`${path}: a door that can be walked to its end`, false); continue; }
    last(`won, ${path}`, sheet()[0].id, { result: 'won', won: true });
  }
  moral = 'dark';
  if (toFinals('beloved')) last('won, the dark side', sheet()[0].id, { result: 'won', won: true });
  else T.ok('the dark side: a door that can be walked to its end', false);
  moral = 'light';
  G.podChampioned = () => true;
  if (toFinals('beloved')) {
    G.chooseTableOption('final:poddemand');
    last('won, the pods opened', 'demandprice:standing', { result: 'won', won: true });
  } else T.ok('the pods: a door that can be walked to its end', false);
  G.podChampioned = real.champ;
  // The key's ending: the Network is down before the sheet is drawn.
  const finals = G.tableFinals;
  G.tableFinals = function () { this.progState().networkFallen = true; return finals.apply(this, arguments); };
  if (toFinals('beloved')) last('won, the hosts', 'final:hosts', { result: 'won', won: true });
  else T.ok('the hosts: a door that can be walked to its end', false);
  G.tableFinals = finals;
  // A door lost, a smaller one walked to its end.
  open = 30;
  if (toFinals('beloved')) {
    G.tableState().failedDoors = ['feared'];
    last('a smaller door', sheet()[0].id, { result: 'downgraded', won: false });
  }
  // Every door lost: the last failed answer ends the run by itself.
  open = -60;
  {
    sit('assimilated');
    let before = null, id = null;
    walk((o) => { G.save(); before = saved()[0]; id = o[0].id; return o[0]; }, () => {
      const t = G.tableState();
      if (t.phase === 'challenge') t.failedDoors = ['feared', 'indispensable', 'beloved', 'witness', 'defiant', 'relay', 'storm'];
      return false;
    });
    T.ok('nothing left: ends as rockbottom', G.tableState().result === 'rockbottom' && G.won === false, JSON.stringify([G.tableState().result, G.tableState().phase, id]));
    gone('nothing left', before);
  }
  G.tableSeat = real.seat; G.tablePrice = real.price; G.tableBranch = real.branch; G.podConscriptOffer = real.offer;

  // ---------------------------------------------------------------- 2
  T.section('2. A death that throws');
  // Each place that catches a death is reached by its own way in, with the
  // passing of the mantle made to throw. Nothing cheats death here.
  const dies = (label, go) => {
    fresh();
    G.save();
    const key = saved()[0];
    T.ok(`${label}: there was a save to come back to`, !!key && holdsRun().length > 0);
    const pd = G.playerDeath, cheat = G.maybeCheatDeath;
    let threw = 0;
    G.playerDeath = () => { threw++; throw new Error('the mantle broke'); };
    G.maybeCheatDeath = () => false;
    try { go(G.state.scholar); } catch (e) { T.ok(`${label}: the error stays inside`, false, e.message); }
    finally { G.playerDeath = pd; G.maybeCheatDeath = cheat; }
    T.ok(`${label}: this death was really reached`, threw > 0, String(threw));
    gone(label, key);
  };
  dies('on the way home', (s) => { s.health = 0; G.returnToVillage(); });
  dies('in the night', (s) => { s.kcal = 0; s.health = 0; G.endDay(); });
  dies('in a fight', (s) => { K.fight(G, 'hushwolf'); const p = G.tbFighter('p'); p.hp = 0; p.alive = false; s.health = 0; G.tbEnd('lost'); });
  dies('in the arena', () => { G.arenaDeath('the arena'); });
  dies('in a contest', () => {
    const c = G.data.contests.find(x => x.id === 'blood_pit') || G.data.contests[0];
    G.state.activeContest = { contestId: c.id, participant: 'player', participants: ['player'], round: 1, log: [] };
    G._contestDie(G.state.activeContest, 'the end of it');
  });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
