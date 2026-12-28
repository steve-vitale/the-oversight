#!/usr/bin/env node
// test-table-said.js: what an answer at the Table did is read on the play
// loop's Table screen before the next choice (ledger C13, table and its
// paths). The classic Table sheet sat over the log, which said each
// answer's consequence (the choice's own words, the sitter's and the
// witnesses' lines, why a door faltered, what the smaller door gave).
// The play loop's Table screen (playloop-haven.js tableScreen) drew only
// the next prompt, so all of that was never shown. It now leads the
// prompt's box with every line said since the press (Game.playLines,
// counted shown through playShow).
// Proves on the real engine and the real screen markup
// (scripts/lib/playloop-html.js): the seat taken from the fire, then every
// answer pressed through the screen's own wired button (chooseTableOption),
// played by capable's scoring to the end:
// - every line an answer said is on the next Table screen;
// - the line of an earlier answer is gone once a later one is pressed;
// - a faltered door's reason is read before the smaller door is chosen.
//   node scripts/test-table-said.js [seed] [--control]
// --control draws the screen without the said lines (the old screen):
// the checks must fail.
'use strict';
const path = require('path');
const K = require(path.join(__dirname, 'godpath', 'lib'));
const PH = require(path.join(__dirname, 'lib', 'playloop-html.js'));
const { scoreTableOption } = require(path.join(__dirname, 'policies', 'capable.js'));

const CONTROL = process.argv.includes('--control');
const SEED = parseInt(process.argv.slice(2).find(a => /^\d+$/.test(a)) || '7', 10);

(async () => {
  const T = K.reporter('table-said');
  const G = await K.load({ seed: SEED, narration: true });
  K.newRun(G);
  const PL = PH.install(G);
  const s = G.state.scholar, pg = G.progState();
  // The Table set, a full seat from the real fields (test-table-evening.js's fixture).
  s.day = 100; s.kcal = 1800; s.health = 100; s.integration = 80; s.insideHaven = true; s.monster = null;
  try { G.playerTile().type = 'haven'; } catch (e) { console.warn('tile', e.message); }
  G.state.systemArrived = true; G.state.networkLive = true; G.state.nationalLive = true;
  pg.arc = 4; pg.tableWaiting = true; pg.tableDone = false; pg.table = {};
  pg.sentimentTaught = true; pg.feastSurgeUsed = true;
  pg.crises = { raid: true, illness: true, famine: true };
  const faced = {};
  for (const [w, n] of [[1, 5], [2, 5], [3, 4], [4, 3], [5, 2]]) for (const m of G.data.monsters.filter(x => x.wave === w).slice(0, n)) faced[m.id] = w;
  pg.deeds = { wavesFaced: faced, contestsSurvived: 3 };
  pg.ledger = { might: 2, brokerage: 2, showmanship: 1, embrace: 0, defiance: 1, exposed: 4, unified: 2, fractured: 0, foodShared: 2, foodHoarded: 0, protected: 5, killed: 1, betrayed: 0 };
  G.tableSeat = () => ({ seat: 'full', detail: {} });
  G.dayPart = 2;

  const strip = h => CONTROL ? String(h).replace(/<div class="pl-table-said"[\s\S]*?<\/div>/, '') : h;
  const draw = () => strip(PH.render(G));
  const saidBox = h => { const m = /<div class="pl-table-said"[^>]*>([\s\S]*?)<\/div>/.exec(h); return m ? PH.text(m[1]) : ''; };
  const linesSince = n => (G.log || []).slice(n).map(e => G.playLine(e)).filter(Boolean).map(t => G.screenWords(t));
  const shown = (h, t) => PH.text(h).includes(PH.text(t.replace(/</g, '&lt;')).slice(0, 60)) || PH.text(h).includes(t.slice(0, 60));

  // The seat, from the fire's standing row, as the screen presses it.
  PH.render(G);
  let html = PH.press(G, '[data-pl-line="table"]');
  T.ok('the fire\'s Table line opens on the seat row', /data-plh-gather="table:seat"/.test(html), PH.text(html).slice(0, 200));
  let n0 = G.log.length;
  // The fire's row handler (playloop-haven.js wire, a :not() selector the
  // markup kit cannot match) marks the log, then runs havenGatherDo: the same here.
  { const log = G.log || []; PL.ui.mark = { at: log.length ? log[log.length - 1] : null }; }
  T.ok('the seat row runs', G.havenGatherDo('table:seat').ok);
  html = draw();
  T.ok('the seat taken, the Table screen is drawn', /pl-table/.test(html) && /data-plh-table=/.test(html), PH.text(html).slice(0, 200));

  let doors0 = null, presses = 0, everyShown = true, missing = [], gone = true, falterSeen = null, prevLine = null, stall = 0, last = null;
  while (presses < 40) {
    if (G.tbfight && !G.tbfight.over) break;
    const tc = s.tableChoices;
    if (!tc || !tc.options || !tc.options.length) break;
    const sig = tc.prompt + '|' + tc.options.map(o => o.id).join(',');
    if (sig === last && ++stall >= 2) break;
    last = sig;
    let best = null;
    for (const o of tc.options) { const sc = scoreTableOption(G, o, G.tableState(), tc.prompt, {}); if (!best || sc > best.sc) best = { o, sc }; }
    n0 = G.log.length;
    html = strip(PH.press(G, `[data-plh-table="${best.o.id}"]`));
    presses++;
    if (doors0 == null && /data-plh-table="path:/.test(html)) doors0 = (html.match(/data-plh-table="path:[^"]*"/g) || []).join(' ');
    if (!s.tableChoices || !(s.tableChoices.options || []).length) break; // the run ended: the ending screen says the rest
    const said = linesSince(n0);
    const box = saidBox(html);
    for (const t of said) if (!box.includes(PH.text(t).slice(0, 60))) { everyShown = false; missing.push(best.o.id + ': ' + t.slice(0, 90)); }
    if (prevLine && !said.some(t => t === prevLine) && box.includes(PH.text(prevLine).slice(0, 60))) gone = false;
    prevLine = said[0] || null;
    const fl = said.find(t => /THE TABLE FALTERS|falters/i.test(t));
    if (fl && falterSeen == null) falterSeen = { line: fl, onScreen: box.includes(PH.text(fl).slice(0, 60)), smaller: /downgrade:/.test(html) };
  }
  T.ok('the sitting is played through the screen\'s own buttons', presses >= 4, 'presses ' + presses);
  T.ok('every line an answer said is on the next Table screen', everyShown && presses >= 4, JSON.stringify(missing.slice(0, 4)));
  T.ok('an earlier answer\'s lines are gone once a later one is pressed', gone);
  T.ok('a faltered door says why before the smaller door is chosen', falterSeen && falterSeen.onScreen && falterSeen.smaller, JSON.stringify(falterSeen));
  // The falter line says one reason: its beat neither repeats it nor says
  // another (the Beloved's beat said the love curdled after a polite miss).
  const why = falterSeen ? String(falterSeen.line).replace(/^.*?FALTERS — /, '') : '';
  const sentences = why.split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x.length > 20);
  const reason = why.split(/\. /)[0];
  T.ok('the falter line says its reason once, and no other', !!why && new Set(sentences).size === sentences.length && !why.slice(reason.length).includes(reason.slice(0, 30)) && !(/polite/.test(reason) && /curdled/.test(why)), why);

  // The Storm's door (the chaos road; doorseek never saw it offered): with
  // three chaos deeds on the record (roads.js's own recorder), the play
  // loop's Table screen draws it among the doors.
  G.tableSeat = () => ({ seat: 'full', detail: {} });
  pg.tableDone = false; pg.table = {}; pg.tableWaiting = true; s.tableChoices = null; G.over = false;
  for (const [k, t] of [['feud', 'a|b'], ['plunder', 'c'], ['feud', 'd|e']]) G._roadsChaosDeed(k, t);
  T.ok('the seat row runs again', G.havenGatherDo('table:seat').ok);
  html = draw();
  const sitSelf = (s.tableChoices.options || []).find(o => /Sit yourself/.test(o.label)) || s.tableChoices.options[0];
  html = strip(PH.press(G, `[data-plh-table="${sitSelf.id}"]`));
  T.ok('with no chaos on the record the Storm\'s door was not drawn', doors0 != null && !/path:storm/.test(doors0), doors0);
  T.ok('three chaos deeds on the record: the Storm\'s door is on the Table screen', /data-plh-table="path:storm"/.test(html), (html.match(/data-plh-table="[^"]*"/g) || []).join(' '));
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
