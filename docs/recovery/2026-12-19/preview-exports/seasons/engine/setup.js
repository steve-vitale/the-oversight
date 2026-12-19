/* Seasons: starting a Season or a Pilot.
 * newRun(options, meta) builds the opening state and its first decision (pick
 * your contestant). Everything random comes from the seed, so a seed always
 * produces the same village, region, aired paths and offers. */
(function (S) {
  'use strict';
  const R = () => S.rng;
  const C = () => S.content;

  const EP_DAYS = 5;
  const BEGINNER_PATHS = ['brawler', 'shieldbearer', 'hunter', 'forager'];
  const STAT_BY_SKILL = { guard: 'body', hunt: 'body', forage: 'wits', scout: 'wits', salvage: 'wits', mend: 'nerve', talk: 'nerve' };
  // A villager's path lean follows their trade, so the roster reads like people, not dice.
  const LEAN_BY_SKILL = {
    guard: ['shieldbearer', 'brawler'], hunt: ['hunter', 'brawler'], forage: ['forager', 'survivalist'],
    scout: ['explorer', 'drifter'], salvage: ['miser', 'explorer'], mend: ['caregiver', 'survivalist'], talk: ['socialite', 'miser'],
  };

  function makePerson(st, s, airedPaths) {
    const skill = s.skills[0] || 'forage';
    const stats = { body: 2, wits: 2, nerve: 2 };
    stats[STAT_BY_SKILL[skill] || 'body'] += 2;
    if (s.skills[1]) stats[STAT_BY_SKILL[s.skills[1]] || 'wits'] += 1;
    const leans = (LEAN_BY_SKILL[skill] || ['survivalist']).filter(p => airedPaths.includes(p));
    const lean = leans[0] || R().pick(st, airedPaths);
    // Some villagers already carry one alien ability from the System's first broadcast.
    let abil = null;
    if (R().chance(st, 0.35)) {
      const pool = Object.values(C().abilities).filter(a => a.path === lean && a.effect && !a.payoffOf);
      const a = R().pick(st, pool);
      if (a) abil = a.id;
    }
    return {
      id: s.id, name: s.name, age: s.age, job: s.job, line: s.line, skills: s.skills.slice(),
      sharing: s.sharing, temperament: s.temperament, lean,
      body: stats.body, wits: stats.wits, nerve: stats.nerve, lvl: 1 + (abil ? 1 : 0), abil,
      post: null, hurt: 0, hunger: 0, alive: true, left: false, bond: 0,
    };
  }

  function bestPost(p) {
    const s = p.skills[0];
    if (s === 'hunt') return 'hunt';
    if (s === 'guard') return 'guard';
    if (s === 'mend') return 'mend';
    return 'forage';
  }

  function autoPosts(st) {
    const live = st.people.filter(p => p.alive && !p.left);
    for (const p of live) p.post = bestPost(p);
    // Keep at least one Guard and one Mend if anyone can stand there.
    for (const need of ['guard', 'mend']) {
      if (!live.some(p => p.post === need)) {
        const cand = live.filter(p => p.post === 'forage').sort((a, b) => (b.skills.includes(need) ? 1 : 0) - (a.skills.includes(need) ? 1 : 0))[0];
        if (cand) cand.post = need;
      }
    }
  }

  function newRun(opts, meta) {
    opts = opts || {};
    meta = meta || {};
    const seedText = opts.seed != null ? String(opts.seed) : String(Date.now());
    const st = {
      v: S.core.VERSION, seedText, rng: R().seedFrom(seedText), mode: opts.mode === 'pilot' ? 'pilot' : 'season',
      day: 1, ep: 1, phase: 'setup', slot: 'am', over: null, decision: null,
      region: null, seasonStart: 0, aired: [], people: [], you: null, stores: 0,
      favor: 0, sponsor: null, side: 0, gear: [], road: [], headliner: null, raid: null, cards: [],
      companion: null, pick: null, fight: null, stalk: null, codex: {}, codexNew: 0, synFound: [],
      rerolls: 1, rareShown: false, headlinersBeaten: 0, deaths: [], feed: [], host: '', flags: {},
      telemetry: { taps: 0, forced: 0, byKind: {}, fights: 0, fightTurns: [], perfects: 0, hpAtHeadliner: [], auto: 0 },
      lastDay: opts.mode === 'pilot' ? EP_DAYS : 20,
    };
    // Knowledge carries between runs: the Codex is the pity system.
    st.codex = JSON.parse(JSON.stringify(meta.codex || {}));

    const regions = C().regions.filter(r => !opts.region || r.id === opts.region);
    const region = R().pick(st, regions);
    st.region = region.id;
    st.seasonStart = R().int(st, 0, region.seasons.length - 1);
    // A Pilot airs in the region's hard season: the network wants drama.
    if (st.mode === 'pilot') st.seasonStart = Math.max(0, region.seasons.findIndex(x => x.id === region.bossSeason));

    // The System airs 4 of the 10 paths this Season. A first-ever Season airs the plain ones.
    const allPaths = Object.keys(C().paths);
    st.aired = (meta.runs || 0) === 0 && !opts.seed ? BEGINNER_PATHS.slice() : R().sample(st, allPaths, 4);

    const pool = R().sample(st, C().survivors, 15);
    const villageSize = R().int(st, 9, 11);
    st.people = pool.slice(0, villageSize).map(s => makePerson(st, s, st.aired));
    autoPosts(st);
    st.offers = pool.slice(villageSize, villageSize + 3).map(s => {
      const p = makePerson(st, s, st.aired);
      p.lean = R().pick(st, st.aired);
      return p;
    });
    st.stores = st.people.length + 1 + R().int(st, 4, 8);
    st.decision = { kind: 'contestant' };
    S.core.host(st, 'Welcome, contestants, to THE OVERSIGHT! The planet is the prize. Pick your face, and try to keep it.');
    return st;
  }

  S.kinds.contestant = {
    options(st) {
      return st.offers.map((p, i) => ({
        id: 'c' + i, label: p.name + ', ' + p.age + ', ' + p.job,
        detail: p.line + ' Skills: ' + p.skills.join(', ') + '.', lean: p.lean, stats: { body: p.body + 1, wits: p.wits + 1, nerve: p.nerve + 1 },
      }));
    },
    apply(st, d, opt) {
      const p = st.offers[+opt.id.slice(1)];
      st.you = {
        pid: p.id, name: p.name, age: p.age, job: p.job, skills: p.skills, lean: p.lean,
        body: p.body + 1, wits: p.wits + 1, nerve: p.nerve + 1, lvl: 1, xp: 0,
        hp: 0, fuel: 1, abilities: [], cls: null, asc: null, verbUsed: {}, born: st.day,
      };
      if (!st.aired.includes(p.lean)) st.aired[0] = p.lean;
      st.you.hp = S.build.hpMax(st);
      delete st.offers;
      S.world.startEpisode(st);
      st.phase = 'dawn';
      st.pilotStart = st.people.length;
      S.core.host(st, 'Meet ' + p.name + '! ' + p.job + ', formerly. The System has ' + st.people.length +
        ' neighbours for you and ' + st.lastDay + ' days on the clock. ' + (st.mode === 'pilot' ? 'This is the PILOT, aired in the hard season: five days, then the network picks you up or cancels you.' : 'At the end: THE TABLE. Feed them, fight for them, or watch.'));
    },
  };

  S.setup = { newRun, autoPosts, bestPost, EP_DAYS, makePerson };
})(typeof module !== 'undefined' ? (module.exports = globalThis.Seasons = globalThis.Seasons || {}) : (globalThis.Seasons = globalThis.Seasons || {}));
