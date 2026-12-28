'use strict';
// A LOCATED TITAN'S VERBS AT THE PLAY LOOP'S FIRE (ledger titans, C13, lane
// long 2026-12-27). The classic camp bar carried titans.js titanSelfActions
// (war council, commit Haven's blades, sound the call, arm the allies, the
// chaos road, the camp's food, stand down); the play loop leaves them out of
// its bar and carries them as Haven's standing rows ("The titan", havenLife
// havenGatherings group 'titan'), pressed through havenGatherDo -> titanSelfDo.
// - control: no omen at stage 2, no titan row;
// - located (omen stage 2): the council, the commit and the call are rows;
// - the council row sits the council (its lines are said) through the fire.
const K = require('./lib'), T = K.reporter('titan-fire-verbs');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7), narration: true });
  K.newRun(G);
  G.state.systemArrived = true;
  G.state.scholar.insideHaven = true;
  const rows = () => G.havenGatherings().filter(g => g.group === 'titan').map(g => g.id);
  T.ok('control: no titan located, no titan row at the fire', rows().length === 0, rows());
  const om = G._titanTest.titanOmen('herald');
  om.stage = 2; om.day = 1;
  const r = rows();
  T.ok('located: the war council, Haven\'s commitment and the call are rows at the fire', ['titan:council:herald', 'titan:commit:herald', 'titan:call:herald'].every(id => r.includes(id)), r);
  const lines = G.havenFireLines ? G.havenFireLines() : null;
  T.ok('they stand on Haven\'s titan line', !!lines && (lines.haven.titan || []).length >= 3, lines && lines.haven && lines.haven.titan);
  const n0 = G.log.length;
  const d = G.havenGatherDo('titan:council:herald');
  const said = G.log.slice(n0).map(e => String((e && e.text) || e));
  T.ok('pressed, the council sits through the fire (titanSelfDo -> titanWarCouncil)', d.ok && said.some(t => /WAR COUNCIL/.test(t)) && d.result && d.result.readiness && d.result.readiness.titanId === 'herald', { d: d && d.ok, said: said.slice(0, 3) });
  // A broken read is reported, not swallowed; what was already gathered stays.
  const keep = G.state.titans.musters, warned = [], cw = console.warn;
  G.state.titans.musters = undefined;
  console.warn = (...a) => { warned.push(a.join(' ')); };
  let acts;
  try { acts = G.titanSelfActions(); } finally { console.warn = cw; G.state.titans.musters = keep; }
  T.ok('a broken muster read is reported (console.warn), the council row still offered', warned.some(w => /\[titans\] self actions/.test(w)) && acts.some(a => a.id === 'titan:council:herald'), { warned, acts: acts.map(a => a.id) });
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
