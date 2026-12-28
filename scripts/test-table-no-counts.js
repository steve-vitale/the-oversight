#!/usr/bin/env node
// test-table-no-counts.js — the Table screen says no counts (lead
// 2026-12-28, "If you don't know, it doesn't show"; an earlier round put the
// standing, price, reads and bar into words: test-table-said.js). This
// sweeps what is left, at each source, so classic reads the same:
//   - the sitting's audit and a lesser seat's full-seat shortfall
//     (tableSeatLine(seat, true), fullSeatShortfall().words);
//   - the door list: every path's reason, earned or not (path prereq why);
//   - every path x moral, walked six ways: each prompt (the meter line,
//     tableMetersWords; the pantry, tablePantryWords), each option, every
//     line said (the run's price, tablePrice().line; abilities' text).
// The plan, the probes and the Haven panel keep their counts
// (tableSeatLine, fullSeatShortfall().line, tablePrice().terms[].say).
//   node scripts/test-table-no-counts.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('table-no-counts');
const PATHS = ['feared', 'indispensable', 'beloved', 'witness', 'assimilated', 'defiant', 'relay', 'storm'];
const strip = t => String(t || '').replace(/<[^>]+>/g, ' ');
const counted = (t) => { const m = /[^.!?—]*\d[^.!?—]*/.exec(strip(t)); return m ? m[0].trim().slice(0, 160) : null; };

(async () => {
  const Game = await K.load({ seed: 1228 });
  K.newRun(Game);
  const s = Game.state.scholar, pg = Game.progState();
  Game.state.systemArrived = true; s.day = 95;
  Game.wipe = () => {}; Game.tableTrialByCombat = function () { this.tableState().trialed = true; }; Game.podConscriptOffer = null;

  // 1. The sitting: a lesser seat with counts in its detail, then a full one.
  for (const seat of [
    { seat: 'lesser', detail: { rank: 'regional', w1: 3, w2: 4, w3: 2, w4: 1, w5: 0, contestsN: 1, crisesN: 2, stage: 1, foodDeeds: true, ladderPeakStage: 1, ladderCounted: 12, ladderLine: 'Ladder — Village Standing 12/40 to Regional Standing (Fight 9 · Forage 3)', ladderCapstone: null } },
    { seat: 'full', detail: { rank: 'national', w1: 5, w2: 5, w3: 4, w4: 3, w5: 2, contestsN: 3, crisesN: 3, stage: 2, foodDeeds: true, ladderPeakStage: 3, ladderCounted: 96, ladderLine: 'Ladder — National Standing 96/96', ladderCapstone: 'trade_charter' } }]) {
    Game.tableSeat = () => seat;
    pg.table = {}; pg.tableDone = false; pg.tableWaiting = true; s.tableChoices = null; Game.over = false;
    const c = K.captureSays(Game);
    try { Game.tableScene(); } finally { c.restore(); }
    const tc = s.tableChoices || {};
    const audit = c.find(l => /THE AUDIT/.test(l)) || '';
    const bad = [audit, ...c.filter(l => /ledger still wants/.test(l)), tc.prompt, ...(tc.options || []).map(o => o.label)].map(counted).filter(Boolean);
    T.ok(`the ${seat.seat} seat's sitting says its audit${seat.seat === 'lesser' ? ' and what a full seat wants' : ''} in words`, !!audit && !bad.length && (seat.seat !== 'lesser' || c.some(l => /ledger still wants: more of the/.test(l))), JSON.stringify(bad.slice(0, 3)) + ' ' + audit.slice(0, 200));
    if (seat.seat === 'lesser') {
      const fs = Game.fullSeatShortfall(seat);
      T.ok('the plan\'s shortfall line keeps its counts (not the Table screen)', /only 3 of 5/.test(fs.line) && /\d/.test(Game.tableSeatLine(seat)), fs.line.slice(0, 160));
    }
  }

  // 1b. The war path's audit at the sitting (tableDeedLines): kills on
  // their days, more teeth after, later drafts, a wave bar short, and the
  // late war's veterans past the three named.
  {
    const mids = Game.data.monsters.filter(m => m.wave >= 2).slice(0, 4).map(m => m.id);
    const recs = Game.tableDeedRecords, vets = Game.tableLateWarVeterans;
    Game.tableDeedRecords = () => ({
      kills: [0, 1, 2, 3].map(i => ({ mid: mids[i % mids.length], day: 40 + i, by: 'p', wave: 4 })),
      engagements: [0, 1, 2, 3].map(i => ({ mid: mids[i % mids.length], wave: 5 })),
      titans: [], bars: [{ wave: 5, line: 'armor the village (1 of 4 fighters armored)', words: 'armor its fighters' }] });
    const ids = (Game.state.village.roster || []).slice(0, 5);
    Game.tableLateWarVeterans = () => ({ ids, by: Object.fromEntries(ids.map(id => [id, ['carried']])) });
    let lines = [];
    try { lines = Game.tableDeedLines({ seat: 'lesser', detail: {} }).concat([Game.tableLateWarDeedLine()]); } finally { Game.tableDeedRecords = recs; Game.tableLateWarVeterans = vets; }
    const badW = lines.map(counted).filter(Boolean);
    T.ok('the war path and the late war are said at the sitting without counts (no days, no tallies)', lines.length >= 2 && ids.length >= 4 && !badW.length && lines.some(l => /More (teeth|of the later drafts)/.test(l)) && lines.some(l => /fifth wave's bar wants the village to armor its fighters/.test(l)) && lines.some(l => /More besides/.test(l)), JSON.stringify(badW.slice(0, 3)) + ' ' + lines.join(' | ').slice(0, 400));
  }

  // 1c. The dawn beats when the table is withdrawn or held (tableMissingBars)
  // name what is short in words, never "wave-blood unpaid (2/4, 4/4, 1/3)".
  {
    const seat = { seat: 'none', detail: { w1: 2, w2: 4, w3: 1, w4: 0, w5: 0, contestsN: 1, crisesN: 0, rank: 'village', stage: 1, foodDeeds: false, ladderPeakStage: 0, ladderCounted: 3 } };
    const lines = [Game.tableWithdrawLine(seat), Game.tableHoldingLine(seat)];
    const badD = lines.map(counted).filter(Boolean);
    T.ok('the withdrawn and held table\'s dawn beats name what is short in words', !badD.length && lines.every(l => /wave-blood unpaid in the first wave and the third wave/.test(l) && /fewer than two contests survived/.test(l) && /Village Standing/.test(l)), JSON.stringify(badD) + ' ' + lines[0].slice(0, 300));
  }

  // 1d. The relay's leaning, wherever it is read (the Haven relay row, the
  // classic panel, the Relay's meter line): the band by name, no number.
  {
    const leanWas = Game.relayLean;
    const words = [];
    try { for (const l of [-90, -45, -20, 0, 15, 45, 85]) { Game.relayLean = () => l; words.push(Game.relayLeanLabel()); } } finally { Game.relayLean = leanWas; }
    T.ok('the relay leaning reads in words across its range', words.join('|') === 'wholly total|total|between, drifting total|between|between, drifting tender|tender|deeply tender', words.join('|'));
    const swWas = Game.switchboard;
    let row = null;
    try { Game.switchboard = () => ({ holderId: Game.villagerId, bearerHeld: true }); row = (Game.havenGatherings() || []).find(r => r.id === 'relay:probe'); } finally { Game.switchboard = swWas; }
    T.ok('the Haven relay row reads the leaning in words', !!row && /^Leaning: between$/.test(row.sub), row && row.sub);
  }

  // 2. The door list: every path's reason, earned and not, across ledgers.
  const why = [];
  Game.tableSeat = () => ({ seat: 'full', detail: {} });
  const L = Game.ledger();
  for (const lv of [0, 2, 5, 9]) {
    for (const k of Object.keys(L)) if (typeof L[k] === 'number') L[k] = lv;
    pg.sysBond = lv; s.integration = lv * 10;
    for (const p of Game.tableEarnedPaths()) { why.push(p.id + ': ' + p.why); }
  }
  // The earned Relay (deep, or well in with the relay office) and Storm.
  const stg = Game.integrationStage, sw = Game.switchboard;
  for (const [st, office] of [[3, null], [2, { holder: 'p' }]]) {
    Game.integrationStage = () => st; Game.switchboard = () => office;
    for (const p of Game.tableEarnedPaths()) if (p.id === 'relay') why.push('relay: ' + p.why);
  }
  Game.integrationStage = stg; Game.switchboard = sw;
  for (const [k, t] of [['feud', 'a|b'], ['plunder', 'c'], ['feud', 'd|e']]) Game._roadsChaosDeed(k, t);
  for (const p of Game.tableEarnedPaths()) if (p.id === 'storm') why.push('storm: ' + p.why);
  T.ok('the earned Relay and Storm reasons are on the list', why.filter(w => /^relay: The System (runs deep|is well into)/.test(w)).length >= 2 && why.some(w => /^storm: Deeds of chaos/.test(w)), JSON.stringify(why.filter(w => /^(relay|storm)/.test(w)).slice(-3)));
  // The competent bot's door-choice arm reads the standings from state,
  // never the prose (the door list says "a fair claim").
  {
    const POL = require('./policies/competent.js');
    const st = POL.doorChoiceStandings('<p><b>◈ the Feared</b> — (a fair claim)</p>', Game);
    const want = {}; for (const p of Game.tableEarnedPaths()) if (p.earned && p.strength) want[p.id] = p.strength | 0;
    T.ok('the competent bot reads each door\'s standing from state, not the words', Object.keys(want).length > 0 && JSON.stringify(st) === JSON.stringify(want) && !Object.keys(POL.doorChoiceStandings('<p><b>◈ the Feared</b> — (a fair claim)</p>')).length, JSON.stringify({ st, want }));
  }
  const badWhy = why.filter(w => counted(w));
  T.ok('every door\'s reason on the door list is in words (' + why.length + ' reasons)', why.length >= 24 && !badWhy.length, JSON.stringify(badWhy.slice(0, 4)));
  T.ok('the Relay says the System\'s depth as a feeling, not a stage number', why.filter(w => /^relay/.test(w)).every(w => !/stage/i.test(w)), JSON.stringify(why.filter(w => /^relay/.test(w)).slice(0, 3)));
  // Depth and the bond are two things: the reason never puts a level word
  // ("quiet") beside "deep"; the bond is named as what the System is toward
  // you, in the words its shifts are said in ("It is curious now.").
  const relayWhy = why.filter(w => /^relay: The System (runs deep|is well into)/.test(w));
  T.ok('the Relay\'s reason names the System toward you, not a level beside "deep"', relayWhy.length >= 2 && relayWhy.every(w => /The System, toward you: (static|curious|listening|comprehending|champion|kin)\./.test(w) && !/bond (sunk|quiet|faint|building|high|towering)/.test(w)), JSON.stringify(relayWhy));

  // 3. Every path x moral, walked six ways through the Table's own choices.
  const bad = new Map(); let seen = 0, meters = 0;
  for (const p of PATHS) for (const moral of ['light', 'dark']) for (let walk = 0; walk < 6; walk++) {
    pg.table = {}; pg.tableDone = true; Game.over = false; Game.won = false;
    s.grounding = 100; s.relay = {}; pg.sysBond = 0;
    Game.tableBranch = () => ({ branch: moral, light: 0, dark: 0, notes: [] });
    Game.tableState().phase = 'paths';
    const c = K.captureSays(Game);
    try {
      Game.tableStartPath(p);
      for (let i = 0; i < 30; i++) {
        const tc = s.tableChoices; if (!tc || !(tc.options || []).length) break;
        for (const t of [tc.prompt, ...tc.options.map(o => o.label)]) { seen++; const b = counted(t); if (b && !bad.has(b)) bad.set(b, p + ' ' + moral); }
        if (/<i>[^<]*(quiet|faint|building|high|towering|sunk)[^<]*<\/i>/.test(tc.prompt || '')) meters++;
        Game.chooseTableOption(tc.options[(walk + i * (walk + 1)) % tc.options.length].id);
      }
    } finally { c.restore(); }
    for (const l of c) { seen++; const b = counted(l); if (b && !bad.has(b)) bad.set(b, p + ' ' + moral + ' (said)'); }
  }
  T.ok('every Table prompt, option and line said is free of counts (' + seen + ' read, 8 paths x 2 morals x 6 walks)', seen > 2000 && !bad.size, JSON.stringify([...bad].slice(0, 5)));
  T.ok('the meter lines are drawn, in words', meters > 50, 'meter lines ' + meters);

  // 4. The words read right at the edges.
  T.ok('a meter level reads in words (sunk deep, quiet, towering)', Game.tableLevelWord(-6) === 'sunk deep' && Game.tableLevelWord(0) === 'quiet' && Game.tableLevelWord(20) === 'towering');
  T.ok('the pantry reads in words', /deep store/.test(Game.tablePantryWords(47250)) && /few days/.test(Game.tablePantryWords(1200)));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
