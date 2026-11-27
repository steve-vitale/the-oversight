'use strict';
// "They want to win as well" (Steve): the win plan reads what the village
// still lacks for the seat (draft readiness, wave kinds faced, the ladder)
// and turns each bar a villager can move into a scored dawn candidate —
// gear up for real, go out in a party for the kill the village lacks, keep
// banked veterans alive, lean the day's work toward the track that counts.
// It decides nothing itself: the one dawn scorer weighs what it offers.
const K = require('./lib'), T = K.reporter('villager-wants-to-win');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const hx = v.px ?? 4, hy = v.py ?? 4;
  const ids = (v.roster || []).filter(id => id !== G.villagerId && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: two living villagers', ids.length >= 2, String(ids.length));
  if (ids.length < 2) return T.done();
  const [a, b] = ids;
  for (const id of ids) { G.npcSetNode(id, hx, hy); (v.health = v.health || {})[id] = 100; const n = G.npcNeeds(id); n.energy = 80; n.hunger = 10; n.fear = 0; }
  const defs = {}; for (const d of G.data.items) defs[d.id] = d;
  const idOf = it => (it && (it.itemId || it.id)) || it;
  const strip = (vid) => {
    const p = G.getPerson(vid);
    p.items = (p.items || []).filter(it => { const d = defs[idOf(it)] || {}; return !d.weapon && !d.armor; });
    p.stashed = (p.stashed || []).filter(it => { const d = defs[idOf(it)] || {}; return !d.weapon && !d.armor; });
    p.equipped = {};
  };
  const noMeans = () => {
    v.wood = 0; v.weaponCraft = {}; v.avCraft = {};
    const st = G.stashState ? G.stashState() : null; if (st) st.weapons = [];
  };
  const fresh = () => { delete v.winPlanNeedsCache; };
  const orig = { wur: G.waveUnlockReady, ladder: G.villageLadder, seat: G.tableSeat, deed: G.deedGateReady, tick: G.winPlanHavenTick };
  // The bars are stubbed at the functions the feeder reads: this test is
  // about what a villager does with a lack, not about how the lack is counted.
  let short = ['weapons', 'veterans'];
  G.waveUnlockReady = function (w) { return w === 4 ? { ready: false, short: short.slice() } : { ready: true, short: [] }; };
  G.tableSeat = function () { return { detail: { w1: 5, w2: 5, w3: 1, w4: 0, w5: 0 } }; };
  G.villageLadder = function () { return { nextThreshold: 40, shortfall: 8, cap: 12, stage: 1, nextStageName: 'the next rung', countedTracks: { forage: 2, fight: 12, craft: 9 }, capped: ['fight'] }; };
  G.winPlanHavenTick = function () { return null; }; // plans are set by hand below
  try {
    T.section('the village\'s lacks, read once');
    fresh();
    const needs = G.winPlanNeeds();
    T.ok('the draft\'s readiness bar: gear short, a veteran kill short', needs.gearShort && needs.weaponsShort && !needs.armorShort && needs.veteransShort && needs.readyWave === 4 && needs.huntWave === 3, JSON.stringify(needs));
    T.ok('the seat\'s bar: the first wave whose kinds are still unfaced', needs.waveType === 3 && needs.waveTypeHave === 1 && needs.waveTypeNeed === 4);
    T.ok('the ladder: the uncapped track with the most room', needs.ladderTrack === 'forage' && needs.ladderShort === 8);
    T.ok('the bars are sayable', needs.bars.length === 4 && /gear for wave 4/.test(needs.bars[0]), JSON.stringify(needs.bars));
    T.ok('read once a day (cached)', G.winPlanNeeds() === needs);

    T.section('gear up, for real');
    strip(a); noMeans(); v.wood = 10; v.winPlan = {};
    let means = G.winPlanGearMeans(a);
    T.ok('the woodpile is a way to a weapon; nothing here is a way to armor', means.weapon && !means.armor && means.how.indexOf('the woodpile') !== -1, JSON.stringify(means));
    let cands = [{ kind: 'FORAGE', w: 2 }];
    let added = G.winPlanFeedCands(a, cands, hx, hy);
    const gu = added.find(c => c.kind === 'GEAR_UP');
    T.ok('a bare villager with means gets a GEAR_UP candidate, appended to the day\'s list', !!gu && cands.indexOf(gu) !== -1 && gu.winPlanAction === 'gear_up' && gu.vbrainSrc === 'win_plan', JSON.stringify(added));
    T.ok('it carries its reasons (the village\'s lack, their means) and a kit-gap curve', !!gu && /short of weapons for wave 4/.test(gu.considerations[0].note) && /woodpile/.test(gu.considerations[1].note) && gu.curves[0].id === 'kit_gap');
    const wNeed = gu ? gu.w : 0;
    short = ['veterans']; fresh();
    const gu2 = G.winPlanFeedCands(a, [], hx, hy).find(c => c.kind === 'GEAR_UP');
    T.ok('the village being short of gear makes it weigh more than their own lack alone', !!gu2 && wNeed > gu2.w, JSON.stringify({ short: wNeed, notShort: gu2 && gu2.w }));
    short = ['weapons', 'veterans']; fresh();
    // the one dawn scorer weighs it like any other candidate
    const pick = G.vbrainScorePick(a, [{ kind: 'FORAGE', w: 2 }, { kind: 'HAVEN_CHORE', w: 2, chore: 'fire' }].concat(gu ? [Object.assign({}, gu)] : []), { rng: () => 0, noExtras: true });
    const logE = G.vbrainLastLog ? G.vbrainLastLog(a) : null;
    T.ok('the dawn scorer scores it beside the ordinary errands (it is a candidate, not an order)', !!logE && (logE.candidates || logE.pool || []).length >= 1 && !!pick, JSON.stringify(pick && pick.kind));
    // doing it
    const before = G.winPlanStats ? Object.assign({}, G.winPlanStats()) : {};
    const res = G.winPlanGearUpNow(a);
    const after = G.winPlanStats();
    T.ok('winning the dawn means actually taking kit: they end the day armed', res.armed === true && res.gained === true && (after.gearUps || 0) === (before.gearUps || 0) + 1 && (after.gearGains || 0) === (before.gearGains || 0) + 1, JSON.stringify({ res, wood: v.wood }));
    T.ok('an armed, unarmoured villager with no way to armour is offered nothing more', G.winPlanFeedCands(a, [], hx, hy).filter(c => c.kind === 'GEAR_UP').length === 0);
    // no means at all
    strip(b); noMeans(); v.winPlan[b] = { stage: 'gear', holdSinceDay: -1 };
    added = G.winPlanFeedCands(b, [], hx, hy);
    T.ok('nothing to gear up with: a plan-holder holds for kit instead of walking out bare', added.length === 1 && added[0].winPlanAction === 'gear_hold' && added[0].kind === 'HAVEN_CHORE', JSON.stringify(added));
    delete v.winPlan[b];
    T.ok('...and a villager with no plan and no means is offered nothing', G.winPlanFeedCands(b, [], hx, hy).length === 0);
    // failing control
    strip(b); v.wood = 10;
    T.ok('fixture for the control: the feed offers gear', G.winPlanFeedCands(b, [], hx, hy).some(c => c.kind === 'GEAR_UP'));
    G.winPlanDisableFeed = true;
    T.ok('control: with the feed off the same villager is offered nothing', G.winPlanFeedCands(b, [], hx, hy).length === 0);
    G.winPlanDisableFeed = false;
    v.wood = 0;

    T.section('banked veterans stay alive');
    const day = G.state.scholar.day;
    G.state.waveKillLog = (G.state.waveKillLog || []).concat([{ by: a, w: 4, day }]);
    cands = [{ kind: 'EXPEDITION', w: 3 }, { kind: 'DUTY', dutyTask: 'hunt', w: 3 }, { kind: 'FORAGE', w: 2 }, { kind: 'DUTY', dutyTask: 'water', w: 3 }];
    G.winPlanFeedCands(a, cands, hx, hy);
    const banked = c => (c.curves || []).some(k => k.id === 'veteran_banked' && k.curve === 0.4);
    T.ok('a wave-4 veteran\'s fight-seeking candidates bend down; their ordinary work does not', banked(cands[0]) && banked(cands[1]) && !banked(cands[2]) && !banked(cands[3]), JSON.stringify(cands.map(c => (c.curves || []).map(k => k.id))));
    G.winPlanFeedCands(a, cands, hx, hy);
    T.ok('the bend is applied once', cands[0].curves.filter(k => k.id === 'veteran_banked').length === 1);
    G.winPlanDisableBank = true;
    cands = [{ kind: 'EXPEDITION', w: 3 }];
    G.winPlanFeedCands(a, cands, hx, hy);
    T.ok('control: with the bank seam off the same veteran\'s expedition is not bent', !banked(cands[0]));
    G.winPlanDisableBank = false;
    cands = [{ kind: 'EXPEDITION', w: 3 }];
    G.winPlanFeedCands(b, cands, hx, hy);
    T.ok('a villager with no such kill keeps their appetite', !banked(cands[0]));

    T.section('the ladder leans the day\'s ordinary work');
    cands = [{ kind: 'FORAGE', w: 2 }, { kind: 'EXPLORE', w: 2 }, { kind: 'VISIT', w: 2 }];
    G.winPlanFeedCands(b, cands, hx, hy);
    T.ok('work on the track that still counts weighs more; other work is untouched', cands[0].w > 2 && cands[0].winLean === 'forage' && cands[1].w === 2 && cands[2].w === 2, JSON.stringify(cands.map(c => c.w)));
    T.ok('the lean says why', /ladder: the village is 8 short and forage still counts/.test(cands[0].considerations[0].note));
    const w1 = cands[0].w;
    G.winPlanFeedCands(b, cands, hx, hy);
    T.ok('the lean is applied once', cands[0].w === w1);

    T.section('wired');
    const brain = K.readSrc('src/js/villager-brain.js');
    T.ok('the dawn feeder asks the win plan', /winPlanFeedCands\(/.test(brain));
    T.ok('the GEAR_UP commitment is acted on', /winPlanGearUpNow\(/.test(brain));
    T.ok('a party candidate launches through the shared launcher', /winPlanLaunchParty\(/.test(brain));
  } finally {
    G.waveUnlockReady = orig.wur; G.villageLadder = orig.ladder; G.tableSeat = orig.seat; G.deedGateReady = orig.deed; G.winPlanHavenTick = orig.tick;
    G.winPlanDisableFeed = false;
  }
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
