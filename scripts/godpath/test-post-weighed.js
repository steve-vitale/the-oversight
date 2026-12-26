// test-post-weighed.js — a post is weighed: the trip in mind against the work
// waiting that the person knows of, by how much they care (agent decision
// 2026-12-25, docs/OPEN-QUESTIONS.md; reworked from the 2026-12-24 rule after
// the failed package 64: the design changed on purpose, so this test was
// rewritten with it).
//
// Proves, on the shared kit (scripts/godpath/lib.js), through the real
// departure gate (villager-objectives objMaybeDepart):
//   1. above low nothing changes: a medic and a keeper with a full pantry stay
//   2. the medic: nobody needing them, they go; a fever seen at Haven holds
//      them; a hurt patient weighs that patient's lost day of work food by
//      the medic's care (1 - selfishness, plus their bond), so a generous or
//      bonded medic stays and a selfish one goes, and Haven hears who was
//      left; knowledge: a hurt patient away whom the medic never saw does not
//      count, the same patient seen before they left does (failing control)
//   3. cover: someone trained at Haven who says yes keeps the post, and their
//      own trip that day does not happen (counted); someone who says no
//      leaves the medic weighing the patient in full; the player is never
//      counted as cover, even with the skill
//   4. a starving Haven sends the medic even past a fever
//   5. the keeper: a ripe bed they worked weighs the wild's take while they
//      are out; the same bed they never sowed or worked does not (failing
//      control); the look-ahead is the trip in mind (a whole day at dawn, one
//      part at dusk); asked by the player, trust and temper decide; cover by
//      a garden hand who says yes; a starving Haven sends them
//   6. the line: once a spell, in the named keeper's words, only where Haven
//      would know; the garden card offers "keep the beds today" only while it
//      would change something
//
// Run: node scripts/godpath/test-post-weighed.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-post-weighed');

(async () => {
  const G = await K.load({ seed: +(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar;
  const H = { x: v.px ?? 4, y: v.py ?? 4 };
  G.map.px = H.x; G.map.py = H.y;
  const people = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead).slice(0, 4);
  T.ok('four residents to work with', people.length === 4, String(people.length));
  const [med, kee, pat, other] = people;
  v.nodePos = v.nodePos || {};
  const home = () => { for (const id of people) { v.nodePos[id] = { nx: H.x, ny: H.y }; if (v.away) delete v.away[id]; } v.postCover = {}; v.foodReturns = {}; G.dayPart = 0; };
  const ready = (id, kind) => Object.assign(G.objOf(id), { kind: kind || 'FORAGE', purpose: 'forage', state: 'ready', indoor: false, tx: H.x, ty: Math.max(0, H.y - 1), companion: null, targetVid: null, solo: true, tightened: false, partsLeft: 3 });
  const fill = () => { v.pantry = []; G.stockPantry(400000, 'Foraged food', { foodKind: 'plant' }); };
  const bare = () => { v.pantry = []; G.stockPantry(20000, 'Foraged food', { foodKind: 'plant' }); }; // low (under 3 days) but not starving (over hungerShare.emptyDays)
  const empty = () => { v.pantry = []; };
  const said = [];
  const say0 = G.say;
  G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };
  const danger0 = G.objDanger;
  G.objDanger = function () { return { verdict: 'go' }; };
  const tryLeave = (id) => G.objMaybeDepart(id, G.npcNode(id), true, H.x, H.y);
  const out = (id) => !!(v.away || {})[id];
  const heal = () => { v.sick = {}; v.health = v.health || {}; for (const id of people) v.health[id] = 100; v.postKnows = {}; };
  // who they are: selfishness and temper set per case (data-driven in play)
  const self = {}, temper = {};
  const self0 = G.selfishness, temper0 = G.npcTemper;
  G.selfishness = function (id) { return self[id] != null ? self[id] : self0.call(this, id); };
  G.npcTemper = function (id) { return temper[id] || 'steady'; };
  const bond = (a, b, val) => { v.bonds = v.bonds || {}; v.bonds[G.bondKey(a, b)] = { v: val, depth: 0, day: s.day, dayGain: 0 }; };
  const unbond = () => { v.bonds = {}; };

  G.getPerson(med).formerOccupation = 'nurse';
  v.medicDuty = med;

  T.section('1. above low nothing changes');
  home(); heal(); fill(); unbond();
  T.ok('the medic duty is held by the nurse', G.medicDutyHolder() === med, String(G.medicDutyHolder()));
  ready(med); tryLeave(med);
  T.ok('a full pantry: the medic stays on their post', !out(med) && G.objOf(med).kind === 'HAVEN_CHORE', JSON.stringify({ away: out(med), kind: G.objOf(med).kind }));
  // held for the day, not by a roll: from part 2, the one part left before evening, at the sickroom's fire
  home(); heal(); fill(); unbond(); G.dayPart = 2; ready(med); tryLeave(med);
  T.ok('held at part 2: one part until evening, at the sickroom\'s fire', G.objOf(med).kind === 'HAVEN_CHORE' && G.objOf(med).partsLeft === 1 && G.objOf(med).chore === 'fire', JSON.stringify(G.objOf(med)));
  G.dayPart = 0;

  T.section('2. the medic weighs the post');
  home(); heal(); bare(); self[med] = 0.15; ready(med);
  const r0 = G.objPostRead(med, G.objOf(med));
  T.ok('the bare pantry reads low, nobody needs them: free', r0 && r0.post === 'medic' && r0.low && !r0.hold && r0.loss === 0, JSON.stringify(r0));
  T.ok('the trip in mind at dawn: three parts of their expected return', r0.gain === 3 * G.foodReturnExpect(med).gather, JSON.stringify({ gain: r0.gain, exp: G.foodReturnExpect(med) }));
  said.length = 0;
  tryLeave(med);
  T.ok('they go out', out(med), JSON.stringify(G.objOf(med)));
  T.ok('Haven hears who left the post and why, once', said.filter(x => x.includes('leaves the sickroom')).length === 1, JSON.stringify(said));
  T.ok('the day is counted', (v.postLeftDays || {}).medic === 1, JSON.stringify(v.postLeftDays));
  home(); ready(med); said.length = 0; tryLeave(med);
  T.ok('the same spell: no second line', out(med) && !said.some(x => x.includes('leaves the sickroom')), JSON.stringify(said));

  // a fever is weighed like a hurt: the sick person's lost day, by care
  const feverCase = (selfish) => { home(); heal(); bare(); unbond(); self[med] = selfish; v.sick[pat] = { severity: 1, day: s.day }; G.objPostHeld(med); ready(med); tryLeave(med); const stayed = !out(med); v.sick = {}; return stayed; };
  T.ok('a fever seen at Haven, a generous medic: they stay', feverCase(0));
  T.ok('a fever seen at Haven, a selfish medic: they weigh it and go', !feverCase(0.75));

  const hurtCase = (selfish, b, hp) => { home(); heal(); bare(); unbond(); self[med] = selfish; if (b != null) bond(med, pat, b); v.health[pat] = hp; said.length = 0; G.objPostHeld(med); ready(med); tryLeave(med); return !out(med); };
  T.ok('generous (keeps nothing): a patient at 60 keeps them (their day of food weighs as much as the trip)', hurtCase(0, null, 60));
  T.ok('fair, no bond: they go', !hurtCase(0.15, null, 60));
  T.ok('and Haven is told who was left hurt, by name', said.some(x => x.includes('though') && x.includes(G.firstRef(pat)) && x.includes('still hurt')), JSON.stringify(said.slice(-3)));
  T.ok('fair, with a bond of 30: they stay', hurtCase(0.15, 30, 60));
  T.ok('selfish, with a bond of 30: they go', !hurtCase(0.75, 30, 60));
  T.ok('a scratch at 90 is past nobody\'s heal gate: even generous goes', !hurtCase(0, null, 90));
  {
    v.memory = v.memory || {}; v.memory[pat] = [];
    hurtCase(0.75, null, 60);
    const ml = (v.memory[pat] || []).filter(m => m.t === 'medic_left');
    T.ok('the one left hurt remembers who went, once', ml.length === 1 && ml[0].medic === med, JSON.stringify(v.memory[pat]));
    v.memory[other] = [];
    T.ok('nobody else is stamped', !(v.memory[other] || []).some(m => m.t === 'medic_left'), JSON.stringify(v.memory[other]));
    const medFirst = G.firstRef(med);
    const o3 = G.convoOpening(other, null);
    T.ok('someone not left behind says nothing of it', !(o3 && o3.thread === 'laidup'), JSON.stringify(o3));
    const o1 = G.convoOpening(pat, null);
    T.ok('talked to, they bring it up by name', !!(o1 && o1.thread === 'laidup' && String(o1.line).includes(medFirst)), JSON.stringify(o1));
    const o2 = G.convoOpening(pat, null);
    T.ok('once: the next talk moves on', !(o2 && o2.thread === 'laidup'), JSON.stringify(o2));
    // ONE ENTRY: memory holds 20 and evicts the oldest; left ten days
    // running, each a fresh spell, keeps one medic_left entry
    v.memory[pat] = [];
    G.remember(pat, 'promise_broken', 'a promise broken before', { trustAtBreak: 50 });
    for (let i = 0; i < 18; i++) G.remember(pat, 'meal', 'filler ' + i);
    for (let d = 0; d < 10; d++) { s.day += 1; hurtCase(0.75, null, 60); }
    const mm = v.memory[pat] || [];
    const ml2 = mm.filter(m => m.t === 'medic_left');
    T.ok('left ten days running: one medic_left entry, updated', ml2.length === 1 && ml2[0].spells >= 10 && ml2[0].day === s.day, JSON.stringify(ml2));
    T.ok('and the promise broken before is still remembered', mm.some(m => m.t === 'promise_broken'), JSON.stringify(mm.map(m => m.t)));
  }

  T.section('2b. only patients the medic knows of');
  {
    // the patient is out on a trip that brings them home hurt while the medic is gone
    const away = (seen) => {
      home(); heal(); bare(); unbond(); self[med] = 0;
      v.health[pat] = 60;
      if (seen) G.objPostSee(med); // the medic saw them before they left
      v.nodePos[pat] = { nx: H.x + 1, ny: H.y };
      v.away = v.away || {}; v.away[pat] = { nx: H.x + 1, ny: H.y, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 1 };
      G.objPostHeld(med); ready(med);
      return G.objPostRead(med, G.objOf(med));
    };
    const unseen = away(false), seen = away(true);
    T.ok('never seen: the hurt patient away does not count', unseen.loss === 0 && !unseen.hold, JSON.stringify(unseen));
    T.ok('seen before they left, due back while the medic is out: they count', seen.loss > 0 && seen.hold, JSON.stringify(seen));
    // the patient due back after the medic is home does not count either
    home(); heal(); bare(); self[med] = 0; v.health[pat] = 60; G.objPostSee(med);
    v.away = v.away || {}; v.away[pat] = { nx: H.x + 1, ny: H.y, purpose: 'forage', sinceDay: s.day, sincePart: 0, duration: 12 };
    ready(med);
    const late = G.objPostRead(med, G.objOf(med));
    T.ok('seen, but back after the trip in mind ends: not counted', late.loss === 0, JSON.stringify(late));
  }

  T.section('3. cover');
  {
    G.getPerson(other).formerOccupation = 'paramedic';
    G.getPerson(kee).formerOccupation = 'doctor';
    // kee and other are trained and at Haven; kee (steady, no bond) is asked
    // first and says no; the patient hurt; a fair medic would stay with a bond
    const cover = (yes) => {
      home(); heal(); bare(); unbond(); self[med] = 0.15; bond(med, pat, 30);
      v.health[pat] = 60; temper[other] = yes ? 'warm' : 'prickly';
      v.medicDuty = med; said.length = 0; G.objPostHeld(med);
      ready(med); ready(other); tryLeave(med);
      return out(med);
    };
    T.ok('asked, a warm trained hand says yes: the medic goes', cover(true), JSON.stringify(G.objPostRead(med, G.objOf(med))));
    T.ok('the line names who keeps the sickroom', said.some(x => x.includes('asks') && x.includes(G.firstRef(other))), JSON.stringify(said));
    T.ok('the one who said yes keeps the post today', (G.objPostCovering(other) || {}).post === 'medic', JSON.stringify(v.postCover));
    tryLeave(other);
    T.ok('and their own trip that day does not happen', !out(other) && G.objOf(other).kind === 'HAVEN_CHORE', JSON.stringify(G.objOf(other)));
    T.ok('counted that day', (v.postCoverDays || {}).medic === 1, JSON.stringify(v.postCoverDays));
    ready(other); tryLeave(other);
    T.ok('not counted twice the same day', (v.postCoverDays || {}).medic === 1, JSON.stringify(v.postCoverDays));
    // kept for the day, not by a roll: the parts until evening, at the post's work
    G.dayPart = 2; ready(other); tryLeave(other);
    T.ok('the cover lasts the parts until evening, at the sickroom\'s fire', G.objOf(other).kind === 'HAVEN_CHORE' && G.objOf(other).partsLeft === 1 && G.objOf(other).chore === 'fire', JSON.stringify(G.objOf(other)));
    G.dayPart = 0;
    G.medicDutyTick();
    T.ok('the medic duty passes to the one who said yes, not the one who said no', v.medicDuty === other, String(v.medicDuty));
    T.ok('the one who said no keeps their own day', !G.objPostCovering(kee));
    T.ok('asked, a prickly hand with no bond says no: the medic stays', !cover(false), JSON.stringify(G.objPostRead(med, G.objOf(med))));
    T.ok('nobody is put on the post who did not agree', !G.objPostCovering(other), JSON.stringify(v.postCover));
    // the bond that counts is with the one asking or the one who would be left
    {
      home(); heal(); bare(); unbond(); self[med] = 0.15; bond(med, pat, 30); bond(pat, other, 60);
      v.health[pat] = 60; temper[other] = 'prickly'; v.medicDuty = med; G.objPostHeld(med); G.objPostSee(med);
      ready(med);
      const rb = G.objPostRead(med, G.objOf(med));
      T.ok('prickly, but bonded (60) to the one who would be left: they say yes', rb.cover === other && !rb.hold, JSON.stringify(rb));
      bond(pat, other, 0); bond(med, other, 60);
      const ra = G.objPostRead(med, G.objOf(med));
      T.ok('prickly, but bonded (60) to the one asking: yes too', ra.cover === other, JSON.stringify(ra));
      bond(med, other, 0); temper[other] = 'warm';
      v.health[other] = 50;
      const rh = G.objPostRead(med, G.objOf(med));
      T.ok('a warm hand hurt past the heal gate is not asked', !rh.cover && rh.hold, JSON.stringify(rh));
      v.health[other] = 100;
      v.postCover = { [other]: { day: s.day, post: 'keeper', for: kee } };
      const rc = G.objPostRead(med, G.objOf(med));
      T.ok('nor one already keeping a post today', !rc.cover && rc.hold, JSON.stringify(rc));
      v.postCover = {};
    }
    G.getPerson(other).formerOccupation = ''; G.getPerson(kee).formerOccupation = '';
    // the player can heal (triage), but is never counted without being asked
    const ab0 = (s.abilities || []).slice();
    K.giveAbility(G, 'triage');
    home(); heal(); bare(); unbond(); self[med] = 0.15; bond(med, pat, 30); v.health[pat] = 60; v.medicDuty = med;
    ready(med);
    G.objPostSee(med);
    T.ok('the player at Haven is Haven\'s healer by the camp rule', G.campHealerId('haven') === G.villagerId, String(G.campHealerId('haven')));
    const rp = G.objPostRead(med, G.objOf(med));
    T.ok('the player, able to heal and at Haven, is not counted as cover', rp.hold && !rp.cover, JSON.stringify(rp));
    s.abilities = ab0;
  }

  T.section('4. a starving Haven sends its medic');
  {
    home(); heal(); empty(); unbond(); self[med] = 0; v.medicDuty = med;
    v.sick[pat] = { severity: 1, day: s.day };
    said.length = 0; G.objPostHeld(med); ready(med);
    const rs = G.objPostRead(med, G.objOf(med));
    T.ok('nothing in the pantry: free, even with a fever at Haven', rs && !rs.hold && rs.why === 'starving', JSON.stringify(rs));
    tryLeave(med);
    T.ok('they go for food', out(med), JSON.stringify(G.objOf(med)));
    v.sick = {};
  }

  T.section('5. the keeper weighs the beds they know');
  v.medicDuty = null; G.getPerson(med).formerOccupation = '';
  const plots = G.gardenPlots();
  if (!plots.length) plots.push({ pid: null, plantedDay: 0, lastTend: 0, lastHarvest: 0, weeds: 0, dead: false });
  const crop = (G.data.plants || []).find(p => p.edibility === 'safe' && ['shoots', 'berries', 'roots'].includes(p.form));
  const bed = plots[0];
  Object.assign(bed, { pid: crop.id, dead: false, sownBy: null, knownBy: {} });
  for (let i = 1; i < plots.length; i++) Object.assign(plots[i], { pid: null, dead: false, sownBy: null, knownBy: {} });
  s.insideHaven = false; G.setGardenKeeper(kee); s.insideHaven = true;
  T.ok('the player named the keeper', v.gardenKeeper === kee && v.gardenKeeperNamed === true);
  const st0 = { plotRipe: G.plotRipe, gardenBedKcal: G.gardenBedKcal, gardenWaitsInGround: G.gardenWaitsInGround, gardenNeedsWeeding: G.gardenNeedsWeeding, gardenSowChoice: G.gardenSowChoice, gardenHands: G.gardenHands };
  let ripe = true, kcal = 60000, hands = [];
  G.plotRipe = function (p) { return p === bed ? ripe : st0.plotRipe.apply(this, arguments); };
  G.gardenBedKcal = function (p) { return p === bed ? kcal : 0; };
  G.gardenWaitsInGround = function () { return false; };
  G.gardenNeedsWeeding = function () { return false; };
  G.gardenSowChoice = function () { return null; };
  G.gardenHands = function () { return hands.slice(); };
  const take = G.data.gardening.wild.takePerDay;
  try {
    home(); heal(); fill(); self[kee] = 0; ready(kee); tryLeave(kee);
    T.ok('a full pantry: the keeper stays', !out(kee) && G.objOf(kee).kind === 'HAVEN_CHORE');
    T.ok('held from dawn: three parts at the beds', G.objOf(kee).chore === 'garden' && G.objOf(kee).partsLeft === 3, JSON.stringify(G.objOf(kee)));
    {
      // the keeper learns the beds by working them (gardenKeeperTurn)
      home(); heal(); bed.knownBy = {};
      const due0 = G.gardenWorkDue, res0 = G.resolveOneAssignment;
      G.gardenWorkDue = () => true; G.resolveOneAssignment = function () {};
      v.gardenKeeperDay = null;
      try { G.gardenKeeperTurn(); } finally { G.gardenWorkDue = due0; G.resolveOneAssignment = res0; }
      T.ok('a day in the rows: the keeper knows the beds', (bed.knownBy || {})[kee] === s.day, JSON.stringify(bed.knownBy));
    }
    home(); heal(); bare(); bed.knownBy = {}; ready(kee);
    const ru = G.objPostRead(kee, G.objOf(kee));
    T.ok('a ripe bed they never sowed or worked: it does not count', ru.loss === 0 && !ru.hold, JSON.stringify(ru));
    bed.knownBy = { [kee]: s.day };
    const rk = G.objPostRead(kee, G.objOf(kee));
    T.ok('the same bed, worked by them: the wild\'s take while they are out', rk.loss === Math.round(take * kcal) && rk.hold && rk.why === 'beds', JSON.stringify({ rk, take }));
    bed.knownBy = {}; bed.sownBy = kee;
    T.ok('sown by them counts the same', G.objPostRead(kee, G.objOf(kee)).hold);
    bed.sownBy = null; bed.knownBy = { [kee]: s.day };
    self[kee] = 0.75;
    T.ok('a selfish keeper weighs it at a quarter: they go', !G.objPostRead(kee, G.objOf(kee)).hold, JSON.stringify(G.objPostRead(kee, G.objOf(kee))));
    self[kee] = 0;
    // the look-ahead is the trip in mind: a whole day at dawn, one part at dusk
    kcal = 30000;
    G.dayPart = 0; const dawn = G.objPostRead(kee, G.objOf(kee));
    G.dayPart = 2; const dusk = G.objPostRead(kee, G.objOf(kee));
    T.ok('at dawn the day\'s food outweighs a 30k bed\'s take: they go', !dawn.hold && dawn.gain === 3 * G.foodReturnExpect(kee).gather, JSON.stringify(dawn));
    T.ok('at dusk one part of food does not: they stay', dusk.hold && dusk.gain === G.foodReturnExpect(kee).gather, JSON.stringify(dusk));
    G.dayPart = 0; kcal = 60000;
    ripe = false;
    T.ok('nothing ripe and no weeds due: free', !G.objPostRead(kee, G.objOf(kee)).hold);
    ripe = true;
    // the player asks: trust and temper decide (gardenKeeperStayToday)
    const ask = (trust, t) => {
      home(); bare(); ripe = false; v.keeperStayAsked = null;
      v.trust = v.trust || {}; v.trust[kee] = trust; temper[kee] = t;
      G.gardenDo('keeperStay');
      ready(kee); tryLeave(kee); const stayed = !out(kee); ripe = true; return stayed;
    };
    T.ok('trusted (60), prickly: they stay when asked', ask(60, 'prickly'));
    T.ok('little trust (10), warm: they stay when asked', ask(10, 'warm'));
    T.ok('little trust (10), prickly: they go anyway', !ask(10, 'prickly'));
    temper[kee] = 'steady'; v.keeperStayAsked = null;
    // cover by a garden hand who says yes
    home(); heal(); bare(); bed.knownBy = { [kee]: s.day }; hands = [other]; temper[other] = 'gentle'; said.length = 0;
    G.objPostHeld(kee); ready(kee); ready(other); tryLeave(kee);
    T.ok('a gentle hand says yes: the keeper goes for food', out(kee), JSON.stringify(G.objPostRead(kee, G.objOf(kee))));
    T.ok('the line names who sees to the beds', said.some(x => x.includes('to see to the beds') && x.includes(G.firstRef(other))), JSON.stringify(said));
    tryLeave(other);
    T.ok('the hand keeps the beds, their own trip does not happen', !out(other) && (G.objPostCovering(other) || {}).post === 'keeper', JSON.stringify({ o: G.objOf(other), c: v.postCover }));
    T.ok('at the beds, for the day: three parts from dawn', G.objOf(other).chore === 'garden' && G.objOf(other).partsLeft === 3, JSON.stringify(G.objOf(other)));
    {
      // the beds that day go to the one who said yes (gardenKeeperTurn)
      const due0 = G.gardenWorkDue, res0 = G.resolveOneAssignment; const worked = [];
      G.gardenWorkDue = () => true; G.resolveOneAssignment = function (id, a) { worked.push([id, a && a.task]); };
      v.gardenKeeperDay = null;
      try { G.gardenKeeperTurn(); } finally { G.gardenWorkDue = due0; G.resolveOneAssignment = res0; }
      T.ok('the beds that day are worked by the one who said yes', worked.length === 1 && worked[0][0] === other && worked[0][1] === 'garden', JSON.stringify(worked));
      T.ok('and working them, they come to know the beds', (bed.knownBy || {})[other] === s.day, JSON.stringify(bed.knownBy));
    }
    hands = [other]; temper[other] = 'prickly';
    home(); heal(); bare(); G.objPostHeld(kee); ready(kee); tryLeave(kee);
    T.ok('a prickly hand with no bond says no: the keeper stays', !out(kee));
    hands = [];
    // starving: the keeper goes whatever the beds
    home(); heal(); empty(); ready(kee);
    const rs = G.objPostRead(kee, G.objOf(kee));
    T.ok('nothing in the pantry: the keeper goes, ripe bed or not', !rs.hold && rs.why === 'starving', JSON.stringify(rs));

    T.section('6. the line and the card');
    home(); heal(); bare(); ripe = false; G.objPostHeld(kee); ready(kee);
    const gc = G.gardenChoices() || {};
    T.ok('the garden card offers asking them to keep the beds today', (gc.choices || []).some(c => c.id === 'keeperStay'), JSON.stringify((gc.choices || []).map(c => c.id)));
    said.length = 0; tryLeave(kee);
    T.ok('beds need nothing, the pantry is bare: they go for food', out(kee), JSON.stringify(G.objOf(kee)));
    T.ok('the named keeper says it in their own words', said.some(x => x.includes('The beds can wait a day. The pots can')), JSON.stringify(said));
    home(); fill(); ready(kee);
    T.ok('with food in, the card does not offer it', !((G.gardenChoices() || {}).choices || []).some(c => c.id === 'keeperStay'));
    tryLeave(kee); // a held day ends the spell
    home(); bare(); v.keeperStayAsked = null; ready(kee);
    G.map.px = (H.x + 3) % 9; G.map.py = H.y;
    said.length = 0; G.state.pendingHavenNews = [];
    tryLeave(kee);
    T.ok('the player away: nothing said on the road', out(kee) && !said.some(x => x.includes('pots')), JSON.stringify(said));
    T.ok('the line waits for the fire', (G.state.pendingHavenNews || []).some(n => String(n.text).includes('pots')), JSON.stringify(G.state.pendingHavenNews));
    G.map.px = H.x; G.map.py = H.y;
  } finally { Object.assign(G, st0); }

  G.objDanger = danger0; G.say = say0; G.selfishness = self0; G.npcTemper = temper0;
  T.done();
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
