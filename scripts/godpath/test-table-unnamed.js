'use strict';
// No spoilers (Steve 2026-10-14: "Not just greyed out before 90, nonexistent.
// Don't spoil the game for them."; the day floor lifted 2026-11-16, so the
// Table exists for the player once it is set). Lines that can come before it
// is set do not name it, and keep their original words once it is.
const K = require('./lib'), T = K.reporter('table unnamed');
// The giveaways: the Table's name, its sign and its seats. Game-show premise
// words (the galaxy watching, contest judges) and furniture tables are not.
const GIVE = /\b(the table|tables? (is|are) set|galactic|ring of (pale )?light|(full|lesser|your|the) seat|seats? at)\b/i;
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  T.ok('a new run: the Table is not known', G.tableKnown() === false);
  // A question writes nothing (lead 2026-12-24): asking whether the Table is
  // known, reading a delayed code line or a delayed data line creates no
  // progression record (one made by a read moved the save boundary
  // test-village-action-handoff watches), nor the Table's own record.
  { const sc = G.state.scholar, pg0 = sc.prog; delete sc.prog;
    const asked = G.tableKnown(); const afterAsk = 'prog' in sc;
    const rung = G.ladderCfg().stageNames[4]; const afterCode = 'prog' in sc;
    const hv = (G.data.abilities || []).find(x => x.id === 'harvest_table'); const fl = hv && hv.flavor; const afterData = 'prog' in sc;
    sc.prog = { arc: 1 }; G.tableKnown(); const tableMade = 'table' in sc.prog;
    if (pg0) sc.prog = pg0; else delete sc.prog;
    T.ok('a read writes nothing: tableKnown, a delayed code line and a delayed data line create no record', asked === false && !afterAsk && rung === 'The Last Rung' && !afterCode && /THE POT IS FULL/.test(fl || '') && !afterData && !tableMade, JSON.stringify({ asked, afterAsk, rung, afterCode, afterData, tableMade })); }
  const real = G.tableKnown;
  const both = (fn) => { G.tableKnown = () => false; const a = fn(); G.tableKnown = () => true; const b = fn(); G.tableKnown = real; return [String(a), String(b)]; };

  // Capstone delivery lines (table.js): seat and mercy.
  const [mercyA, mercyB] = both(() => G._capstoneMercyLine());
  T.ok('capstone mercy line: no Table before it is set', !/table|seat/i.test(mercyA), mercyA);
  T.ok('capstone mercy line: the original once it is set', /^◈ THE TABLE — between now and the seat/.test(mercyB), mercyB);
  const [seatA] = both(() => G._capstoneSeatLine());
  T.ok('capstone seat line: no seat named before the Table is set', !/table|seat/i.test(seatA), seatA);

  // The charter voice (hierarchy.js): every variant, across many days.
  const voice = (known) => { G.tableKnown = () => known; const out = new Set(); for (let d = 0; d < 60; d++) out.add(G._charterVoiceLine('Mei', 'Stonebridge', 1, d, 'ov1')); G.tableKnown = real; return [...out]; };
  const vA = voice(false), vB = voice(true);
  T.ok('charter voice: no variant names the table before it is set', vA.length >= 3 && vA.every(l => !/table/i.test(l)), vA.filter(l => /table/i.test(l)).join(' | '));
  T.ok('charter voice: the deed line keeps "the table" once it is set', vB.some(l => /the table wants a deed/.test(l)), vB.join(' | ').slice(0, 300));

  // The relay's "ask me again" (relay-dialogue.js tokens).
  const scene = (known) => { G.tableKnown = () => known; G.relayOpenScene('chk-both-hands'); G.tableKnown = real; const r = G.state.pendingRelayScene && G.state.pendingRelayScene.resolved; return r ? r.choices.find(c => c.id === 'deflect') : null; };
  const dA = scene(false), dB = scene(true);
  T.ok('relay: "ask me again" does not name the table before it is set', !!dA && !/table/i.test(dA.label + dA.say.join(' ')), dA && dA.label + ' ' + dA.say.join(' '));
  T.ok('relay: the original once it is set', !!dB && dB.label === '"Ask me again at the table."' && /AT THE TABLE," it repeats\. "WHEN IT COUNTS\./.test(dB.say[1]), dB && dB.say[1]);

  // The Long Way Home warning (nomad-drive.js).
  const leave = (known) => {
    G.tableKnown = () => known; const N = G.nomad, was = N.canLeave; N.canLeave = () => ({ ok: true, kin: [] });
    const said = [], s0 = G.say; G.say = function (m) { said.push(String(m)); return s0.apply(this, arguments); };
    G.nomadDrive._leaveArmed = 0; try { G.nomadDrive.leaveTap(); } finally { G.say = s0; N.canLeave = was; G.tableKnown = real; }
    return said.join(' ');
  };
  const lA = leave(false), lB = leave(true);
  T.ok('leaving Haven: the warning does not name the Table before it is set', /Walk away from Haven/.test(lA) && !/table/i.test(lA), lA);
  T.ok('leaving Haven: "gives up the Table" once it is set', /gives up the Table/.test(lB), lB);

  // Achievements: the Table's are not listed or counted until it is reached.
  G.tableKnown = () => false;
  const listA = G.metaList(), sumA = G.metaSummary();
  T.ok('achievements: no Table entry, count or category before it is reached', !listA.some(a => a.cat === 'table' || a.id === 'es-clean-table') && !sumA.byCat.table && sumA.total === listA.length, JSON.stringify(sumA.byCat.table || null));
  G.tableKnown = () => true;
  const listB = G.metaList(), sumB = G.metaSummary();
  T.ok('achievements: listed once this run has the Table', listB.some(a => a.cat === 'table') && listB.some(a => a.id === 'es-clean-table') && !!sumB.byCat.table && sumB.total === listB.length);
  G.tableKnown = real;

  // What the run says while it happens: every say() and journal note.
  const heard = (known, fn) => {
    const out = [], s0 = G.say, j0 = G.journalNote;
    G.tableKnown = () => known;
    G.say = function (m) { out.push(String(m)); return s0.apply(this, arguments); };
    G.journalNote = function (a, b, m) { out.push(String(m)); return j0 ? j0.apply(this, arguments) : undefined; };
    try { fn(); } finally { G.say = s0; G.journalNote = j0; G.tableKnown = real; }
    return out.join(' | ');
  };

  // The global beat (hierarchy.js): the summons, the feast and the unlock.
  const globalRun = (how) => () => { G.state.globalLive = false; G.state.pendingGlobal = null; G.stageGlobalBeat(40); G.answerGlobalChoice(how); };
  const gA = heard(false, globalRun('feast')), gB = heard(true, globalRun('feast'));
  T.ok('global beat: the summons, feast and unlock do not name the Table before it is set', /THE WORLD IS WATCHING/.test(gA) && /Species agency: unlocked/.test(gA) && !/the table (comes|makes|has)|not the table|at the table yet/i.test(gA), gA.slice(0, 600));
  T.ok('global beat: the original Table lines once it is set', /This is not the table\. The table comes later\./.test(gB) && /the table makes a note/.test(gB) && /But the table has your name now/.test(gB) && /The table comes later\./.test(gB.split('Haven is global')[1] || ''), gB.slice(0, 600));
  const dA2 = heard(false, globalRun('decline'));
  T.ok('global beat, declined: the unlock and the journal do not name the Table', /Species agency: unlocked\. Somebody out there has your name now/.test(dA2) && !/table comes later|at the table yet/i.test(dA2), dA2.slice(0, 400));
  G.state.globalLive = false; G.state.pendingGlobal = null;

  // The pellet's cold seat (progression.js checkArc): day 90+, seat none,
  // the reactor online. PREPARED: the arc's inputs, stubbed to that state.
  const pg = G.progState(), sch = G.state.scholar;
  const keep = {}, stub = { integrationStage: () => 2, codexBreadth: () => 20, villageNotabilityScore: () => 20, ladderPeakStage: () => 2, tableSeat: () => ({ seat: 'none', detail: {} }), fusionReactorOnline: () => true };
  for (const k of Object.keys(stub)) { keep[k] = G[k]; G[k] = stub[k]; }
  const keepState = { day: sch.day, crises: pg.crises, sys: G.state.systemArrived, base: pg.baseBreadth, ann: pg.tableAnnounced };
  const pellet = (known) => heard(known, () => { pg.reactorSeatTold = false; pg.crises = { a: 1, b: 1 }; pg.baseBreadth = 0; G.state.systemArrived = true; sch.day = 95; G.checkArc(); });
  let pA, pB;
  try { pA = pellet(false); pB = pellet(true); }
  finally { for (const k of Object.keys(stub)) G[k] = keep[k]; sch.day = keepState.day; pg.crises = keepState.crises; G.state.systemArrived = keepState.sys; pg.baseBreadth = keepState.base; pg.tableAnnounced = keepState.ann; }
  // The ring of light is the Table's own sign, so before it is set the
  // System speaks of a ledger instead (w13 2026-12-24; the test changed
  // on purpose with the line).
  T.ok('the pellet\'s cold seat: the System\'s ledger, no Table, ring or seat, before the Table is set', /the ledger opens on Haven/.test(pA) && !GIVE.test(pA) && !/PRICE/.test(pA), pA.slice(0, 400));
  T.ok('the pellet\'s cold seat: "THE TABLE" once it is set', /◈ THE TABLE — the ring of pale light/.test(pB), pB.slice(0, 400));

  // A veteran waiting on a companion (villager-brain.js holdVoice).
  const vet = (G.state.village.roster || []).find(id => id !== G.villagerId);
  const today = (G.state.scholar.day || 1);
  const vetSay = (known) => heard(known, () => {
    const br = G.state.village.vbrain || (G.vbrainCommit(vet), G.state.village.vbrain);
    br.holdSaid = {}; br.commit[vet] = { day: today, kind: 'HAVEN_CHORE', winPlanAction: 'veteran_guard', companion: null };
    G.vbrainExecuteDepart(vet, G.havenX || 5, G.havenY || 5, false);
  });
  const vA2 = vetSay(false), vB2 = vetSay(true);
  T.ok('a veteran waiting: "has the kills" without the Table before it is set', / has the kills, but no one to walk out with yet/.test(vA2), vA2);
  T.ok('a veteran waiting: "the kills for the table" once it is set', / has the kills for the table, but no one to walk out with yet/.test(vB2), vB2);

  // CONTROL: the giveaway pattern does see the words it guards against.
  T.ok('control: the pattern catches the Table, its ring and its seats', ['◈ THE TABLE — x', 'the Galactic Seat', 'A ring of pale light', 'the full seat wants', 'The lesser seat is priced'].every(t => GIVE.test(t)) && !GIVE.test('The galaxy reckons. The judges are watching. Long Table: the pot in the middle.'));

  // The seat-waiting beat (progression.js checkArc): day 90+, seat none, no
  // reactor. PREPARED: the arc's inputs, stubbed to that state.
  const stub2 = Object.assign({}, stub, { fusionReactorOnline: () => false });
  for (const k of Object.keys(stub2)) { keep[k] = G[k]; G[k] = stub2[k]; }
  const waiting = (known) => heard(known, () => { pg.reactorSeatTold = false; pg.seatWaitingTold = false; pg.crises = { a: 1, b: 1 }; pg.baseBreadth = 0; G.state.systemArrived = true; sch.day = 95; G.checkArc(); });
  let wA, wB;
  try { wA = waiting(false); wB = waiting(true); }
  finally { for (const k of Object.keys(stub2)) G[k] = keep[k]; sch.day = keepState.day; pg.crises = keepState.crises; G.state.systemArrived = keepState.sys; pg.baseBreadth = keepState.base; pg.tableAnnounced = keepState.ann; }
  T.ok('seat waiting: the ledger still wants, no Table, ring or seat, before the Table is set', /the ledger opens on Haven/.test(wA) && /The ledger still wants/.test(wA) && !GIVE.test(wA), wA.slice(0, 400));
  T.ok('seat waiting: "THE TABLE" once it is set', /◈ THE TABLE — the ring of pale light flickers at the edge of the sky\.\.\. and does not come\. Not yet\./.test(wB), wB.slice(0, 400));

  // Two kinds of delayed line (lead 2026-12-24: nothing is cut, only
  // delayed): a code line that asks tableKnown, and a data line with a
  // <field>BeforeTable twin (table.js tableGateData). Each is checked both
  // ways: unnamed before, the authored words once the Table is set.
  // Code kind, 1: the ladder's top rung and the System's rung beats.
  const rungs = (known) => { G.tableKnown = () => known; const out = []; const ss0 = G.sysSay; G.sysSay = function (t) { out.push(String(t)); };
    try { for (let st = 1; st <= 3; st++) G.ladderStageBeat(st); return { names: G.ladderCfg().stageNames, beats: out }; } finally { G.sysSay = ss0; G.tableKnown = real; } };
  const rA = rungs(false), rB = rungs(true);
  T.ok('ladder: the top rung is not the Galactic Seat before the Table is set', rA.names[4] === 'The Last Rung' && !rA.names.some(n => GIVE.test(n)), rA.names.join(', '));
  T.ok('ladder: the Galactic Seat once it is set', rB.names[4] === 'Galactic Seat', rB.names[4]);
  T.ok('ladder: the System\'s rung beats name no Table or seat before it is set', rA.beats.length === 3 && rA.beats.every(b => !GIVE.test(b)), rA.beats.filter(b => GIVE.test(b)).join(' | '));
  T.ok('ladder: the authored rung beats once it is set (the lesser seat is priced; the Galactic Seat)', /The lesser seat is priced on what you did, not on one dinner\./.test(rB.beats[0]) && /between the village and the Galactic Seat: tribute/.test(rB.beats[2]), rB.beats.join(' | ').slice(0, 400));

  // Code kind, 2: the System's national-scale beat (scaleDiscovery.js
  // _sdTable) speaks of something big until the Table is set.
  const sd = G._sd(); const sdWas = { table: sd.table, live: G.state.nationalLive };
  const sdSay = (known) => { sd.table = false; G.state.nationalLive = true; const fire0 = G._sdFire; G._sdFire = () => true;
    try { return heard(known, () => G._sdTable()); } finally { G._sdFire = fire0; sd.table = sdWas.table; G.state.nationalLive = sdWas.live; } };
  const sdA = sdSay(false), sdB = sdSay(true);
  T.ok('the System\'s national beat: something big is looking, no table named, before it is set', /LOOKING at you/.test(sdA) && !GIVE.test(sdA) && !/a table/i.test(sdA), sdA.slice(0, 300));
  T.ok('the System\'s national beat: "There\'s a table" once it is set', /There's a table, little fires\. A big one\./.test(sdB) && /a season worth judging/.test(sdB), sdB.slice(0, 300));

  // Data kind: every ability text and every stage beat but the Table's own
  // (tableSet) reads its twin before the Table is set.
  const scan = (known) => { G.tableKnown = () => known; const hits = []; const walk = (o, at) => { if (typeof o === 'string') { if (GIVE.test(o)) hits.push(at + ': ' + o.slice(0, 120)); } else if (o && typeof o === 'object') for (const k of Object.keys(o)) if (k !== '_comment' && k !== 'tableSet') walk(o[k], at + '.' + k); };
    try { walk(G.data.abilities, 'abilities'); walk(G.data.stageBeats, 'stageBeats'); } finally { G.tableKnown = real; } return hits; };
  const hA = scan(false), hB = scan(true);
  T.ok('data: no ability or pre-Table stage beat names the Table, its ring or a seat before it is set', G.data.stageBeats && hA.length === 0, hA.join(' | '));
  T.ok('data: the authored flavor and prompt once it is set (THE TABLE IS SET; the Galactic Seat)', hB.some(h => /THE TABLE IS SET\. THE VILLAGE IS ONE ANIMAL/.test(h)) && hB.some(h => /ladderNational\.choice\.prompt: One last deed stands between Haven and the Galactic Seat/.test(h)), hB.join(' | '));

  // The other delayed code lines keep both texts behind tableKnown.
  const src = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'src', 'js', f), 'utf8');
  T.ok('war party and bundle sheet: "on the table" waits for the Table, never cut', ['havenLife.js', 'hierarchy.js', 'app.js'].every(f => /tableKnown\(\)\) \? 'table' : 'line'/.test(src(f)) && !/blood on the table/i.test(src(f))) && /tableKnown\(\)\) \? 'on the table' : 'gathered'/.test(src('game.js')));
  const wp = (src('win-plan.js').match(/\(tableSet\(self\) \? [^\n]*/g) || []);
  // Nine since 2026-12-27 (w10): the first-Producer seek's two lines (win-plan.js w5seekVoice, want 1).
  T.ok('villagers: the nine "seat" lines wait for the Table, never cut', wp.length === 9 && wp.every(l => /seat/.test(l.split(' : ')[0]) && /ledger/i.test(l)) && !/full seat/.test(src('win-plan.js').replace(/^\s*\/\/.*$/gm, '').replace(/\(tableSet\(self\) \?[^\n]*/g, '')), wp.length + '');

  // Village talk (convoTopics.js t2LatelyEvent): the table event feeds the
  // news a villager is bursting to share (convoWantNews: the answer to "Have
  // you heard?" and "Tell me more") and the lately lines. A run saved while
  // the Table waited unannounced (the old day-90 floor: tableWaiting without
  // tableAnnounced) must not hear "the table's coming". Every news variant
  // is drained on both sides. This is the real game, not a stub of tableKnown.
  const talker = (G.state.village.roster || []).filter(id => id !== G.villagerId)[1] || vet;
  const pgKeep = { w: pg.tableWaiting, a: pg.tableAnnounced, d: pg.tableDone };
  const drain = () => {
    const c = G.convoGet(talker), was = c.want, out = [];
    c.want = { id: 'share_news', def: {}, stage: 1, hook: 'morning', newsGiven: ['memory'] };
    try { for (let i = 0; i < 8 && !c.want.newsExhausted; i++) out.push(String(G.convoWantNews(talker))); } finally { c.want = was; }
    return out;
  };
  let evA, evB, nA, nB;
  try {
    pg.tableWaiting = true; pg.tableDone = false;
    pg.tableAnnounced = false; evA = G.t2LatelyEvent(talker); nA = drain();
    pg.tableAnnounced = true; evB = G.t2LatelyEvent(talker); nB = drain();
  } finally { pg.tableWaiting = pgKeep.w; pg.tableAnnounced = pgKeep.a; pg.tableDone = pgKeep.d; }
  T.ok('village talk: no table event while the Table waits unannounced', !evA || evA.kind !== 'table', JSON.stringify(evA));
  T.ok('village talk: no news variant names the Table before it is set', nA.length >= 2 && nA.every(l => !/table|seven doors/i.test(l)), nA.join(' | '));
  T.ok('village talk: the table event once it is set', !!evB && evB.kind === 'table' && evB.phase === 'waiting', JSON.stringify(evB));
  T.ok('village talk: "the table\'s coming" is news once it is set', nB.some(l => /Word is the table's coming/.test(l)), nB.join(' | '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
