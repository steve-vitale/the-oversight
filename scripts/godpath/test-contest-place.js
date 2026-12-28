#!/usr/bin/env node
// test-contest-place.js: contests are played wholly in the place screen
// (ledger C2; src/js/playloop-contest.js). The rendered proof is
// scripts/contest-place-browser.js; this one covers every contest and show:
// - each of the 44 contests and 30 shows, player's and watched, draws every
//   phase in the place form with each of its choices, from Haven or a tent;
// - a phase's text is on the screen once (the old card repeated it as its
//   own commentary);
// - the ending is drawn with the verdict before the day resumes, and a new
//   run never shows the last run's ending;
// - every System line said in it counts as shown (systemFeed.js);
// - a contest's arena is played in the place scene although it opens at
//   Haven; a raid at Haven still is not (control);
// - an arena fight pressed as choices ends the same as the engine's own
//   verbs, blow for blow, from the same seed (two processes).
'use strict';
const { execFileSync } = require('child_process');
const K = require('./lib');

const strip = (t) => String(t).replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
function rootStub() {
  return { innerHTML: '', querySelector: () => ({ scrollHeight: 0, clientHeight: 0, scrollTop: 0, classList: { add() {}, toggle() {} } }), querySelectorAll: () => [] };
}
// The ending's one button, pressed: render again keeping its handler.
function goOn() {
  const S = globalThis.Scattering, btn = {}, r = rootStub(), q = r.querySelector;
  r.querySelector = (x) => /contest-done/.test(x) ? btn : q(x);
  S.PlayLoopContest.render(r, {}, { sceneSVG: () => '' });
  return () => btn.onclick({ preventDefault() {} });
}
function ready(G) {
  K.newRun(G);
  const s = G.state.scholar;
  G.state.systemArrived = true; // the System's lines are only said once it is here
  s.day = 20; s.knackChosen = true; s.knackChoices = null; s.abilityChoices = null; s.kcal = 2400; s.health = 100;
  G.state.activeContest = null; G.state.arenaContest = null; G.state.worldMonsters = [];
  G._feed = []; G._feedPast = {};
  return s;
}

// One arena fight at Haven, by the choices or by the verbs under them.
async function arenaRun(mode, seed) {
  const G = await K.load({ seed, narration: true });
  const s = ready(G);
  s.inventory.push({ itemId: 'hunting_spear', name: 'Hunting spear', units: 1, unit: 'piece', kg: 1 });
  s.equipped = Object.assign({}, s.equipped, { melee: { itemId: 'hunting_spear', name: 'Hunting spear' } });
  G.contestInterruption(Object.assign({}, G.contestPool().find(c => c.id === 'gauntlet'), { givesChoice: true }), ['player']);
  G.contestChoose(0); G.contestChoose(0);
  const arc = G.state.activeContest.phases[G.state.activeContest.phaseIdx].choices.findIndex(c => c.do && c.do.arena);
  G.contestChoose(arc);
  const inPlace = G.fightInPlace(), path = [];
  for (let k = 0; k < 400 && G.tbfight && !G.tbfight.over; k++) {
    if (!G.tbIsPlayerTurn()) { G.tbAdvance(); continue; }
    const list = G.fightChoices().choices;
    const c = list.find(x => /^act:strike/.test(x.id)) || list.find(x => /^move:close/.test(x.id)) || list.find(x => /^end/.test(x.id));
    if (mode === 'choices') G.fightChoose(c.id);
    else if (/^act:strike/.test(c.id)) G.tbPlayerStrike(c.id.split(':')[2]);
    else if (/^move/.test(c.id)) G.tbPlayerMove(c.dest[0], c.dest[1]);
    else if (c.id === 'end:hold') G.tbPlayerWait();
    else { const p = G.tbFighter('p'); p.moveLeft = 0; p.acted = true; G.tbAfterPlayerAction(); }
    const p = G.tbFighter('p');
    path.push([c.id, p ? p.hp : null, p ? p.mx + '.' + p.my : null, ((G.tbfight || {}).fighters || []).filter(f => f.kind === 'monster').map(f => f.hp).join('/')].join(' '));
  }
  return { inPlace, path, health: G.state.scholar.health, kcal: Math.round(G.state.scholar.kcal), over: !!G.over, contest: !!G.state.activeContest, inv: (G.state.scholar.inventory || []).map(i => i.itemId || i.id).join() };
}

(async () => {
  if (process.argv[2] === '--arena') {
    const r = await arenaRun(process.argv[3], Number(process.argv[4]));
    process.stdout.write('\nARENA ' + JSON.stringify(r) + '\n');
    process.exit(0);
  }
  const T = K.reporter('contest-place');
  const G = await K.load({ seed: 20261223, narration: true });
  const S = globalThis.Scattering, CX = S.PlayLoopContest;
  globalThis.document = { createElement: () => ({}), head: { appendChild() {} } };
  T.ok('the contest screen is loaded from index.html', !!CX);
  T.ok('it asks the play loop before the tent, talk and road checks', (() => { const src = K.readSrc('src/js/playloop.js'); const a = src.indexOf('S.PlayLoopContest.takes(g, ui)) return true'), b = src.indexOf('scholar.insideTent) return false'); return a > 0 && a < b; })());

  const PL = { sceneSVG: (kind) => `<svg data-kind="${kind}"></svg>` };
  const root = rootStub();
  const bad = { takes: [], choices: [], twice: [], words: [], end: [], unseen: [], stuck: [] };
  let phases = 0, runs = 0;
  // Play one through: draw, press a choice, to its end. k rotates the pick.
  function through(tag, k) {
    runs++;
    for (let n = 0; n < 16; n++) {
      const ac = G.state.activeContest;
      if (!ac || ac.arenaSuspended) break;
      if (!CX.takes(G, {})) { bad.takes.push(tag); return; }
      CX.render(root, {}, PL);
      phases++;
      const ph = ac.phases[ac.phaseIdx || 0], html = root.innerHTML;
      const drawn = (html.match(/data-pl-contest="/g) || []).length;
      if (drawn !== ph.choices.length || !ph.choices.every(c => strip(html).includes(strip(c.label)))) bad.choices.push(tag + '#' + ac.phaseIdx);
      const line = strip(String(ph.text).split('\n').map(l => l.replace(/^\u{1F4FA}\s*/u, '').trim()).filter(l => l.length > 30)[0] || '');
      if (line) { const c = strip(html).split(line).length - 1; if (c === 0) bad.words.push(tag + '#' + ac.phaseIdx + ' ' + line.slice(0, 40)); if (c > 1) bad.twice.push(tag + '#' + ac.phaseIdx + ' ' + line.slice(0, 40)); }
      const open = ph.choices.map((c, i) => i).filter(i => !ph.choices[i].locked && !((ph.choices[i].do || {}).reqKcal > G.state.scholar.kcal));
      G.state.scholar.health = 100; G.state.scholar.kcal = 2400;
      G.contestChoose(open[n === 0 && ac.phase === 'choice' ? 0 : (n + k) % open.length]);
    }
    if (G.state.activeContest && G.state.activeContest.arenaSuspended) { G.tbfight = null; G.state.arenaContest = null; G.state.activeContest = null; return; }
    if (G.state.activeContest) { bad.stuck.push(tag); return; }
    if (G.over || G.state.lastFall) return; // the fallen card tells a death
    if (!CX.takes(G, {})) { bad.end.push(tag + ' (no ending)'); return; }
    CX.render(root, {}, PL);
    if (!/data-pl="contest-done"/.test(root.innerHTML) || strip(root.innerHTML).length < 60) bad.end.push(tag);
    const left = (G._feed || []).filter(x => !x.shown && !x.filtered && /WON|WINS|LOST|Broadcast over|tallies/i.test(x.text));
    if (left.length) bad.unseen.push(tag + ' ' + left[0].text.slice(0, 50));
  }
  const pool = G.contestPool(), shows = G.showPool();
  T.ok('44 contests in the pool', pool.length === 44, pool.length);
  for (const c of pool) for (let k = 0; k < 2; k++) {
    ready(G);
    if (k) G.state.scholar.insideTent = { tx: G.map.px, ty: G.map.py, cx: 1, cy: 1 };
    G.contestInterruption(Object.assign({}, c, { givesChoice: true }), ['player']);
    through(c.id + '/' + k, k);
  }
  for (const c of pool) {
    ready(G);
    const other = G.state.village.roster.map(r => r.id || r).find(v => v !== G.villagerId && v !== 'player');
    G.contestInterruption(Object.assign({}, c), [other]);
    through('watch ' + c.id, 0);
  }
  const pull = G.showCastPull;
  for (const s of shows) for (const who of ['player', 'together']) {
    ready(G);
    G.showCastPull = () => ({ who, why: 'debut' }); G.fireShow(s); G.showCastPull = pull;
    through('show ' + s.id + ' ' + who, 0);
  }
  ready(G); G.fireRatingsSummons(); through('summons', 0);
  const say = (a) => a.length + ': ' + a.slice(0, 4).join(' | ');
  console.log(`# ${runs} runs, ${phases} phases drawn`);
  T.ok('every phase is drawn in the place screen, from Haven and from a tent', !bad.takes.length && phases > 300, say(bad.takes));
  T.ok('every choice of every phase is on it', !bad.choices.length, say(bad.choices));
  T.ok('every phase shows its authored words', !bad.words.length, say(bad.words));
  T.ok('no phase shows its words twice', !bad.twice.length, say(bad.twice));
  T.ok('every one reaches an ending', !bad.stuck.length, say(bad.stuck));
  T.ok('every ending is drawn before the day resumes', !bad.end.length, say(bad.end));
  T.ok('no verdict line is left unseen', !bad.unseen.length, say(bad.unseen));

  // A run abandoned on its ending: the next run starts clean.
  ready(G);
  T.ok('a new run never opens on the last run\'s ending', !CX.takes(G, {}));

  // A choice beat keeps its card at Haven.
  G.state.activeContest = { kind: 'beat', phase: 'intro', phaseIdx: 0, phases: [{ text: 'x', choices: [{ label: 'y' }] }] };
  T.ok('a village choice beat is not taken over', !CX.takes(G, {}));
  G.state.activeContest = null;

  // Haven: a fight at Haven is played on the place scene too (C11
  // 2026-12-27, raids passed parity; was off it: design change on purpose).
  ready(G);
  T.ok('setup: the bearer is at Haven', G.playerAtHaven());
  G.startCombat('gallowdeer');
  T.ok('a fight at Haven that is not a contest is on the place scene too', G.fightInPlace() === true);
  G.tbfight = null;

  // The beast that leaves has not beaten you (same rule as the villagers'
  // engine: a drive-off goes through to the next gate); running still loses.
  for (const [res, want] of [['routed', 'won'], ['calmed', 'won'], ['fled', 'lost']]) {
    ready(G);
    const ac = { contestId: 'pit', participant: 'player', participants: ['player'], others: [], phase: 'intro', phaseIdx: 0, phases: [{ text: 'x', choices: [] }], arenaSuspended: true, wounds: 0 };
    G.state.activeContest = ac;
    let got = null; const end = G._contestEnd; G._contestEnd = function (c, o) { got = o; return end.apply(this, arguments); };
    G._contestArenaAfter({ contestId: 'pit', waves: ['gallowdeer'], waveIdx: 0 }, res);
    G._contestEnd = end;
    T.ok(`an arena the fight left '${res}' is ${want}`, got === want, got);
  }

  // After an arena the verdict is read first; what the last blow left follows.
  {
    ready(G);
    G.state.activeContest = { contestId: 'pit', participant: 'player', participants: ['player'], others: [], phase: 'intro', phaseIdx: 0, phases: [{ text: 'x', choices: [] }], arenaSuspended: true, wounds: 0 };
    CX.fighting(G);
    G.say('The carcass is there on the ground.');
    G._contestArenaAfter({ contestId: 'pit', waves: ['gallowdeer'], waveIdx: 0 }, 'won');
    CX.takes(G, {}); CX.render(root, {}, PL);
    const html = strip(root.innerHTML), v = html.search(/WON|WINS|crowd|survive/i);
    // Changed on purpose (the lead, 2026-12-23: only the contest's own lines
    // while it is on): the carcass used to follow the verdict; it now waits.
    T.ok('an arena\'s ending reads the contest\'s verdict, not the carcass', v > 0 && !html.includes('The carcass is there'), html.slice(0, 600));
    const done = goOn();
    done();
    const mark = { at: null }, after = G.playLines(mark, true).map(l => l.text).join(' | ');
    T.ok('after "Go on" the carcass is told in the usual place', after.includes('The carcass is there') && !/YOU WIN/.test(after), after.slice(0, 300));
    T.ok('control: the next press moves on from it', !G.playLines({ at: G.log[G.log.length - 1] }, true).length);
  }

  // Only the contest's own lines are read while it is on; the rest waits.
  {
    ready(G);
    G.contestInterruption(Object.assign({}, G.contestPool().find(c => c.id === 'lies'), { givesChoice: true }), ['player']);
    const before = G.log[G.log.length - 1];
    CX.takes(G, {}); CX.render(root, {}, PL);
    G.say('Village meal: +1088 kcal from the communal pantry.');
    G.sysSay('"The lights are warm. The answers are not."');
    CX.render(root, {}, PL);
    let html = strip(root.innerHTML);
    T.ok('a meal is not read in a contest', !html.includes('Village meal'), html.slice(0, 300));
    T.ok('control: a System line is', html.includes('The answers are not'), html.slice(0, 300));
    const plant = G.data.plants.find(x => !G.plantKnown(x.id));
    T.ok('setup: there is a plant left to learn', !!plant);
    const drawn = [];
    const placed = [], find = document.querySelector;
    S.Drama = { spawn(h, css) { drawn.push(h); const el = { style: { left: /left:50%/.test(css) ? '50%' : '' }, offsetHeight: 160 }; placed.push(el); return el; } };
    CX.render(root, {}, PL);
    S.Drama.spawn('<b>a card mid-contest</b>', '', '', 1);
    T.ok('control: a card while it is played is drawn at once', drawn.length === 1);
    T.ok('while it is on, the app\'s offers wait', CX.showing() === true);
    const other = G.data.plants.find(x => !G.plantKnown(x.id));
    G.identifyPlant(other.id);
    G._cxPrizeKnowledgeDump();
    G._ledgerAnnounce(9, 3, { barsPerWave: { 9: 5 } });
    G._contestEnd(G.state.activeContest, 'won', false);
    S.Drama.spawn('<b>Dog Tags</b> a memory opens', 'left:50%;top:40%;', '', 1);
    S.Drama.spawn('<b>Broadcast over</b> Back to your life.', 'left:50%;top:40%;', 'drama-broadcast-exit', 1);
    document.querySelector = q => (q === '.pl' ? {} : null); // a place screen is up
    S.Drama.spawn('<div data-contest-card>You WIN</div>', 'left:50%;top:40%;', 'drama-hero', 1);
    const winner = placed[placed.length - 1], winnerDrawn = /You WIN/.test(drawn[drawn.length - 1]);
    document.querySelector = find;
    S.Drama.spawn('<i></i>', '', '', 1);
    CX.takes(G, {}); CX.render(root, {}, PL);
    html = strip(root.innerHTML);
    T.ok('the plant the System reads for you as the prize is in the ending, whole', /KNOWLEDGE DUMP/.test(html) && /IDENTIFIED/.test(html), html.slice(0, 600));
    T.ok('a plant learned otherwise is not', !!other && !html.includes(other.name), html.slice(0, 600));
    T.ok('nor is the wave\'s tally of kills', !/WAVE LEDGER/.test(html), html.slice(0, 400));
    T.ok('and the offers still wait while the ending is read', CX.showing() === true);
    T.ok('a card said at the end waits, a wordless effect does not', drawn.length === 3 && !drawn.some(h => h.includes('Dog Tags')), JSON.stringify(drawn));
    goOn()();
    T.ok('control: after "Go on" they may open', CX.showing() === false);
    document.querySelector = q => (q === '.pl' ? {} : null); // the next place screen
    await new Promise(r => setTimeout(r, 400));
    document.querySelector = find;
    T.ok('it is drawn after "Go on"', drawn.length === 4 && drawn[3].includes('Dog Tags'), JSON.stringify(drawn));
    T.ok('at the top of the next screen, clear of its choices', !!placed[3] && placed[3].style.top === '98px' && !!placed[3].style.zoom, JSON.stringify(placed[3]));
    T.ok('the winner\'s card doesn\'t wait: it is on the ending\'s picture', winnerDrawn && winner.style.top === '98px', JSON.stringify(winner));
    T.ok('"Broadcast over" is not put up again: a live ending has said it', !drawn.some(h => /Broadcast over/.test(h)), JSON.stringify(drawn));
    const after = G.playLines({ at: before }, true).map(l => l.text).join(' | ');
    T.ok('and the meal, the other plant and the tally are told then', /Village meal/.test(after) && after.includes(other.name) && !/KNOWLEDGE DUMP/.test(after) && /WAVE LEDGER/.test(after), after.slice(0, 500));
    delete S.Drama;
  }

  // On air (broadcast.js): a watched show says LIVE and that you are
  // watching; the booth's lines carry the crowd's reaction from the ticker,
  // as the classic box's LIVE bug, ribbon and ticker did. The player's own
  // contest is not on air (control).
  {
    ready(G);
    const other = G.state.village.roster.map(r => r.id || r).find(v => v !== G.villagerId && v !== 'player');
    G.contestInterruption(Object.assign({}, G.contestPool().find(c => c.id === 'lies')), [other]);
    T.ok('setup: a watched contest is on air', !!(G.state.broadcast && G.state.broadcast.live) && G.state.broadcast.ticker.length > 0);
    CX.takes(G, {}); CX.render(root, {}, PL);
    let html = root.innerHTML;
    const pill = strip((/<span role="status"[^>]*>(.*?)<\/span>/.exec(html) || [])[1] || '');
    T.ok('a watched contest says LIVE and Watching in its pill', /data-pl="on-air"/.test(html) && /LIVE/.test(pill) && /Watching/.test(pill), pill);
    const tick = G.state.broadcast.ticker[G.state.broadcast.ticker.length - 1];
    const booth = (html.match(/<p class="pl-cx-booth">(.*?)<\/p>/g) || []).map(strip);
    T.ok('the booth\'s line carries the crowd\'s reaction', booth.some(b => b.includes(tick.text) && b.endsWith(tick.crowd)), JSON.stringify({ booth, tick }));
    G.state.activeContest = null; G.broadcastEnd();
    ready(G);
    G.contestInterruption(Object.assign({}, G.contestPool().find(c => c.id === 'lies'), { givesChoice: true }), ['player']);
    CX.takes(G, {}); CX.render(root, {}, PL);
    html = root.innerHTML;
    T.ok('control: the player\'s own contest is not on air, and says You', !(G.state.broadcast && G.state.broadcast.live) && !/on-air|LIVE/.test(html) && /· You</.test(html), strip(html).slice(0, 200));
    G.state.activeContest = null;
  }

  // A beast that leaves is got past, and gives nothing only a kill gives.
  for (const how of ['routed', 'calmed', 'won']) {
    const s2 = ready(G);
    s2.equipped = {};
    G.contestInterruption(Object.assign({}, G.contestPool().find(c => c.id === 'pit'), { givesChoice: true }), ['player']);
    G.contestChoose(0); G.contestChoose(0);
    G.contestChoose(G.state.activeContest.phases[G.state.activeContest.phaseIdx].choices.findIndex(c => c.do && c.do.arena));
    const tally = () => ({ kills: (G.state.waveKillLog || []).length, byWave: JSON.stringify(G.state.waveKills || {}), wins: G.state.combatWins || 0, bodies: JSON.stringify([G.state.carcasses, G.state.corpses, (G.state.field || {}).carcasses]).length });
    let paid = 0, outcome = null; const pay = G.tbKillRewards, end = G._contestEnd;
    G.tbKillRewards = function (k) { paid += (k || []).length; return pay.apply(this, arguments); };
    G._contestEnd = function (c, o) { outcome = o; return end.apply(this, arguments); };
    const was = tally(), beasts = G.tbfight.fighters.filter(f => f.kind === 'monster');
    for (const f of beasts) { if (how === 'won') { f.hp = 0; f.alive = false; } else if (how === 'routed') f.fled = true; }
    if (how === 'calmed') G.tbEnd('calmed'); else G.tbEndCheck();
    const now = tally();
    G.tbKillRewards = pay; G._contestEnd = end;
    if (how === 'won') T.ok('control: the beast killed pays as a kill', paid > 0 && now.kills > was.kills, JSON.stringify({ paid, was, now }));
    else T.ok(`the beast ${how}: the pit is won, with no carcass, trophy or kill counted`, outcome === 'won' && paid === 0 && JSON.stringify(now) === JSON.stringify(was), JSON.stringify({ outcome, paid, was, now }));
  }

  const run = (mode, seed) => { const out = execFileSync(process.execPath, [__filename, '--arena', mode, String(seed)], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); return JSON.parse(/ARENA (\{.*\})/.exec(out)[1]); };
  for (const seed of [7, 42]) {
    const a = run('choices', seed), b = run('verbs', seed);
    T.ok(`seed ${seed}: the arena opened at Haven is played in the place scene`, a.inPlace === true, a.inPlace);
    T.ok(`seed ${seed}: pressed as choices it ends as the engine's verbs do, blow for blow (${a.path.length} presses)`, a.path.length > 3 && JSON.stringify(a) === JSON.stringify(b), JSON.stringify({ a: a.path.slice(-2), b: b.path.slice(-2) }));
    T.ok(`seed ${seed}: the contest is closed after it`, !a.contest);
  }
  delete globalThis.document;
  T.done();
  process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
