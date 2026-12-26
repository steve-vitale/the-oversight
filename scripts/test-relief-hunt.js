#!/usr/bin/env node
'use strict';
// No relief option makes food (src/js/safetynets.js answerRelief, reliefHuntPlan,
// the rally's resolveOneAssignment wrap, the rationing villagerMealDay wrap;
// game.js villagerMealDay; havenLife.js relief ask). Steve 2026-12-17: "Idk
// what emergency hunt or long table are or where they came from. Sound like
// they aren't actually needed." The relief package came from
// evidence/2026-10-10/survival-nets.md, bots that could not feed themselves;
// on 2026-10-13 the hunt became two days of food for the roster from nothing
// (hunt_scales), the rally added half the catch again from nothing, and a
// rationing vote halved the body's need with the draw. The coordinator's
// decision (2026-12-17): a named villager may propose sending the hunters, and
// taking it assigns the ordinary hunt duty; the rest of the package stays only
// as real decisions with real costs. Claims, on the real game through the
// shared harness:
//   1. the card offers "Send the hunters" onto the hunt duty, and the rally
//      as a second shift; neither says it makes food;
//   2. the hunters are the best at Haven by the hunt duty's own competence,
//      never the away, the hurt or those already hunting; the same every time;
//   3. answering makes no food: it asks them onto the hunt duty through
//      assignTask, where each may refuse (a stranger's order is refused and
//      the hunt stays unspent); taken, they are on the duty;
//   4. the duty's meat comes off the real wildlife;
//   5. the rally works each food duty a second time (the duty resolved twice)
//      and adds no pantry line of its own;
//   6. a rationing vote halves the draw, not the body's need: the rationed
//      eat less and stay hungrier;
//   7. the exploit detector (scripts/lib/exploit-detector.js) sees no gain at
//      the press of any relief answer.
const { loadGame, setupGame, quietLog } = require('./sim-harness.js');
const detector = require('./lib/exploit-detector.js');

let pass = 0, fail = 0;
function ok(cond, msg) { if (cond) { pass++; console.log('  ok   ' + msg); } else { fail++; console.log('  FAIL ' + msg); } }

async function main() {
  const seed = Number(process.env.SEED || 7);
  const { Game: G } = await loadGame({ seed, mode: 'test-relief-hunt' });
  await quietLog(() => setupGame(G));
  console.log(`No relief option makes food (seed ${seed})`);
  const D = detector.attach(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const said = [];
  const say = G.say;
  G.say = function (t) { said.push(String(t)); return say.apply(this, arguments); };
  const want = 8;
  for (const c of (G.data.background_survivors || [])) {
    if (v.roster.filter(id => id !== G.villagerId).length >= want) break;
    if (v.roster.includes(c.id)) continue;
    v.roster.push(c.id);
    try { G.ensureRosterPerson(c.id, { id: c.id, name: c.name, formerOccupation: c.formerOccupation, charId: c.id }); } catch (e) { console.warn('hire', e && e.message); }
    try { G.npcSetNode(c.id, hx, hy); } catch (e) { console.warn('node', e && e.message); }
  }
  const people = v.roster.filter(id => id !== G.villagerId);
  ok(people.length >= want, `${people.length} people at Haven`);
  v.health = v.health || {};
  for (const id of people) v.health[id] = 100;
  v.away = {}; v.assignments = {};
  v.trust = v.trust || {};
  for (const id of people) v.trust[id] = 5;
  // Who is who: one away, one hurt, one already hunting, one a trained hunter.
  const [away, hurt, hunting, pro, ...rest] = people;
  v.away[away] = { nx: hx, ny: hy, purpose: 'visit', sinceDay: G.state.scholar.day, sincePart: 0, duration: 99 };
  v.health[hurt] = 30;
  v.assignments[hunting] = { task: 'hunt', assignedDay: G.state.scholar.day, assignedPart: 0, via: 'in-person' };
  const tier0 = G.occHuntTier;
  // The one already hunting is a trained hunter too: left out only because
  // they are already on the duty.
  G.occHuntTier = function (vp) { return vp && (vp.id === pro || vp.id === hunting) ? 1.4 : tier0.call(this, vp); };
  const comp = id => G.villagerCompetence(id, 'hunt');

  // ---- 1. the card ----
  G.state.relief = null;
  G.raiseRelief('hunger');
  const card = () => (G.havenAsks() || []).find(a => a.kind === 'relief');
  let k = card();
  const hunt = k && k.choices.find(c => c.id === 'hunt');
  const rally = k && k.choices.find(c => c.id === 'rally');
  ok(hunt && hunt.ok && /^Send the hunters \(3\)$/.test(hunt.label) && /hunt duty/.test(hunt.sub), `the card sends the hunters onto the duty (${hunt && hunt.label} / ${hunt && hunt.sub})`);
  ok(rally && rally.ok && /worked twice/.test(rally.sub) && !/\+50%/.test(rally.sub), `the rally is a second shift (${rally && rally.sub})`);
  ok(!k.choices.some(c => /kcal of meat|days of food/i.test((c.label || '') + (c.sub || ''))), 'no choice promises food');

  // ---- 2. who goes ----
  const plan = G.reliefHuntPlan();
  ok(plan.ok && plan.hunters.length === 3, `three are named (${plan.hunters && plan.hunters.length})`);
  ok(plan.hunters[0] === pro, 'the trained hunter leads');
  ok(!plan.hunters.includes(away) && !plan.hunters.includes(hurt) && !plan.hunters.includes(hunting), 'never the away, the hurt or one already hunting');
  const others = people.filter(id => ![away, hurt, hunting].includes(id) && !plan.hunters.includes(id));
  ok(others.every(id => comp(id) <= Math.min(...plan.hunters.map(comp))), 'the rest are no better hunters than the three');
  ok(JSON.stringify(G.reliefHuntPlan()) === JSON.stringify(plan), 'the same three every time');

  // ---- 3. answering makes no food; people may refuse ----
  const k0 = G.pantryKcal();
  let r = G.havenAnswer('relief', 'hunt');
  ok(G.pantryKcal() === k0, 'no food arrives at the answer');
  ok(r.result === 'refused' && plan.hunters.every(id => !v.assignments[id]), `a stranger's order is refused by every hunter (${r.result})`);
  k = card();
  ok(k && k.choices.some(c => c.id === 'hunt'), 'a refused hunt stays on the card');
  for (const id of people) v.trust[id] = 60;
  r = G.havenAnswer('relief', 'hunt');
  ok(r.ok && r.result === 'hunt', 'trusted, the answer is taken');
  ok(G.pantryKcal() === k0, 'still no food at the answer');
  ok(plan.hunters.every(id => v.assignments[id] && v.assignments[id].task === 'hunt'), 'the three are on the ordinary hunt duty');
  ok(said.some(x => /take up the hunt/.test(x)), 'the fire hears who took it up');
  k = card();
  ok(k && !k.choices.some(c => c.id === 'hunt') && k.choices.some(c => c.id === 'rally'), 'the hunt is spent; the rally stays');

  // ---- 4. the duty's meat is real game ----
  // The ground and the hunt must agree, animal by animal: what is gone from the
  // wild is exactly what the hunt says it killed, by kind, and nothing appears.
  // It was "exactly one gone" while a day on the duty was one kill at most.
  // Since w5 2026-12-25 it is a day's hunt like anybody's own, which can take
  // several small animals.
  const wild = () => { const c = {}; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { const t = G.tileAt(x, y); const wl = t && t.wildlife; if (wl) for (const a in wl) c[a] = (c[a] || 0) + (wl[a] || 0); } return c; };
  const gone = (a, b) => { const o = {}; for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) { const n = (a[id] || 0) - (b[id] || 0); if (n) o[id] = n; } return o; };
  // the kills by kind, out of the hunt's own words ("2 Rabbit, Red Fox")
  let told = {}, takes = 0;
  const byName = new Map((G.data.animals || []).map(q => [q.name || q.id, q.id]));
  const tk = G.takeGameNear;
  G.takeGameNear = function () { const o = tk.apply(this, arguments); takes += o.takes || 0; for (const part of String(o.what || '').split(', ').filter(Boolean)) { const m = part.match(/^(\d+) (.*)$/), id = byName.get(m ? m[2] : part) || part; told[id] = (told[id] || 0) + (m ? +m[1] : 1); } return o; };
  const same = (x, y) => JSON.stringify(Object.entries(x).sort()) === JSON.stringify(Object.entries(y).sort());
  let meat = 0, kills = 0;
  const sp = G.stockPantry;
  G.stockPantry = function (kcal, label) { if (label === 'Game meat') meat += kcal || 0; return sp.apply(this, arguments); };
  for (let i = 0; i < 12 && !kills; i++) {
    const w0 = wild(), m0 = meat; told = {}; takes = 0;
    for (const id of plan.hunters) v.health[id] = 100;
    G.resolveOneAssignment(plan.hunters[0], v.assignments[plan.hunters[0]] || { task: 'hunt' });
    if (meat > m0) { kills++; const g = gone(w0, wild()), n = Object.values(g).reduce((t, x) => t + x, 0); ok(takes >= 1 && n === takes && same(g, told), `the animals gone from the ground are the kills, by kind (gone ${JSON.stringify(g)}, killed ${JSON.stringify(told)}; +${meat - m0} kcal of game meat)`); }
  }
  ok(kills > 0, 'the hunt duty brought meat home within 12 tries');
  G.stockPantry = sp; G.takeGameNear = tk;

  // ---- 5. the rally works the duty twice ----
  let rallyLine = 0;
  const sp2 = G.stockPantry;
  G.stockPantry = function (kcal, label) { if (label === 'Rally second shift') rallyLine++; return sp2.apply(this, arguments); };
  // A duty resolution says one hunt line (a kill, a miss or a hunted-out day).
  const one = id => { for (const p of plan.hunters) v.health[p] = 100; const before = said.length; G.resolveOneAssignment(id, v.assignments[id]); return said.slice(before).filter(x => /🏹/.test(x)).length; };
  const plain = one(plan.hunters[1]);
  G.state.relief.used.rally = false;
  G.answerRelief('rally');
  ok(v.rally && v.rally.until >= G.state.scholar.day, 'the rally holds');
  const rallied = one(plan.hunters[1]);
  ok(plain === 1 && rallied === 2, `the rallied hunter hunts twice (${plain} then ${rallied} hunt lines)`);
  ok(rallyLine === 0, 'the rally adds no food line of its own');
  ok(v._rallyWorked && v._rallyWorked[plan.hunters[1]], 'the second shift is marked for the exhaustion it costs');
  G.stockPantry = sp2;
  v.rally = null;

  // ---- 6. rationing halves the draw, not the need ----
  const eater = rest[0];
  const person = G.getPerson(eater);
  const n0 = G.npcNeeds(eater);
  G.stockPantry(60000, 'test stock', { pieceKcal: 400 });
  const meal = (ration) => {
    v.rationing = ration ? { until: G.state.scholar.day + 3, votedDay: G.state.scholar.day } : null;
    n0.hunger = 60;
    const R = Math.random; Math.random = () => 0.5;
    let res;
    try { res = G.villagerMealDay(eater, person, v, {}); } finally { Math.random = R; }
    return { ate: res.ate, hunger: n0.hunger };
  };
  const full = meal(false), half = meal(true);
  v.rationing = null;
  ok(half.ate < full.ate, `the rationed eat less (${Math.round(half.ate)} vs ${Math.round(full.ate)} kcal)`);
  // Judged by the food they went without, not by a fixed gap: a whole need eases
  // 70 hunger, so missing most of a meal must show as most of that.
  const missed = 70 * (full.ate - half.ate) / full.ate;
  ok(half.hunger >= full.hunger + Math.max(15, 0.8 * missed), `and stay hungrier by what they went without (hunger ${half.hunger} vs ${full.hunger}, short ${Math.round(missed)})`);

  // ---- 7. the detector sees no gain at any relief press ----
  G.state.relief = null;
  G.raiseRelief('sickness');
  for (const opt of ['rations', 'rally', 'hunt', 'triage']) { try { G.havenAnswer('relief', opt); } catch (e) { console.warn('answer', opt, e && e.message); } }
  const rep = D.report();
  const relief = rep.actions.filter(a => /^havenAnswer:relief/.test(a.key));
  ok(relief.length >= 2, `the detector saw the relief answers (${relief.map(a => a.key).join(', ')})`);
  ok(relief.every(a => a.gain <= 0 && !a.zeroCostGain), `no relief answer gained anything at the press (${relief.map(a => a.key + ' ' + a.gain).join(', ')})`);
  ok(!rep.flags.some(f => /relief/.test(f.key || '')), 'no detector flag on relief');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error(e); process.exit(1); });
