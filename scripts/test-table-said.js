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

  // Every door's falter line, at the source (table.js tableFail with each
  // reason the paths and table-beats.json can give, and the bar's own close):
  // the reason is said once (the failure beat never repeats it: the
  // Beloved's curdle and the Witness's conviction were each said twice), and
  // no count is said (lead 2026-12-28: "If you don't know, it doesn't show").
  {
    const fs = require('fs');
    const SRC = path.join(__dirname, '..', 'src');
    const beats = JSON.parse(fs.readFileSync(path.join(SRC, 'data', 'table-beats.json'), 'utf8')).paths || {};
    const reasons = [];
    for (const [id, b] of Object.entries(beats)) {
      for (const k of ['barFail', 'stakeFail']) if (typeof b[k] === 'string') reasons.push({ id, r: b[k] });
      for (const rd of b.reads || []) if (typeof rd.short === 'string') reasons.push({ id, r: rd.short });
    }
    for (const f of fs.readdirSync(path.join(SRC, 'js')).filter(f => /^table-[a-z]+\.js$/.test(f))) {
      const id = f.slice(6, -3), src = fs.readFileSync(path.join(SRC, 'js', f), 'utf8');
      for (const m of src.matchAll(/fail: '((?:[^'\\]|\\.)*)'/g)) reasons.push({ id, r: m[1].replace(/\\'/g, "'") });
    }
    const low = t => String(t).toLowerCase();
    const twice = [], counted = [], dimmed = [];
    for (const { id, r } of reasons) {
      pg.table = { path: id, beat: 0, meters: {} };
      const c = K.captureSays(G);
      G.tableFail(r);
      c.restore();
      const line = c.find(t => /THE TABLE FALTERS/.test(t)) || '';
      const key = low(r).slice(0, 30), rest = low(line);
      if (rest.indexOf(key) < 0 || rest.indexOf(key) !== rest.lastIndexOf(key)) twice.push(id + ': ' + line.slice(0, 220));
      const sents = line.replace(/^.*?FALTERS — /, '').split(/(?<=[.!?])\s+/).map(low).filter(x => x.length > 20);
      if (new Set(sents).size !== sents.length) twice.push(id + ' (a sentence twice): ' + line.slice(0, 220));
      // The falter line and the smaller-door prompt after it are read
      // together: "The ring dims." is said once between them, and the
      // smaller doors' terms are in words (no standing number).
      const tc = s.tableChoices || {}, prompt = String(tc.prompt || '').replace(/<[^>]+>/g, ' ');
      const dims = (low(line + ' ' + prompt).match(/the ring dims/g) || []).length;
      if (dims !== 1) dimmed.push(id + ' (ring dims x' + dims + '): ' + prompt.slice(0, 120));
      for (const o of tc.options || []) if (/^downgrade:/.test(o.id) && /\d/.test(o.label)) dimmed.push(id + ' (a number): ' + o.label);
      if (/\d/.test(prompt)) dimmed.push(id + ' (a number in the prompt): ' + (prompt.match(/[^.]*\d[^.]*/) || [''])[0].slice(0, 120));
    }
    T.ok('the ring dims once across the falter line and the smaller-door prompt, its terms in words', !dimmed.length, JSON.stringify(dimmed.slice(0, 4)));
    T.ok('every door\'s falter line says its reason once (' + reasons.length + ' reasons, ' + Object.keys(beats).length + ' doors)', reasons.length >= 20 && !twice.length, JSON.stringify(twice.slice(0, 4)));
    // The bar's close, short by a little and by a lot: in words.
    for (const [have, bar] of [[1, 19], [18, 19]]) {
      pg.table = { path: 'beloved', beat: 3, meters: { audience: have } };
      const _bar = G.tableBar;
      G.tableBar = () => ({ main: 'audience', bar, have, fail: beats.beloved.barFail });
      const c = K.captureSays(G);
      try { G.tableClose(); } finally { G.tableBar = _bar; c.restore(); }
      const line = c.find(t => /THE TABLE FALTERS/.test(t)) || '';
      if (/\d/.test(line) || !/short of what the table wanted/.test(line)) counted.push(line.slice(0, 200));
      if (have === 1 && !/far short/.test(line)) counted.push('far: ' + line.slice(0, 160));
      if (have === 18 && !/just short/.test(line)) counted.push('just: ' + line.slice(0, 160));
    }
    T.ok('a missed bar is said in words, never a count (far short, just short)', !counted.length, JSON.stringify(counted));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
