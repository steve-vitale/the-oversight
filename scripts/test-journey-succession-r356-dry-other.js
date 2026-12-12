// Proof: journey-succession r356 — DRY other-class want/closer blocks
// (r349 metric-review blank #1; reproduced r356 pilot seed 231102,
// Pedro d83). The dlg:help "nowant" pool (2 lines) and the dlg:comfort
// pool (7 lines) pick via convoPickCycle, whose run-ledger awareness
// is a preference only: when every fresh pool line is already in the
// 48-entry run ledger (another villager said it recently), the pick
// returns a blocked line and sayLine dries it to "...Sorry, lost my
// train of thought." — as the answer to "How can I help?" or as the
// comfort response. Fix: convoPickCycle skips ledger-blocked lines
// while an unblocked pool line exists; when the whole pool is
// blocked, the comfort/help sites emit the pooled stock response as
// structural grammar (per-villager cycle still spaces repeats),
// never the dry line. Nowant pool widened 2 -> 5.
// Cases: nowant (whole pool ledgered), comfort (whole pool
// ledgered), partial (one line ledgered + pick forced to it),
// control (clean ledger, both beats serve pool lines).
// Usage: node scripts/test-journey-succession-r356-dry-other.js [case]
'use strict';
const { execFileSync } = require('child_process');
const CASE = process.argv[2] || 'all';
const CASES = ['nowant', 'comfort', 'partial', 'control'];
const SEED = { nowant: 35601, comfort: 35602, partial: 35603, control: 35604 };

const NOWANT = [
  '"Honestly? I\'m alright right now. Just good to talk."',
  '"Nothing I can name. Company\'s enough."',
];
const COMFORT = [
  '"Thanks. ...Thanks for saying that."',
  '"I — yeah. It helps, hearing that."',
  '"You\'re kind. Don\'t let this place change that."',
  '"Most days I don\'t think about it. Today I am. Appreciate you noticing."',
  'A long exhale. "I\'ll get there. Just needed a minute where I didn\'t have to be fine."',
  '"Heh. Nobody\'s asked me that in a while. ...I\'m alright. Getting there."',
  'They shake their head, then nod — both true at once. "Talk to me a bit. That helps more than anything."',
];
const DRY = [
  'lost my train of thought',
  'Never mind — go on',
  'Actually, forget it',
  'Where was I? Gone',
  'That went clean out of my head',
  'No, it\'s not coming back',
  'Lost it. The thought, I mean',
  'Sorry — that one slipped away',
];
const isDry = (t) => DRY.some(d => String(t || '').includes(d));
function lastNpcLine(Game, vid) {
  const c = Game.convoGet(vid);
  const tr = (c && c.transcript) || [];
  for (let i = tr.length - 1; i >= 0; i--) {
    if (tr[i].who === 'them') return String(tr[i].text || '');
  }
  return '';
}
function ledgerLines(Game, lines) {
  const ledger = Game.convoRunLedger();
  for (const l of lines) ledger.push(Game.convoSplitBeats(l)[0].trim());
  while (ledger.length > 48) ledger.shift();
}

async function runCase(mode) {
  const { loadGame, setupGame } = require('./sim-harness.js');
  const { Game } = await loadGame({ seed: SEED[mode], mode: 'succession-r356-dry-other-proof', fullTelemetry: true });
  await setupGame(Game);
  const v = Game.state.village || {};
  const roster = (v.roster || []).filter(id => id !== Game.villagerId);
  v.trust = v.trust || {};
  for (const id of roster) v.trust[id] = 90;
  Game.state.scholar.day = 40;
  const results = [];
  function ok(label, cond, detail) { results.push([label, !!cond, String(detail == null ? '' : detail)]); }
  ok(mode + ': roster has >= 2 villagers', roster.length >= 2, 'roster=' + roster.length);
  if (roster.length < 2) { console.log('FAIL roster too small'); process.exit(1); }
  const vid = roster[0];

  if (mode === 'nowant' || mode === 'partial') {
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    c.want = null; // force the nowant path (no favor to state)
    if (mode === 'nowant') {
      ledgerLines(Game, NOWANT);
      ok('nowant: both pool lines would block', NOWANT.every(l => Game.convoWouldBlock(vid, l)), '');
    } else {
      ledgerLines(Game, [NOWANT[0]]);
      // Force the pick onto the blocked line: the other line is
      // already in this villager's said-list for the pool key.
      c.said = c.said || {};
      c.said['dlg:help:nowant'] = [NOWANT[1]];
      ok('partial: forced line would block', Game.convoWouldBlock(vid, NOWANT[0]), '');
    }
    Game.convoTurn(vid, 'dlg:help');
    const line = lastNpcLine(Game, vid);
    ok(mode + ': help answer is not the dry line', !!line && !isDry(line), JSON.stringify(line));
    ok(mode + ': help answer is an honest no-need response',
      /alright|Nothing I can name|Company|good to talk|no need|don.t need/i.test(line), JSON.stringify(line));
    if (mode === 'partial') {
      ok('partial: blocked line not served verbatim', line.indexOf('Honestly? I\'m alright') === -1, JSON.stringify(line));
    }
  } else if (mode === 'comfort') {
    Game.startConvo(vid);
    ledgerLines(Game, COMFORT);
    ok('comfort: whole pool would block', COMFORT.every(l => Game.convoWouldBlock(vid, l)), '');
    Game.convoTurn(vid, 'dlg:comfort');
    const line = lastNpcLine(Game, vid);
    ok('comfort: response is not the dry line', !!line && !isDry(line), JSON.stringify(line));
    ok('comfort: response accepts the comfort',
      /Thanks|helps|kind|alright|Getting there|Talk to me|asked me that/i.test(line), JSON.stringify(line));
  } else { // control
    Game.startConvo(vid);
    const c = Game.convoGet(vid);
    c.want = null;
    Game.convoTurn(vid, 'dlg:help');
    const help = lastNpcLine(Game, vid);
    ok('control: help answer serves a pool line, no dry', !!help && !isDry(help), JSON.stringify(help));
    Game.convoTurn(vid, 'dlg:comfort');
    const comfort = lastNpcLine(Game, vid);
    ok('control: comfort serves a pool line, no dry', !!comfort && !isDry(comfort), JSON.stringify(comfort));
  }

  let fails = 0;
  for (const [label, pass, detail] of results) {
    console.log((pass ? 'PASS' : 'FAIL') + ' ' + label + (detail ? ' — ' + detail : ''));
    if (!pass) fails++;
  }
  console.log(mode.toUpperCase() + ' ' + (fails === 0 ? 'PASS' : 'FAIL') + ' (' + (results.length - fails) + '/' + results.length + ')');
  process.exit(fails === 0 ? 0 : 1);
}
if (CASE === 'all') {
  let fails = 0;
  for (const name of CASES) {
    try {
      execFileSync(process.execPath, [__filename, name], { stdio: 'inherit' });
    } catch (e) { fails++; }
  }
  console.log('ALL ' + (fails === 0 ? 'PASS' : 'FAIL'));
  process.exit(fails === 0 ? 0 : 1);
}
runCase(CASE).catch(e => { console.error(e); process.exit(1); });
