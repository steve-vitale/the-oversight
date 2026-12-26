'use strict';
// AN ENDED RUN CANNOT BE CONTINUED (w16 2026-12-25). Break-it persistence 2
// (2026-10-08) found it broken twice: a run won at the Table kept its save, so
// Continue put the last question back and another ending could be picked, and a
// death that threw half way left the last save behind. Its own proof played an
// ending the game no longer has and matched source text that has since changed,
// so it proved nothing about today's game. This one plays today's: every way
// the Table ends, pressed through chooseTableOption from a run that was saved
// and reopened just before the last answer, and every place the bearer can die,
// with the death made to throw. Then the same places with a death that goes
// through, and with one that is cheated: both must be as they always were.
// Last, an error once the mantle has passed: a living bearer keeps their run.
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
  // Each place is reached by its own way in.
  const roster = () => ((G.state.village || {}).roster || []).filter(id => id !== G.villagerId);
  const sick = (id) => (s) => { G.applyStatus('scholar', id, {}); const st = G.seList('scholar').find(x => x.id === id); st.dayPartsLeft = 1; s.health = 1; G.tickStatuses('scholar', 'dayPart'); };
  const link = (kind, stage) => { const b = roster()[0]; G.state.phoenixLink = { stage, kind, bearerIsPlayer: kind === 'villager-protests', bearer: b, victim: kind === 'villager-protests' ? b : G.villagerId, beats: 0, deadline: 99 }; };
  const WAYS = {
    'on the way home': (s) => { s.health = 0; G.returnToVillage(); },
    'in the night': (s) => { s.kcal = 0; s.health = 0; G.endDay(); },
    'in a fight': (s) => { const kept = G.state.village.roster.slice(); K.fight(G, 'hushwolf'); G.state.village.roster = kept; const p = G.tbFighter('p'); p.hp = 0; p.alive = false; s.health = 0; G.tbEndCheck(); },
    'in the arena': (s) => { s.health = 0; G.arenaDeath('the arena'); },
    'in a contest': () => {
      const c = G.data.contests.find(x => x.id === 'blood_pit') || G.data.contests[0];
      G.state.activeContest = { contestId: c.id, participant: 'player', participants: ['player'], round: 1, log: [] };
      G._contestDie(G.state.activeContest, 'the end of it');
    },
    'hurt at home': () => { G.hurtVillager('player', 999, 'a raid'); },
    'on a hunt': (s) => { s.health = 0; G.encScholarDeathGate('the hunt'); },
    'in their own pit': (s) => {
      const from = G.map, x = from.px + (from.px > 4 ? -1 : 1), tile = from.tiles[from.py][x], roll = Math.random;
      s.day = 9; s.health = 1; tile.traps = [{ recipeId: 'pit_trap', setDay: 1, uses: 1 }];
      Math.random = () => 0.1; try { G.travelTo(x, from.py, true); } finally { Math.random = roll; }
    },
    'of the trembles': sick('trembles'),
    'of lockjaw': sick('lockjaw'),
    'a link torn free': () => { link('villager-protests', 'struggle'); G.phoenixStruggleRelease(); },
    'a link let go': () => { link('player-protests', 'struggle'); G.phoenixStruggleRelease(); },
    'a life given': () => { link('player-protests', 'choice'); G.phoenixChooseGive(); },
  };
  const FIRE = ['a link torn free', 'a link let go', 'a life given']; // the fire is the cheat: nothing answers after it
  const real2 = { pd: G.playerDeath, cheat: G.maybeCheatDeath, warn: console.warn };
  const go = (label, death, cheat) => {
    fresh();
    G.save();
    const key = saved()[0], who = G.villagerId, warned = [];
    let deaths = 0;
    // Like the real one, it does nothing once the run is over.
    G.playerDeath = function () { if (this.over) return; deaths++; return death.apply(this, arguments); };
    G.maybeCheatDeath = cheat;
    console.warn = (...a) => { warned.push(a.map(String).join(' ')); };
    let threw = null;
    try { WAYS[label](G.state.scholar); } catch (e) { threw = e; }
    finally { G.playerDeath = real2.pd; G.maybeCheatDeath = real2.cheat; console.warn = real2.warn; }
    return { key, who, deaths, threw, warned };
  };
  for (const label of Object.keys(WAYS)) {
    const r = go(label, () => { throw new Error('the mantle broke'); }, () => false);
    T.ok(`${label}: there was a save, the death was reached once, and the error stays inside`, !!r.key && r.deaths === 1 && !r.threw, `${r.deaths} ${r.threw && r.threw.stack}`);
    T.ok(`${label}: the error is reported`, r.warned.some(w => /the mantle broke/.test(w)), r.warned.join(' / '));
    gone(label, r.key);
  }

  // ---------------------------------------------------------------- 3
  T.section('3. A death that goes through, and one that does not');
  for (const label of Object.keys(WAYS)) {
    const r = go(label, real2.pd, () => false);
    G.save();
    T.ok(`${label}: the mantle passes once and the run goes on`, r.deaths === 1 && !r.threw && G.over === false && G.villagerId !== r.who && saved().length === 1 && G.load(saved()[0]) === true, JSON.stringify([r.deaths, G.over, G.villagerId, r.who, String(r.threw)]));
    if (FIRE.includes(label)) continue;
    const c = go(label, real2.pd, function () { this.state.scholar.health = 1; return true; });
    T.ok(`${label}: cheated, the same person lives on`, c.deaths === 0 && !c.threw && G.over === false && G.villagerId === c.who && saved().length === 1, JSON.stringify([c.deaths, G.over, G.villagerId, c.who, String(c.threw)]));
  }
  // The phoenix's own way back, uncheated: the clause burns a willing neighbour.
  {
    fresh(); G.save();
    const who = G.villagerId, v = G.state.village;
    K.giveAbility(G, 'phoenix_clause');
    for (const id of roster()) { v.trust[id] = 100; (v.trustIn = v.trustIn || {})[id] = 100; }
    const had = v.roster.length;
    G.hurtVillager('player', 999, 'a raid');
    T.ok('the phoenix brings the bearer back, and someone burned for it', G.over === false && G.villagerId === who && G.state.scholar.health > 0 && G.state.village.roster.length === had - 1, JSON.stringify([G.over, G.villagerId === who, G.state.scholar.health, had, G.state.village.roster.length, G.state.phoenixLink]));
  }

  // ---------------------------------------------------------------- 4
  T.section('4. An error after the mantle has passed');
  // Somebody living carries on by then, so the run is theirs. sound(): they are
  // whole, nothing of the dead bearer's body is on them, and their run is saved,
  // opens again and plays another day.
  const sound = (label, r, theirs) => {
    const s = G.state.scholar, v = G.state.village, heir = G.villagerId, last = (v.mantleOf || []).slice(-1)[0] || {};
    const whole = {
      goesOn: !G.over && !r.threw && r.deaths === 1 && heir !== r.who && v.roster.includes(heir) && !v.roster.includes(r.who),
      body: s.villagerId === heir && s.health > 0 && s.health <= G.maxHealth() && s.kcal === 1500 && s.trauma >= 10 && !s.statuses.length && !s.diseases.length && s.stats.str >= 5,
      place: s.mx === 4 && s.my === 4 && G.map.px === (v.px ?? 4) && G.map.py === (v.py ?? 4) && s.insideHaven === true,
      kit: JSON.stringify(s.abilities.map(a => a.id)) === JSON.stringify(theirs.abilities[heir] || []) && s.inventory.concat(Object.values(s.equipped)).every(i => !i || i.itemId !== 'the_dead_bearers_own') && !(v.npcXp || {})[heir],
      books: last.to === heir && last.from === r.who && v.trust[heir] >= 10 && G.lineage().slice(-1)[0].villagerId === r.who,
      closed: !G.state.journey && !(G.tbfight && !G.tbfight.over) && !G.pendingEncounter,
    };
    const bad = Object.keys(whole).filter(k => !whole[k]);
    T.ok(`${label}: whoever took it up is whole`, !bad.length, bad.join(', ') + ' ' + JSON.stringify([G.over, String(r.threw), r.deaths, r.who, heir, s.villagerId, s.health, s.kcal, s.trauma, s.mx, s.my]));
    T.ok(`${label}: the error is reported`, r.warned.some(w => /too late to matter/.test(w)), r.warned.slice(0, 3).join(' / '));
    const key = saved()[0], day = s.day;
    // The death itself saves partway; what came after that must be kept too.
    const kept = JSON.parse(localStorage.getItem(key) || '{}').scholar || {};
    T.ok(`${label}: the save is the run as it now stands`, kept.villagerId === heir && kept.trauma === s.trauma, JSON.stringify([kept.villagerId, heir, kept.trauma, s.trauma]));
    const opened = !!key && saved().length === 1 && G.load(key) === true && G.villagerId === heir && G.state.scholar.villagerId === heir && G.state.scholar.health > 0;
    G.say = quiet; G.tbfight = G.tbfight && G.tbfight.over ? null : G.tbfight;
    if (opened) G.endDay();
    T.ok(`${label}: their run opens from its save and plays another day`, opened && !G.over && G.state.scholar.day === day + 1 && G.villagerId === heir, JSON.stringify([opened, G.over, day, G.state.scholar.day]));
  };
  const late = () => { throw new Error('too late to matter'); };
  const abilitiesNow = () => ({ abilities: JSON.parse(JSON.stringify(G.state.village.npcAbilities || {})) });
  const stage = (label, spoil) => {
    let theirs = null;
    const r = go(label, function () {
      const who = this.villagerId;
      theirs = abilitiesNow();
      this.state.scholar.inventory.push({ itemId: 'the_dead_bearers_own', units: 1, name: 'theirs' });
      this.state.journey = this.state.journey || { prepared: true };
      return spoil.call(this, () => this.villagerId !== who, arguments);
    }, () => false);
    return [r, theirs || { abilities: {} }];
  };
  for (const label of Object.keys(WAYS)) {
    const [r, theirs] = stage(label, function (_, args) { real2.pd.apply(this, args); this.state.scholar.trauma++; late(); });
    sound(`${label}, an error at the very end`, r, theirs);
  }
  // Any one of the steps that follow the mantle, failing by itself.
  // (Not here: mantleBecome, which catches itself, and what it asks of others is;
  // takeRosterSnapshot, caught together with composeWakeCard.)
  const STEPS = ['say', 'abilityDef', 'trackLevelFor', 'isLevelUpSheet', 'evolutionsWaiting', 'plantsKnownBy', 'learnSkill', 'npcLangs', 'migrateKeepsakes', 'keepsakeInherit', 'occCategory', 'occupationStatBonuses',
    'justiceState', 'grantOccupationSkills', 'recomputeActiveSynergies', 'noteDeed', 'drama', 'audioEvent', 'pluralize', 'recognizeClass', 'recordMoment', 'bondGet', 'ledgerAdd', 'tele', 'composeWakeCard', 'intuitionSnapshot'];
  for (const step of STEPS) {
    let hit = 0;
    const was = Object.getOwnPropertyDescriptor(G, step);
    const [r, theirs] = stage('hurt at home', function (passed, args) {
      const real = this[step];
      if (typeof real !== 'function') return real2.pd.apply(this, args);
      this[step] = function () { if (passed()) { hit++; late(); } return real.apply(this, arguments); };
      try { return real2.pd.apply(this, args); } finally { this[step] = real; }
    });
    if (was) Object.defineProperty(G, step, was);
    T.ok(`${step} fails: it was asked for after the mantle passed`, hit > 0);
    sound(`${step} fails`, r, theirs);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
