'use strict';
// Q11 (Steve 2026-11-15): "Raiders shouldn't have knowledge of successor
// location, but a raid can wipe out a whole village if all the villagers are
// home and unprepared for a fight etc."
//
// Part 1: a lingering raider kills the bearer at Haven (a real fight, a real
// succession). The raid goes on (the raider is back at the treeline, still
// lingering), but it does not hunt the successor on the Haven grid. Failing
// control: the same raider, told it knows the successor, engages at once.
// Part 2: an unprepared village at home (no palisade, nobody sheltered, nobody
// away) can be wiped out by raids: raiders that win at the door go on through
// the houses. Control: with the curve's carry-on at 0 the same raids leave
// survivors.
const K = require('./lib'), T = K.reporter('raider-successor');

function havenSetup(G) {
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  G.map.px = hx; G.map.py = hy;
  G.state.scholar.insideHaven = false;
  return { hx, hy };
}

// A strong lingering raider on the Haven tile, stamped against the bearer.
function plantLingerer(G, hx, hy, id) {
  const m = G.spawnWorldMonster({ id }, hx, hy, { mx: 6, my: 4 });
  m.lingering = true; m.raidBorn = true; m.lingerSince = G.state.scholar.day || 1;
  G.lingerKeyFor(m);
  return m;
}

// Count fights started by monsterTurn over n player-turn ticks.
function huntTicks(G, n) {
  let started = 0;
  const orig = G.startCombat;
  G.startCombat = function () { started++; return null; };
  try {
    for (let i = 0; i < n; i++) {
      const s = G.state.scholar; s.mx = 4; s.my = 4;
      G.monsterTurn();
    }
  } finally { G.startCombat = orig; }
  return started;
}

(async () => {
  if (process.env.WIPE_LEG) return;
  const G = await K.load({ seed: 190423 });
  K.newRun(G);
  const strongId = 'hushwolf';
  const { hx, hy } = havenSetup(G);
  G.state.scholar.day = 40;
  const firstBearer = G.villagerId;
  const m = plantLingerer(G, hx, hy, strongId);
  T.ok('the lingerer knows the bearer it came for', m.lingerBearer === firstBearer && G.lingererKnowsBearer(m));

  // Real fight against the lingerer, lost: the bearer dies at Haven.
  const s = G.state.scholar; s.mx = 5; s.my = 4;
  G.startCombat(m.id);
  T.ok('the fight lifted the lingerer as its world origin', !!(G.tbfight && G.tbfight.worldOrigin === m));
  const pf = G.tbFighter('p');
  if (pf) pf.hp = 0;
  try { G.tbEnd('lost'); } catch (e) { console.warn('tbEnd lost', e); }
  const successor = G.villagerId;
  T.ok('the bearer died and a successor took up the Codex', !!successor && successor !== firstBearer && !G.over, 'villagerId ' + successor + ' over ' + G.over);
  const back = G.worldMonsters().find(x => x === m);
  T.ok('the raid goes on: the raider holds the treeline, still lingering', !!back && back.lingering && back.tx === hx && back.ty === hy);
  T.ok('it knows the dead bearer, not the successor', back && back.lingerBearer === firstBearer && !G.lingererKnowsBearer(back));

  havenSetup(G);
  const huntedSuccessor = huntTicks(G, 12);
  T.ok('no fight with the successor over 12 turns at Haven', huntedSuccessor === 0, 'fights ' + huntedSuccessor);
  T.ok('the raider did not move toward the successor', back.mx === m.mx && back.my === m.my);

  // The later public CASCADE repair keeps every treeline besieger out of
  // contact combat. Knowing the bearer never bypasses that siege boundary.
  back.lingerBearer = successor;
  const huntedKnown = huntTicks(G, 12);
  T.ok('a known bearer also keeps the treeline siege boundary', huntedKnown === 0, 'fights ' + huntedKnown);
  // Failing control: a non-lingering intruder still makes contact.
  back.lingering = false;
  const intruder = huntTicks(G, 12);
  T.ok('control: an ordinary intruder engages within 12 turns', intruder > 0, 'fights ' + intruder);
  T.done();
})().then(() => wipe()).catch(e => { console.error(e); process.exitCode = 1; });

// Part 2, in fresh processes' worth of state: one load per leg (never two
// harnesses in one process), so each leg re-execs this file with WIPE_LEG.
async function wipe() {
  if (process.env.WIPE_LEG) return wipeLeg(process.env.WIPE_LEG);
  const { spawnSync } = require('child_process');
  const run = leg => {
    const r = spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { WIPE_LEG: leg }), encoding: 'utf8' });
    const line = String(r.stdout || '').split('\n').find(l => l.indexOf('WIPE ') === 0) || '';
    try { return JSON.parse(line.slice(5)); } catch (e) { return { error: (r.stderr || '').slice(-300) }; }
  };
  const T2 = K.reporter('raider-successor (unprepared home)');
  const curve = run('curve'), flat = run('flat'), walled = run('palisade'), one = run('one'), hid = run('sheltered');
  T2.ok('the raids ran in every leg', [curve, flat, walled, one, hid].every(x => x.raids > 0), JSON.stringify({ curve, flat, walled, one, hid }));
  T2.ok('late raids on an unprepared village at home go through the houses', curve.breaches > 0, JSON.stringify(curve));
  // Since 2026-12-16 (Steve: "if there's a monster or human raid, we should
  // give people a chance to basically scatter with a couple villagers"), a
  // raid that goes through the houses breaks Haven: whoever it does not kill
  // is on the road with the bearer, or wiped out if nobody lives. No village
  // is left at home either way.
  const wipedOrScattered = (curve.livingAfter === 0 && curve.villageLost === true) || (curve.scattered === true && curve.livingAfter === curve.party);
  T2.ok('an unprepared village at home is broken: wiped out, or only the scattered party lives', wipedOrScattered && curve.livingBefore >= 4 && curve.livingAfter <= 2, JSON.stringify(curve));
  T2.ok('the raid that breaks it kills most of the village first', curve.livingBefore - curve.livingAfter >= Math.ceil(curve.livingBefore * 0.75), JSON.stringify(curve));
  T2.ok('control: with carry-on 0 the same raids never enter the houses', flat.breaches === 0, JSON.stringify(flat));
  T2.ok('control: with carry-on 0 the village is not wiped', flat.livingAfter > 0, JSON.stringify(flat));
  T2.ok('preparation counts: a palisade takes a step off the carry-on (carry-on 1: through the houses without it, not with it)', one.breaches > 0 && walled.breaches === 0, JSON.stringify({ walled, one }));
  T2.ok('preparation counts: a village sheltered behind the barricade loses nobody to the raid', hid.breaches === 0 && hid.livingAfter === hid.livingBefore, JSON.stringify(hid));
  const _prior = process.exitCode;
  T2.done();
  if (_prior) process.exitCode = _prior;
}

async function wipeLeg(leg) {
  const G = await K.load({ seed: 190431 });
  K.newRun(G);
  const v = G.state.village;
  const { hx, hy } = havenSetup(G);
  // The shipped curve, with the raid roll and cooldown forced so every
  // night raids (the test is about what a raid does, not how often).
  const c = JSON.parse(JSON.stringify(G.data.difficultyCurve));
  for (const k of c.keyframes) { k.raidChance = 1; k.raidCooldown = 1; if (leg === 'flat') k.raidCarryOn = 0; if (leg === 'palisade' || leg === 'one') k.raidCarryOn = 1; }
  delete c.havenRaidRare; // forced nights: the rare scale (2026-12-16) off too
  G.data.difficultyCurve = c;
  if (leg === 'palisade') v.havenTier = Math.max(2, v.havenTier || 0);
  else v.havenTier = 0;
  G.pantryKcalLive = () => 30000;
  G.state.scholar.day = 95;
  // Everyone home, nobody sheltered, nobody away.
  v.away = {};
  if (v.sheltered) v.sheltered = {};
  if (leg === 'sheltered') { v.sheltered = {}; for (const id of G.npcIds()) v.sheltered[id] = { day: G.state.scholar.day }; }
  const livingBefore = G.npcIds().length;
  let raids = 0, breaches = 0;
  for (let night = 0; night < 6 && G.npcIds().length; night++) {
    // Fresh teeth each night: a den of eight big raiders close to Haven
    // whose raid is due. DESIGN CHANGE ON PURPOSE (Steve 2026-12-17): raids
    // come from a known den (raidSources.js), so the forced night is that
    // den's launched raid, not a roll and a draft.
    for (const x of G.worldMonsters().slice()) G.removeWorldMonster(x);
    const big = (G.data.monsters || []).find(d => d.id === 'reunion');
    K.raidDen(G, { mdef: big, broodDef: big, brood: 7, x: Math.min(8, hx + 1), y: Math.min(8, hy + 1), stage: 2, launch: true });
    v.lastRaidDay = -99;
    G.pendingEncounter = false; G.pendingMonsterId = null;
    for (const id of G.npcIds()) { v.health = v.health || {}; if ((v.health[id] || 0) <= 0) continue; v.health[id] = Math.max(v.health[id], 60); }
    const _before = G.npcIds().length;
    if (G.havenRaidTick()) { raids++; breaches += v.lastRaidBreaches || 0; }
    if (process.env.WIPE_DEBUG) console.log('night', night, 'living', _before, '->', G.npcIds().length, 'breaches', v.lastRaidBreaches, 'away', Object.keys(v.away || {}).length, 'health', JSON.stringify(G.npcIds().map(id => (v.health || {})[id])));
    G.state.scholar.day++;
  }
  const livingAfter = G.npcIds().length;
  let villageLost = null;
  if (!livingAfter) { try { G.playerDeath('a raid'); } catch (e) { console.warn('playerDeath', e); } villageLost = !!G.villageLost; }
  const sc = G.scatterState ? G.scatterState() : null;
  const scattered = !!(sc && G.scatterActive());
  const party = sc ? (sc.party || []).filter(id => G.npcIds().indexOf(id) >= 0).length : 0;
  console.log('WIPE ' + JSON.stringify({ leg, raids, breaches, livingBefore, livingAfter, villageLost, scattered, party }));
}
