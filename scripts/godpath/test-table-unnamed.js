'use strict';
// No spoilers (Steve 2026-10-14: "Not just greyed out before 90, nonexistent.
// Don't spoil the game for them."; the day floor lifted 2026-11-16, so the
// Table exists for the player once it is set). Lines that can come before it
// is set do not name it, and keep their original words once it is.
const K = require('./lib'), T = K.reporter('table unnamed');
(async () => {
  const G = await K.load({ seed: 20261224 });
  K.newRun(G);
  T.ok('a new run: the Table is not known', G.tableKnown() === false);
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
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
