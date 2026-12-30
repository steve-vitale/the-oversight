#!/usr/bin/env node
// test-faces-are-people.js (F2, 2026-12-30). Steve: "Rivals need to play the
// game like any other village." A neighbour's three faces (leader, speaker,
// champion) are living people on its roster (villageAgency.js ensureFaces),
// and every person on a foreign roster has a temperament by one rule
// (game.js villagePersonTemperament). The 2026-12-30 trace found every face
// drawn on day 0 before any roster existed, from invented names, so a
// champion who was nobody never stood and a timid fire sent nobody to Haven.
//   1. a village with no roster gets its people, and its faces are three of
//      them, in roster order
//   2. succession: a face who dies or leaves is replaced at the next read by
//      the first living person who holds no other face; the leader's old
//      temperament goes with them; the village's news records it
//   3. the fire's own succession: the leader who dies is a roster person
//      (dead, one fewer), the claimants are its people, the leader's face
//      waits while they argue, and the winner is one of them
//   4. a splinter's people are the ones who walked, and its faces are theirs
//   5. a timid fire answers Haven's call with its champion (aidAnswerOf)
//   6. temperaments: a first roster, a settling wanderer and someone who
//      walked from Haven all have one (their own, for the Haven walker)
// CONTROL: the old faces rule (invented names when no roster, never looked
// at again) fails checks 1, 2 and 5.
// Usage: node scripts/test-faces-are-people.js
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib.js'));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; process.stdout.write('ok - ' + name + '\n'); }
  else { fail++; process.stdout.write('FAIL - ' + name + (extra ? ' :: ' + extra : '') + '\n'); }
}
const J = (o) => JSON.stringify(o);
const first = (n) => String(n || '').split(' ')[0];

// The faces rule before 2026-12-30, verbatim in effect: invented names fill
// a village with no roster, and the faces are never looked at again.
function oldEnsureFaces(v) {
  if (!v) return null;
  if (!v.faces) {
    const names = [];
    const roster = (v.roster || []).filter(p => p && p.alive !== false && !p.left && (p.age || 20) >= 16);
    for (let i = 0; i < roster.length && names.length < 3; i++) { const nm = first(roster[i].name); if (nm && names.indexOf(nm) < 0) names.push(nm); }
    let guard = 0;
    while (names.length < 3 && guard++ < 20) { let fn = 'Ash'; const g = this.genNameForOrigin('village', true); if (g && g.name) fn = first(g.name); if (names.indexOf(fn) < 0) names.push(fn); }
    v.faces = { leader: { name: names[0] }, speaker: { name: names[1] }, champion: { name: names[2] } };
  }
  return v.faces;
}

(async () => {
  const G = await K.load({ seed: 777030 });
  K.newRun(G);
  const s = G.state.scholar;
  s.day = 20; G.state.systemArrived = true; G.state.networkLive = true;
  const hav = G.havenNodeXY();
  const living = (v) => (v.roster || []).filter(p => p && p.alive !== false && !p.left).map(p => first(p.name));

  const checks = () => {
    const r = {};
    // 1. no roster yet
    const bare = { id: 'vb', name: 'Bareford', x: hav.x + 3, y: hav.y, population: 7, day: 0, pantryKcal: 20000, opinion: 0 };
    G.state.otherVillages = [bare];
    const f1 = G.ensureFaces(bare);
    const L1 = living(bare);
    r.one = Array.isArray(bare.roster) && bare.roster.length === 7 && J([first(f1.leader.name), first(f1.speaker.name), first(f1.champion.name)]) === J(L1.slice(0, 3));
    r.oneSaw = { roster: (bare.roster || []).length, faces: [f1.leader.name, f1.speaker.name, f1.champion.name], living: L1.slice(0, 3) };
    // 2. a face dies, another leaves
    const ppl = Array.from({ length: 6 }, (_, i) => ({ id: 'q' + i, name: 'Q' + i + ' Reed', age: 30, alive: true, temperament: 'steady' }));
    const v2 = { id: 'v2', name: 'Reedholm', x: hav.x + 2, y: hav.y, population: 6, day: 1, pantryKcal: 20000, opinion: 0, roster: ppl, news: [] };
    G.state.otherVillages = [v2];
    const f2 = G.ensureFaces(v2); f2.leaderTemper = 'bold';
    ppl[0].alive = false; ppl[2].left = true;
    const g2 = G.ensureFaces(v2);
    r.two = first(g2.leader.name) === 'Q3' && first(g2.speaker.name) === 'Q1' && first(g2.champion.name) === 'Q4' && !g2.leaderTemper && v2.news.some(n => /Q3 holds the fire/.test(n)) && v2.news.some(n => /Q4 stands for them/.test(n));
    r.twoSaw = { faces: [g2.leader.name, g2.speaker.name, g2.champion.name], temper: g2.leaderTemper, news: v2.news };
    return r;
  };

  const real = checks();
  ok('a village with no roster gets its people, and its faces are its first three living people', real.one, J(real.oneSaw));
  ok('a dead leader and a champion who left are replaced at the next read by the first living people who hold no other face; the old temperament goes; their news says so', real.two, J(real.twoSaw));

  // 3. the fire's own succession
  {
    const ppl = Array.from({ length: 6 }, (_, i) => ({ id: 's' + i, name: 'S' + i + ' Moss', age: 30, alive: true, temperament: 'steady' }));
    const v3 = { id: 'v3', name: 'Mossgate', x: hav.x + 2, y: hav.y, population: 6, day: 1, pantryKcal: 20000, opinion: 0, roster: ppl, news: [] };
    G.state.otherVillages = [v3];
    G.ensureFaces(v3);
    G._vaStartSuccession(v3, 'famine');
    const c = v3.inner.crisis;
    const mid = G.ensureFaces(v3);
    ok('the leader who dies is their first person: dead, one fewer', ppl[0].alive === false && v3.population === 5 && /leader-famine/.test(ppl[0].cause || ''), J({ alive: ppl[0].alive, pop: v3.population, cause: ppl[0].cause }));
    ok('the claimants are their own people, and the leader\'s face waits while they argue', c && c.claimants.length >= 2 && c.claimants.every(n => living(v3).includes(n)) && first(mid.leader.name) === 'S0', J({ claimants: c && c.claimants, mid: mid.leader.name }));
    const w = G._vaResolveSuccession(v3, 0);
    const after = G.ensureFaces(v3);
    ok('the winner is one of them and holds the fire', living(v3).includes(w) && after.leader.name === w, J({ w, leader: after.leader.name }));
  }

  // 4. a splinter
  {
    const ppl = Array.from({ length: 12 }, (_, i) => ({ id: 'k' + i, name: 'K' + i + ' Fen', age: 30, alive: true, temperament: i % 2 ? 'gentle' : 'bold' }));
    const v4 = { id: 'v4', name: 'Fenmark', x: hav.x + 2, y: hav.y, population: 12, day: 1, pantryKcal: 20000, opinion: 0, roster: ppl, news: [] };
    G.state.otherVillages = [v4];
    G.ensureFaces(v4);
    const out = G.fireSplinter('v4', 'hardline');
    const nv = out && out.newVillage;
    const walked = ppl.filter(p => p.left).map(p => p.id);
    ok('a splinter\'s people are the ones who walked, with their own temperaments, and its faces are theirs', nv && nv.roster.length === walked.length && nv.roster.every(p => walked.includes(p.id) && p.temperament === ppl.find(q => q.id === p.id).temperament) && [nv.faces.leader, nv.faces.speaker, nv.faces.champion].every(f => living(nv).includes(first(f.name))), J(nv && { roster: nv.roster.map(p => p.id + ':' + p.temperament), walked, faces: nv.faces }));
  }

  // 5. a timid fire answers with its champion
  const timid = () => {
    const ppl = Array.from({ length: 8 }, (_, i) => ({ id: 't' + i, name: 'T' + i + ' Wren', age: 30, alive: true, temperament: 'anxious' }));
    // as the trace found: its faces are first read on day 0, before its
    // people are known here; then its people are who they are
    const ov = { id: 'vt', name: 'Wrenfield', x: hav.x + 2, y: hav.y, population: 8, day: 1, pantryKcal: 8 * 2000 * 4, opinion: 20, generated: true, rumored: true };
    G.state.otherVillages = [ov];
    G.ensureFaces(ov);
    ov.roster = ppl;
    return G.aidAnswerOf('vt', 'runner', {}, 4);
  };
  const ans = timid();
  ok('a timid fire answers Haven\'s call: its champion walks', ans.ok && ans.party === 1, J(ans));

  // 6. temperaments
  {
    const v6 = { id: 'v6', name: 'Tallow', x: hav.x + 4, y: hav.y, population: 9, day: 0 };
    G.genVillageRoster(v6);
    const keys = Object.keys(G.data.migration.villagePeople.temperaments);
    ok('a first roster: everyone has a temperament by the villagePeople rule', v6.roster.every(p => keys.includes(p.temperament)), J(v6.roster.map(p => p.temperament)));
    G.state.otherVillages = [v6];
    const rds = (G.state.roads = G.state.roads || {});
    const pre = v6.roster.length;
    const kept = { name: 'Haven Walker', age: 33, temperament: 'prickly', from: 'v6' };
    G.migrantLands(kept, 'left', 'v6');
    const none = { name: 'No One Known', age: 40, from: 'v6' };
    G.migrantLands(none, 'left', 'v6');
    const a = v6.roster[pre], b = v6.roster[pre + 1];
    ok('someone who walked from Haven keeps their own temperament; one with none known takes one by the rule', a && a.temperament === 'prickly' && b && keys.includes(b.temperament), J([a && a.temperament, b && b.temperament]));
    const vid = (G.state.village.roster || []).find(id => id !== G.villagerId);
    const vp = G.vpOf ? G.vpOf(vid) : null;
    const own = (vp && vp.personality && vp.personality.temperament) || G.npcTemper(vid);
    const pre2 = v6.roster.length;
    G.removeVillager(vid, 'left', { dest: 'v6' });
    const landed = v6.roster.slice(pre2).find(p => p.fromHaven);
    ok('a Haven villager who leaves lands with their own temperament', landed && landed.temperament === own, J({ own, landed }));
    // a wanderer settles: the village is below the size it was first seen
    // at, not in famine, a nomad is on the road, the wait is over
    v6.famine = null; v6.homePop = v6.population + 1; v6.lastSettlerDay = s.day - 100; rds.nomads = 3;
    const pre3 = v6.roster.length;
    const born = G.villageGrowthTick();
    const w = v6.roster[pre3];
    ok('a wanderer who settles there has a temperament by the same rule', born >= 1 && w && keys.includes(w.temperament), J({ born, w }));
  }

  // CONTROL: the old faces rule
  const ef = G.ensureFaces; G.ensureFaces = oldEnsureFaces;
  const ctl = checks();
  const ctlAns = timid();
  G.ensureFaces = ef;
  ok('control: with the old faces rule the first faces are invented, nobody is replaced, and a timid fire sends nobody', !ctl.one && !ctl.two && !ctlAns.ok && ctlAns.why === 'people', J({ one: ctl.oneSaw, two: ctl.twoSaw.faces, ans: ctlAns }));

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
