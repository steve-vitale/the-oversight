// test-ascension-magic-legs.js: MAGIC WITH MAGIC (Lead on w10's ascension
// report, 2026-12-18, option (c)). Toward ascension a path synergy counts
// only through a leg set whose every leg is a magic ability (or a synergy
// that is itself magic with magic). A human skill, technique or item leg,
// picked up in ordinary play, no longer completes a god. Steve: "If they
// learn and experiment enough, people can get there and it's scary good."
// Claims:
//   1. data: rules.capstone.synergyLegs is 'magic', and every god keeps at
//      least synergiesNeeded magic-with-magic path synergies (none is cut)
//   2. the player: two held path synergies, one with only a skill-leg set,
//      count 1 and do not open the gate; two magic synergies count 2 and do
//   3. a villager: the same, through villagerGodhoodCloseness
//   4. a held magic synergy counts only while its magic legs are held
//   5. control: with synergyLegs 'any' the skill-leg synergy counts again
//   6. the hint names only a resonance that would count
//   7. the deliberate builder (policies/ambition.js) drafts only legs of
//      magic-with-magic sets (the hint is how a player learns them)
// Usage: node scripts/godpath/test-ascension-magic-legs.js [seed]
'use strict';
const K = require('./lib');
const T = K.reporter('Ascension counts magic with magic');

(async () => {
  const seed = Number(process.argv[2]) || 9401;
  const G = await K.load({ seed });
  K.newRun(G);
  G.state.systemArrived = true;
  K.openSlots(G, 6);
  const S = globalThis.Scattering || {};
  const GH = S.Godhood;
  const s = G.state.scholar, v = G.state.village;
  const vid = v.roster.find(x => x !== G.villagerId);
  const rules = ((S.GODPATHS || {}).rules || {}).capstone || {};
  const gods = GH.godhoods();

  // 1. data
  T.ok('rules.capstone.synergyLegs is magic', rules.synergyLegs === 'magic', String(rules.synergyLegs));
  const short = gods.filter(gh => Object.keys(gh.requires.magicSynergySets || {}).length < (gh.requires.synergiesNeeded || 1))
    .map(gh => gh.id + ':' + Object.keys(gh.requires.magicSynergySets || {}).length);
  T.ok('every god keeps at least synergiesNeeded magic-with-magic path synergies', gods.length >= 10 && !short.length, JSON.stringify({ gods: gods.length, short }));
  const legLane = id => { const a = G.abilityDef(id); return a ? a.lane : (String(id).indexOf(':') >= 0 ? String(id).split(':')[0] : 'synergy'); };
  const notMagic = [];
  for (const gh of gods) for (const [sid, sets] of Object.entries(gh.requires.magicSynergySets || {}))
    for (const set of sets) for (const l of set) if (legLane(l) !== 'magic' && legLane(l) !== 'synergy') notMagic.push(gh.id + '/' + sid + '/' + l);
  T.ok('every counted leg set is all magic abilities', !notMagic.length, notMagic.slice(0, 4).join(' '));

  // A god with a skill-only path synergy and two magic ones.
  const synDef = id => (G.data.synergies || []).find(x => x.id === id);
  let pick = null;
  for (const gh of gods) {
    const req = gh.requires;
    const skillOnly = (req.synergies || []).find(sid => !(req.magicSynergySets || {})[sid] && synDef(sid)
      && [].concat(synDef(sid).requires_any || [synDef(sid).requires || []]).some(set => set.some(l => legLane(String(l).split(':').pop()) === 'skill' || String(l).indexOf('skill:') === 0)));
    const mags = Object.keys(req.magicSynergySets || {}).filter(sid => (req.magicSynergySets[sid][0] || []).every(l => !!G.abilityDef(l)));
    if (skillOnly && mags.length >= 2) { pick = { gh, skillOnly, mags: mags.slice(0, 2) }; break; }
  }
  T.ok('a god has a skill-leg path synergy and two magic ones (the case is real)', !!pick, pick ? pick.gh.id : 'none');
  if (!pick) { T.done(); return; }
  const { gh, skillOnly, mags } = pick;
  const legsOf = sid => gh.requires.magicSynergySets[sid][0];
  const magicLegs = [...new Set(mags.flatMap(legsOf))];
  const day = s.day || 1;

  // 2. the player
  const setPlayer = (abs, syns) => {
    s.abilities = abs.map(id => ({ id, name: id, level: 1, xp: 0 }));
    s.activeSynergies = syns.slice();
  };
  setPlayer(legsOf(mags[0]), [mags[0], skillOnly]);
  let c = GH.godhoodCloseness(s, gh, day);
  T.ok('player: a magic synergy and a skill-leg synergy count 1 and do not open the gate', c.synCount === 1 && !c.synergy, JSON.stringify({ synCount: c.synCount, synergy: c.synergy, need: c.needSyn }));
  setPlayer(magicLegs, mags);
  c = GH.godhoodCloseness(s, gh, day);
  T.ok('player: two magic synergies with their legs held count 2 and open the gate', c.synCount === 2 && c.synergy, JSON.stringify({ synCount: c.synCount, synergy: c.synergy }));

  // 4. legs must be held
  setPlayer([], mags);
  c = GH.godhoodCloseness(s, gh, day);
  T.ok('player: held magic synergies whose legs are gone count 0', c.synCount === 0, String(c.synCount));

  // 3. a villager
  v.npcAbilities[vid] = legsOf(mags[0]).slice();
  v.npcSynergies = v.npcSynergies || {};
  v.npcSynergies[vid] = [mags[0], skillOnly];
  let vc = GH.villagerGodhoodCloseness(G, vid, gh);
  T.ok('villager: a magic synergy and a skill-leg synergy count 1', vc.synCount === 1 && !vc.synergy, JSON.stringify({ synCount: vc.synCount }));
  v.npcAbilities[vid] = magicLegs.slice();
  v.npcSynergies[vid] = mags.slice();
  vc = GH.villagerGodhoodCloseness(G, vid, gh);
  T.ok('villager: two magic synergies count 2 and open the gate', vc.synCount === 2 && vc.synergy, JSON.stringify({ synCount: vc.synCount }));

  // 6. the hint names only a resonance that would count. The class is named
  // and the kit is most of the way there (close), one magic synergy held;
  // the skill-leg synergy is put first in the god's list, so the old hint
  // would name it (the control below shows it does).
  const pool = (gh.requires.abilityPool || []).filter(id => (G.abilityDef(id) || {}).lane === 'magic');
  const kitHeld = [...new Set(pool.slice(0, 4).concat(legsOf(mags[0])))].slice(0, 6);
  const order0 = gh.requires.synergies.slice();
  gh.requires.synergies = [skillOnly].concat(order0.filter(x => x !== skillOnly));
  const hint = legs => {
    const said = [];
    const sys0 = G.sysSay;
    G.sysSay = t => { said.push(String(t)); };
    s.godhood = { recognized: {}, active: [], hinted: {} };
    try { GH.hintBeat(G, gh.id); } catch (e) { said.push('ERR ' + e.message); }
    G.sysSay = sys0;
    return said.join(' ');
  };
  setPlayer(kitHeld, [mags[0]]);
  const skillName = (synDef(skillOnly) || {}).name || skillOnly;
  const close6 = GH.godhoodCloseness(s, gh, day);
  const said6 = hint();
  T.ok('the hint is given (class named, kit close, gate not open)', close6.close && !close6.complete && /resonance/.test(said6), JSON.stringify({ close: close6.close, complete: close6.complete, said: said6.slice(0, 200) }));
  T.ok('the hint names no skill-leg synergy as a resonance to find', !said6.includes(skillName), JSON.stringify({ skillName, said: said6.slice(-200) }));
  {
    const was6 = gh.requires.synergyLegs;
    gh.requires.synergyLegs = 'any';
    const old6 = hint();
    gh.requires.synergyLegs = was6;
    T.ok('control: the old count names the skill-leg synergy first', old6.includes(skillName), old6.slice(-200));
  }
  gh.requires.synergies = order0;

  // 7. the builder drafts magic legs only: the partners AMBITION_SYN adds to
  // a path's list (legs from other paths) all belong to a magic set; with
  // the old count some do not (the control).
  {
    const A = require('../policies/ambition');
    s.abilities = []; s.activeSynergies = []; s.synergies = [];
    const extras = () => {
      const out = [];
      const paths = (S.GODPATHS || {}).paths || {};
      for (const pid of Object.keys(paths)) for (const sub of Object.keys(paths[pid].subclasses || {})) {
        const on = A.priorityFor(G, pid, sub);
        const was = process.env.AMBITION_SYN; process.env.AMBITION_SYN = '0';
        const off = A.priorityFor(G, pid, sub);
        if (was == null) delete process.env.AMBITION_SYN; else process.env.AMBITION_SYN = was;
        const g = gods.find(x => x.requires.path === pid);
        const legs = new Set(Object.values((g && g.requires.magicSynergySets) || {}).flat(2));
        for (const id of on) if (off.indexOf(id) < 0) out.push({ pid, id, magicLeg: legs.has(id) });
      }
      return out;
    };
    const now = extras();
    T.ok('the builder drafts only legs of magic-with-magic sets', now.length > 0 && now.every(x => x.magicLeg), JSON.stringify(now.filter(x => !x.magicLeg).slice(0, 4)));
    const saved = gods.map(g => g.requires.synergyLegs);
    gods.forEach(g => { g.requires.synergyLegs = 'any'; });
    const old = extras();
    gods.forEach((g, i) => { g.requires.synergyLegs = saved[i]; });
    T.ok('control: with the old count it drafts legs outside them', old.some(x => !x.magicLeg), JSON.stringify(old.slice(0, 4)));
  }

  // 5. control: the old count
  const req = gh.requires;
  const was = req.synergyLegs;
  req.synergyLegs = 'any';
  setPlayer(legsOf(mags[0]), [mags[0], skillOnly]);
  c = GH.godhoodCloseness(s, gh, day);
  req.synergyLegs = was;
  T.ok('control: with synergyLegs any the skill-leg synergy counts again (2)', c.synCount === 2 && c.synergy, String(c.synCount));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
