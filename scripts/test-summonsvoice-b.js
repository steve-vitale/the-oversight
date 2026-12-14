// test-summonsvoice-b.js — staged proof for sim-summonsvoice-b
// (prereg evidence/2026-12-06/sim-summonsvoice-b-prereg.md §6).
// Encounter-gear fixture (Steve 2026-11-13): geared scholar WITH
// party present, never fresh un-geared solo. Real game load via
// sim-harness (full src/js list in index.html order minus
// DOM-only files, Math.random seeded before eval by the harness,
// Game.save never stubbed). Broken control = SUMMONSVOICE=0
// (exact old verbatim opening/brief/notes at every staging).
// Run: node scripts/test-summonsvoice-b.js
'use strict';
const assert = require('assert');
let n = 0;
const eq = (a, b, m) => { assert.strictEqual(a, b, m); n++; };
const ok = (c, m) => { assert(c, m); n++; };

const OLD_OPENING = [
  '📺 RATINGS SUMMONS — the numbers are soft and the System is nervous.',
  '📺 "WE NEED A MOMENT. YOU WILL PROVIDE THE MOMENT." The cameras are already rolling.',
];
const OLD_BRIEF = '📺 The brief: a promo stunt, live, sixty seconds, for the ratings. The System suggests interpretive dance about the food supply. The chat suggests worse.\n\nYour body is the budget. Your dignity is the marketing spend.';
const OLD_NOTES = [
  'You commit completely — dance, pratfall, a speech about turnips that somehow lands. The numbers tick UP while you\'re still moving. The System is delighted in seventeen languages.',
  'You do the smallest possible version. A wave. A nod. The chat clocks it instantly — "HE\'S PHONING IT IN" trends in four systems.',
  'You look straight into the lens and say no. The silence that follows is the most-watched nine seconds of the week.',
];
const OLD_LABELS = ['Do the stunt', 'Phone it in', 'Refuse on camera'];
const OLD_SUBS = ['200 kcal, 4 trauma — full commitment', '2 trauma, minimum viable effort', 'the no is the content'];
const OLD_NEXT = ['WIN', 'LOSE', 'REFUSE'];

(async function () {
  const { loadGame, setupGame, quietLog, driveContests } = require('./sim-harness');
  const { riskAware } = require('./policies/risk-aware');
  const sysLines = [];
  const { Game, loadFails } = await loadGame({ seed: 7, mode: 'summonsvoice-b-unit', captureSysSay: sysLines });
  if (loadFails && loadFails.length) { console.log('FAIL module load: ' + loadFails.join('; ')); process.exitCode = 1; return; }
  await quietLog(async () => { await setupGame(Game); });
  const sch = Game.state.scholar;
  const roster = (Game.state.village.roster || []).filter(id => id !== Game.villagerId);
  ok(roster.length >= 2, 'party present (geared scholar + companions, not solo)');
  sch.equipped = { melee: { itemId: 'starfall_lance', name: 'Starfall lance' },
    ranged: { itemId: 'crude_bow', name: 'Crude bow' } };
  const fullHp = () => { sch.health = (Game.maxHealth ? Game.maxHealth() : 100); };
  fullHp();
  const voiceOff = () => { process.env.SUMMONSVOICE = '0'; };
  const voiceOn = () => { delete process.env.SUMMONSVOICE; };
  const stage = (day, count) => {
    sch.day = day;
    Game.state.cxAdapt = Game.state.cxAdapt || {};
    Game.state.cxAdapt.showStale = Game.state.cxAdapt.showStale || {};
    Game.state.cxAdapt.showStale.__summons = count;
    Game.tbfight = null;
    Game.state.activeContest = null;
  };
  const checkMechanics = (phases, tag) => {
    const ch = phases[0].choices;
    eq(ch.length, 3, tag + ': three choices');
    ch.forEach((c, i) => {
      eq(c.label, OLD_LABELS[i], tag + ': label ' + i + ' exact old');
      eq(c.sub, OLD_SUBS[i], tag + ': sub ' + i + ' exact old (cost truth)');
      eq(c.next, OLD_NEXT[i], tag + ': next ' + i + ' exact old');
    });
    eq(ch[0].do.reqKcal, 200, tag + ': stunt reqKcal 200');
    eq(ch[0].do.kcal, -200, tag + ': stunt kcal -200');
    eq(ch[0].do.trauma, 4, tag + ': stunt trauma 4');
    eq(ch[1].do.trauma, 2, tag + ': phone trauma 2');
    eq(ch[1].do.kcal, undefined, tag + ': phone no kcal cost');
    eq(ch[2].do.trauma, undefined, tag + ': refuse no trauma cost');
    eq(ch[2].do.kcal, undefined, tag + ': refuse no kcal cost');
    eq(phases[0].beat, 'showDeclare', tag + ': beat preserved');
  };
  const checkTruth = (phases, tag) => {
    const brief = phases[0].text;
    ok(/sixty seconds/.test(brief), tag + ': brief sixty-seconds anchor');
    ok(/Your body is the budget\./.test(brief), tag + ': brief body-budget anchor');
    ok(!/(care package (will|is yours|guaranteed)|guaranteed? (a )?care package)/i.test(brief),
      tag + ': brief never guarantees a care package');
    const anchors = [/numbers tick/, /chat clocks it/, /say no/];
    phases[0].choices.forEach((c, i) => {
      ok(anchors[i].test(c.do.note), tag + ': note ' + i + ' truthful anchor');
      ok(!/(care package (will|is yours|guaranteed)|guaranteed? (a )?care package)/i.test(c.do.note),
        tag + ': note ' + i + ' never guarantees a care package');
    });
    ok(!/(no cost|nothing happens|costs? (you )?nothing)/i.test(phases[0].choices[2].do.note),
      tag + ': refuse note never claims no cost');
  };

  // (a) STAGED VARIETY: 36 stagings across days/counts.
  voiceOn();
  const briefs = new Set(), openings = new Set();
  const notes = [new Set(), new Set(), new Set()];
  let stagings = 0;
  for (let day = 14; day <= 49; day++) {
    stage(day, day % 4);
    const before = sysLines.length;
    const ac = Game.fireRatingsSummons();
    ok(ac && ac.kind === 'summons', 'staged day ' + day + ': summons fired');
    stagings++;
    openings.add(sysLines[before] + '\n' + sysLines[before + 1]);
    briefs.add(ac.phases[0].text);
    ac.phases[0].choices.forEach((c, i) => notes[i].add(c.do.note));
    checkMechanics(ac.phases, 'staged day ' + day);
    checkTruth(ac.phases, 'staged day ' + day);
    Game.state.activeContest = null;
  }
  eq(stagings, 36, 'staged 36 summons fires');
  ok(briefs.size >= 5, 'distinct briefs >= 5 (got ' + briefs.size + ')');
  ok(openings.size >= 4, 'distinct opening pairs >= 4 (got ' + openings.size + ')');
  notes.forEach((s, i) => ok(s.size >= 4, 'distinct notes choice ' + i + ' >= 4 (got ' + s.size + ')'));
  ok(briefs.has(OLD_BRIEF), 'old verbatim brief remains in rotation (variant 0)');
  // Deterministic: same day/count/id re-fire = same variant.
  stage(30, 2);
  const p1 = Game.ratingsSummonsPhases();
  const p2 = Game.ratingsSummonsPhases();
  eq(p1[0].text, p2[0].text, 'deterministic brief on re-stage');
  eq(p1[0].choices[0].do.note, p2[0].choices[0].do.note, 'deterministic stunt note on re-stage');
  // Count moves the pick somewhere across counts (not day-only).
  const byCount = new Set();
  for (let count = 0; count < 8; count++) { stage(30, count); byCount.add(Game.ratingsSummonsPhases()[0].text); }
  ok(byCount.size >= 2, 'completed-summons count varies the brief (got ' + byCount.size + ')');

  // (b) SUMMONSVOICE=0 EXACT OLD at several days/counts.
  voiceOff();
  for (const [day, count] of [[14, 0], [30, 2], [49, 3], [80, 7]]) {
    stage(day, count);
    const before = sysLines.length;
    const ac = Game.fireRatingsSummons();
    eq(sysLines[before], OLD_OPENING[0], 'voice=0 day ' + day + ': opening line 1 byte-exact old');
    eq(sysLines[before + 1], OLD_OPENING[1], 'voice=0 day ' + day + ': opening line 2 byte-exact old');
    eq(ac.phases[0].text, OLD_BRIEF, 'voice=0 day ' + day + ': brief byte-exact old');
    ac.phases[0].choices.forEach((c, i) =>
      eq(c.do.note, OLD_NOTES[i], 'voice=0 day ' + day + ': note ' + i + ' byte-exact old'));
    checkMechanics(ac.phases, 'voice=0 day ' + day);
    Game.state.activeContest = null;
  }

  // (e) NO RNG CONSUMPTION: phases alone draw zero; full fire
  // draws identical counts voice on vs off.
  const realRandom = Math.random;
  let draws = 0;
  Math.random = function () { draws++; return realRandom(); };
  try {
    voiceOn(); stage(33, 1); draws = 0;
    Game.ratingsSummonsPhases();
    eq(draws, 0, 'ratingsSummonsPhases voice ON: zero Math.random draws');
    voiceOff(); stage(33, 1); draws = 0;
    Game.ratingsSummonsPhases();
    eq(draws, 0, 'ratingsSummonsPhases voice=0: zero Math.random draws');
    voiceOn(); stage(33, 1); fullHp(); sch.kcal = 800; draws = 0;
    Game.fireRatingsSummons();
    const drawsOn = draws;
    Game.state.activeContest = null;
    voiceOff(); stage(33, 1); fullHp(); sch.kcal = 800; draws = 0;
    Game.fireRatingsSummons();
    eq(draws, drawsOn, 'fireRatingsSummons RNG draws identical voice on/off (' + drawsOn + ')');
    Game.state.activeContest = null;
  } finally { Math.random = realRandom; }

  // (c) MECHANICS LANDING, voice ON: stunt / phone / refuse.
  voiceOn();
  const favor = () => (Game.apFanLane ? Game.apFanLane('showbiz') : 0);
  const land = (idx, day) => {
    stage(day, 1); fullHp(); sch.kcal = 800; sch.trauma = 10;
    const ac = Game.fireRatingsSummons();
    const f0 = favor();
    const vv0 = (Game.state.village || {}).viewership;
    const r = Game.contestChoose(idx);
    return { ac, r, f0, f1: favor(), vv0, vv1: (Game.state.village || {}).viewership };
  };
  let L = land(0, 41);
  eq(sch.kcal, 600, 'stunt lands: kcal 800 -> 600 (-200)');
  eq(sch.trauma, 14, 'stunt lands: trauma +4');
  eq(L.f1 - L.f0, 3, 'stunt lands: showbiz favor +3');
  if (L.vv0 != null) ok(L.vv1 > L.vv0, 'stunt lands: viewership ticked up (' + L.vv0 + ' -> ' + L.vv1 + ')');
  eq(L.r && L.r.outcome, 'show_won', 'stunt lands: WIN outcome');
  L = land(1, 42);
  eq(sch.kcal, 800, 'phone lands: kcal untouched');
  eq(sch.trauma, 12, 'phone lands: trauma +2');
  eq(L.f1 - L.f0, 1, 'phone lands: showbiz favor +1 (quietly filed)');
  eq(L.r && L.r.outcome, 'show_lost', 'phone lands: LOSE outcome');
  L = land(2, 43);
  eq(sch.kcal, 800, 'refuse lands: kcal untouched');
  eq(sch.trauma, 10, 'refuse lands: trauma untouched');
  eq(L.f1 - L.f0, -2, 'refuse lands: showbiz favor -2');
  eq(L.r && L.r.outcome, 'show_refused', 'refuse lands: REFUSE outcome');

  // (d) BLOCKED PRESERVED voice on and off: empty-tank refusal
  // once, no advance, then phone-it-in via risk-aware drive.
  for (const gate of ['on', 'off']) {
    if (gate === 'on') voiceOn(); else voiceOff();
    stage(44, 1); fullHp(); sch.kcal = 0;
    const ac = Game.fireRatingsSummons();
    const refusalsBefore = sysLines.filter(l => /don't have the body for that/.test(String(l))).length;
    const blocked = Game.contestChoose(0);
    ok(blocked && blocked.blocked, 'blocked voice ' + gate + ': stunt refused as blocked');
    eq(sysLines.filter(l => /don't have the body for that/.test(String(l))).length - refusalsBefore, 1,
      'blocked voice ' + gate + ': refusal voiced exactly once');
    ok(Game.state.activeContest === ac, 'blocked voice ' + gate + ': no advance, modal stays up');
    eq(sch.kcal, 0, 'blocked voice ' + gate + ': no kcal taken');
    driveContests(Game, riskAware, {});
    eq(ac._approach && ac._approach[0], 1, 'blocked voice ' + gate + ': fell through to phone-it-in');
    ok(!Game.state.activeContest || Game.state.activeContest.phase === 'done',
      'blocked voice ' + gate + ': contest landed');
  }

  // Castability refusal unchanged (dead scholar never summoned).
  voiceOn(); stage(45, 1); sch.health = 0;
  eq(Game.fireRatingsSummons(), null, 'castability: dead scholar not summoned');
  ok(/finds no one fit for the cameras/.test(String(sysLines[sysLines.length - 1])),
    'castability: refusal said aloud');
  fullHp();

  voiceOn();
  Game.state.activeContest = null;
  Game.tbfight = null;
  console.log('test-summonsvoice-b: ' + n + '/' + n + ' passed');
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
