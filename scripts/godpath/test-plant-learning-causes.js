'use strict';
// LEARNING FROM TIME WITH THE TEACHER AND WHAT WAS SEEN, NOT A COIN (w5
// 2026-12-17; Steve: "ver few things in this should be 'dice3 driven").
// Proved through the real paths, with Math.random pinned at 0 and near 1:
//   - word of mouth (spreadPlantKnowledge): each part a learner spends home
//     with a believed knower adds 1/learners; with three learners home they
//     have it on the 3rd part, from the most trusted knower; one away learns
//     nothing;
//   - a party member watching you (mentorTick) has your newest plant on the
//     2nd day (0.7 a day);
//   - the fire (firesideTeaching) gives its lesson on the 2nd part with 3+
//     at home (0.75 a part), the oldest untold find first, and you, there,
//     take it in;
//   - identifying a plant at home: the curious one home saw it; with nobody
//     curious home and nobody at your side, nobody picked it up;
//   - a villager's lesson (agencyTeachVillager) from a narrow teacher (0.6)
//     lands on the 1st and 3rd lesson, a medicine first for the wounded.
// Usage: node scripts/godpath/test-plant-learning-causes.js
const K = require('./lib'), T = K.reporter('plant-learning-causes');

// K.load seeds Math.random as it loads, so the pin goes on after the load.
let PIN = null;
async function fresh() {
  const G = await K.load({ seed: 72104 });
  K.newRun(G);
  if (PIN != null) { const r = PIN; Math.random = () => r; }
  return G;
}
async function both(fn) {
  const out = [];
  for (const r of [0, 0.999999]) {
    const real = Math.random;
    PIN = r;
    try { out.push(await fn()); } finally { PIN = null; Math.random = real; }
  }
  return out;
}
const same = (a) => JSON.stringify(a[0]) === JSON.stringify(a[1]);
const npcs = (G) => (G.state.village.roster || []).filter(id => id !== G.villagerId);
// Plants none of these people know yet.
function unknownPlants(G, ids, n) {
  const out = [];
  for (const p of (G.data.plants || [])) {
    if (ids.every(id => !G.plantKnownBy(id, p.id)) && !G.plantKnown(p.id)) out.push(p.id);
    if (out.length >= n) break;
  }
  return out;
}
const atHome = (G) => { const v = G.state.village; G.map.px = v.px ?? 4; G.map.py = v.py ?? 4; };

(async () => {
  try {
    T.section('word of mouth: time at home with a knower');
    const wom = await both(async () => {
      const G = await fresh();
      const v = G.state.village;
      const [k, a, b, c, d] = npcs(G);
      v.roster = [G.villagerId, k, a, b, c, d];
      v.away = { [d]: { purpose: 'forage', nx: 0, ny: 0 } };
      v.trust = Object.assign({}, v.trust, { [k]: 60 });
      v.distrusted = {};
      atHome(G);
      const [pid] = unknownPlants(G, [k, a, b, c, d], 1);
      G.villagerLearnsPlant(k, pid, 'test');
      v.plantRumors = { [pid]: { day: 1 } };
      const learnedAt = {};
      for (let part = 1; part <= 6; part++) {
        G.spreadPlantKnowledge();
        for (const id of [a, b, c, d]) if (!learnedAt[id] && G.plantKnownBy(id, pid)) learnedAt[id] = part;
      }
      return { a: learnedAt[a] || 0, b: learnedAt[b] || 0, c: learnedAt[c] || 0, away: learnedAt[d] || 0 };
    });
    T.ok('three learners home with a knower have it on the 4th part (4 learners: 1/4 a part)', wom[0].a === 4 && wom[0].b === 4 && wom[0].c === 4, JSON.stringify(wom));
    T.ok('the one away learns nothing while away', wom[0].away === 0, JSON.stringify(wom));
    T.ok('word of mouth gives the same parts whatever Math.random returns', same(wom), JSON.stringify(wom));

    T.section('watching you: a party member');
    const watch = await both(async () => {
      const G = await fresh();
      const vid = npcs(G)[0];
      const [p1, p2] = unknownPlants(G, [vid], 2);
      G.state.codex.plants = Object.assign({}, G.state.codex.plants, { [p1]: { level: 1 }, [p2]: { level: 1 } });
      G.partyMembers = () => [vid];
      const got = [];
      for (let day = 1; day <= 3; day++) {
        G.state.scholar.day = 10 + day;
        G.mentorTick(G.state.village);
        got.push([p1, p2].filter(p => G.plantKnownBy(vid, p)).join('+') || '-');
      }
      return { got, p2 };
    });
    T.ok('on the 2nd day at your side they have your newest plant (0.7 a day)', watch[0].got[0] === '-' && watch[0].got[1] === watch[0].p2, JSON.stringify(watch));
    T.ok('watching gives the same days whatever Math.random returns', same(watch), JSON.stringify(watch));

    T.section('the fire: evenings together');
    const fire = await both(async () => {
      const G = await fresh();
      const v = G.state.village;
      const ids = npcs(G);
      const k = ids[0];
      v.away = {};
      atHome(G);
      G.state.scholar.day = 20;
      const [pa, pb] = unknownPlants(G, ids, 2);
      v.sharedKnowledge = { [pa]: { discoveredBy: k }, [pb]: { discoveredBy: k } };
      G.villagerWrongAbout = () => ({});
      G.combineKnowledge = () => null;
      const parts = [], you = [];
      for (let part = 1; part <= 3; part++) {
        v.homecomingFireside = false;
        G.firesideTeaching(true);
        parts.push(Object.keys(v.sharedKnowledge).filter(p => v.sharedKnowledge[p].taughtAround).join('+') || '-');
        you.push([pa, pb].filter(p => G.plantKnown(p)).join('+') || '-');
      }
      return { parts, you, pa, pb, home: ids.length };
    });
    T.ok('with 3+ at home the fire teaches on the 2nd part (0.75 a part), the oldest find first',
      fire[0].home >= 3 && fire[0].parts[0] === '-' && fire[0].parts[1] === fire[0].pa, JSON.stringify(fire));
    T.ok('you, at the fire, miss the first lesson (0.6) and take the second (1.2)',
      fire[0].parts[2] === fire[0].pa + '+' + fire[0].pb && fire[0].you[1] === '-' && fire[0].you[2] === fire[0].pb, JSON.stringify(fire));
    T.ok('the fire gives the same parts whatever Math.random returns', same(fire), JSON.stringify(fire));

    T.section('who saw you name it');
    const seen = await both(async () => {
      const G = await fresh();
      const v = G.state.village;
      v.away = {};
      atHome(G);
      G.travelingWith = () => [];
      const ids = npcs(G);
      for (const id of ids) { const p = G.getPerson(id); p.personality = Object.assign({}, p.personality, { curiosity: 'practical' }); }
      const [p1, p2] = unknownPlants(G, ids, 2);
      G.identifyPlant(p1, 'test');
      const nobody = ids.filter(id => G.plantKnownBy(id, p1));
      const cur = ids[1];
      G.getPerson(cur).personality.curiosity = 'curious';
      G.identifyPlant(p2, 'test');
      const after = ids.filter(id => G.plantKnownBy(id, p2));
      return { nobody, after, cur };
    });
    T.ok('nobody curious home and nobody at your side: nobody picked it up', seen[0].nobody.length === 0 && seen[1].nobody.length === 0, JSON.stringify(seen));
    T.ok('the curious one home saw it and has it', seen[0].after.length === 1 && seen[0].after[0] === seen[0].cur, JSON.stringify(seen));
    T.ok('the same witness whatever Math.random returns', same(seen), JSON.stringify(seen));

    T.section('a villager teaches a villager');
    const lesson = await both(async () => {
      const G = await fresh();
      const [t, l] = npcs(G);
      const v = G.state.village;
      v.trust = Object.assign({}, v.trust, { [t]: 60 });
      // the teacher is shown one medicine the learner lacks
      const med = (G.data.plants || []).find(p => p.medicinal && !G.plantKnownBy(l, p.id) && !G.plantKnownBy(t, p.id));
      G.villagerLearnsPlant(t, med.id, 'test');
      const tKnown = G.plantsKnownBy(t);
      const breadth = tKnown.length;
      const success = breadth >= 12 ? 0.95 : (breadth >= 5 ? 0.85 : 0.60);
      const firstMed = tKnown.filter(id => !G.plantKnownBy(l, id)).find(id => ((G.data.plants || []).find(p => p.id === id) || {}).medicinal);
      G.state.homeWounds = { [l]: (G.state.scholar.day || 0) + 5 };
      const res = [], expect = [];
      let tally = 0.5;
      for (let i = 0; i < 4; i++) {
        const lacks = tKnown.some(id => !G.plantKnownBy(l, id));
        if (!lacks) break;
        tally += success; const lands = tally >= 1 - 1e-9; if (lands) tally -= 1;
        expect.push(lands ? 'yes' : 'no');
        const before = tKnown.filter(id => G.plantKnownBy(l, id));
        const r = G.agencyTeachVillager(t, l) || {};
        res.push(r.taught ? 'yes' : 'no');
        if (i === 0) res.firstTaught = tKnown.filter(id => G.plantKnownBy(l, id) && !before.includes(id))[0] || null;
      }
      return { res: res.join(','), expect: expect.join(','), success, firstTaught: res.firstTaught, firstMed };
    });
    T.ok('a narrow teacher\'s lessons (0.6) land on the 1st and 3rd, as the learner\'s time with them adds up', lesson[0].success === 0.6 && lesson[0].res === 'yes,no,yes,no' && lesson[0].res === lesson[0].expect, JSON.stringify(lesson));
    T.ok('a wounded learner is shown a medicine first', !!lesson[0].firstMed && lesson[0].firstTaught === lesson[0].firstMed, JSON.stringify(lesson));
    T.ok('lessons land the same whatever Math.random returns', same(lesson), JSON.stringify(lesson));
  } catch (e) {
    console.error(e);
    T.ok('test ran without throwing', false, String(e && e.stack || e));
  }
  T.done();
})();
