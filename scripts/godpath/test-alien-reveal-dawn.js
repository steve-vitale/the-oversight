'use strict';
// THE ALIEN PLAYERS' OFF-SCREEN LIFE AT FIRST LIGHT (ledger alienPlayers, C2,
// lane long 2026-12-27). The play loop has no classic log panel: what the
// night said reaches it through systemFeed (dawn's "On the broadcast
// overnight" and "Said overnight" lists).
// - The playground (strangers who kill, raid, burn and duel off-screen) speaks
//   through sysSay, the 📺 mark: every line is noted and reaches first light,
//   shown or listed, none unseen.
// - A reveal ("You understand now: that wasn't human ...") is narration. It
//   weighed 0 in missWeight and was dropped from "Said overnight", so a
//   play-loop player never learned who the stranger was. apRevealAlien now
//   flags its entry (missFloor), as seenWord.js flags a dangerous sign.
// - Control: the same words said without the flag are still dropped, so it is
//   the flag, not the words, that brings the reveal to first light.
const K = require('./lib'), T = K.reporter('alien-reveal-dawn');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7), narration: true });
  K.newRun(G);
  G.state.systemArrived = true;
  const s = G.state.scholar;
  s.day = Math.max(s.day || 1, 12);
  T.ok('setup: the strangers are about', G.apEligible() === true);

  // Playground: every active stranger acts a few times off-screen.
  const pers = (G.data.alienPlayers && (G.data.alienPlayers.personas || G.data.alienPlayers)) || {};
  const ids = Array.isArray(pers) ? pers.map(p => p.id) : Object.keys(pers);
  const act = G.apActive();
  const n0 = G.log.length;
  for (const pid of ids) { act[pid] = { since: s.day }; for (let k = 0; k < 8; k++) G.apPlaygroundAction(pid); }
  const said = G.log.slice(n0).map(e => String((e && e.text) || e)).filter(t => t.indexOf('\u{1F4FA}') >= 0);
  T.ok('the playground spoke on the broadcast', said.length >= 1, said.length);
  const f = G.feedDawn(s.day);
  const dawn = f.top.concat(f.rest);
  const c = G.feedCount(s.day);
  T.ok('every playground line reaches first light, shown or in its list', said.every(t => dawn.indexOf(t) >= 0), { said: said.length, dawn: dawn.length });
  T.ok('none left unseen', c.unseen === 0 && c.produced === (c.shown.dawn || 0) + c.listed, c);
  // One pair of quotes: the feed's mark leads, its own opening quote goes
  // (it rendered as SYSTEM: "◈ "Someone just raided a pantry."").
  T.ok('the playground\'s lines carry one pair of quotes, the mark inside', said.every(t => /^📺 SYSTEM: "◈ [^"]/.test(t) && !/"◈ "/.test(t)), said.slice(0, 3));
  const n1 = G.log.length;
  G.sysSay('"A plain line."'); G.sysSay('◈ "Marked." The crowd roars.'); G.sysSay('"THE PARTY WINS!!" The crowd goes wild.');
  const said2 = G.log.slice(n1).map(e => String((e && e.text) || e));
  T.ok('control: a plain quoted line and an opening-only quote keep their form', said2[0] === '📺 SYSTEM: "A plain line."' && said2[1] === '📺 SYSTEM: "◈ Marked." The crowd roars."' && said2[2] === '📺 SYSTEM: "THE PARTY WINS!!" The crowd goes wild."', said2);

  // Reveal: learned overnight, read at first light.
  const reveal = /^◈ You understand now: that wasn't human\. That was Wren/;
  G.apRevealAlien('wren', 'you spotted her leaving a cache');
  T.ok('setup: the reveal was said', G.log.some(e => reveal.test(String((e && e.text) || e))));
  const m = G.missedDawn(s.day);
  const offered = m.top.concat(m.rest);
  T.ok('the reveal is in "Said overnight" at first light', offered.some(t => reveal.test(t)), m);
  T.ok('the codex caught up to it (the menu\'s Codex shows it)', G.apKnowsAlien('wren') === true);

  // Control: the same words, unflagged, are dropped as routine.
  s.day += 1;
  G.say("◈ You understand now: that wasn't human. That was Wren — a control line.");
  const m2 = G.missedDawn(s.day);
  T.ok('control: unflagged, the same words are dropped', !m2.top.concat(m2.rest).some(t => reveal.test(t)) && m2.dropped >= 1, m2);

  // First light's strip (playloop.js nightStrip): a lone reveal is longer than
  // the strip holds, so it is cut; the strip must open it to be read whole.
  const fs = require('fs'), path = require('path'), vm = require('vm');
  const el = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, style: {}, dataset: {}, appendChild() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {}, addEventListener() {} });
  globalThis.document = { body: el(), head: el(), createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} };
  globalThis.window = globalThis.window || globalThis;
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const root = K.ROOT || path.resolve(__dirname, '..', '..');
  vm.runInThisContext(fs.readFileSync(path.join(root, 'src', 'js', 'playloop.js'), 'utf8'), { filename: 'playloop.js' });
  const PL = globalThis.Scattering.PlayLoop;
  const strip = (say) => {
    s.day += 1; s.insideHaven = true; G.feedDawn(s.day); G.missedDawn(s.day); // the days before are taken
    say();
    PL.ui.dawnCast = null; PL.ui.dawnCastOpen = false; PL.ui.up = null;
    const r = el(); r.innerHTML = ''; const m = PL.render(r, G.status());
    const html = r.innerHTML.replace(/&amp;/g, '&').replace(/&#39;/g, "'");
    return { m, btn: (/<button[^>]*data-pl="dawn-cast"[^>]*>[\s\S]*?<\/button>/.exec(html) || [''])[0], html };
  };
  const d1 = strip(() => G.apRevealAlien('sarge', 'you recognized the fighting style'));
  T.ok('first light\'s strip leads with the reveal and opens it to be read (Read)', d1.m === 'dawn' && /You understand now/.test(d1.btn) && !/disabled/.test(d1.btn) && /Read/.test(d1.btn), d1.btn || d1.html.slice(0, 400));
  const d2 = strip(() => G.say('Raid at dusk.'));
  T.ok('control: a lone line the strip holds whole stays a plain line, not a button to press', /Raid at dusk/.test(d2.btn) && /disabled/.test(d2.btn), d2.btn || d2.html.slice(0, 400));

  T.done();
})().catch(e => { console.error(e); process.exit(1); });
