'use strict';
// A moot over someone who has left Haven for good (Steve's pick in the
// question UI, 2026-12-28, of the lead's option: it can still be held,
// honestly; the moot says they are gone, and its ending fits that).
// betrayal.js mootGone, mootCallNote, conductTrial, finishTrial, sentenceCase,
// resolveCase. The choice says they are gone; the moot says it sits over an
// empty place; nobody tells you they "hear exactly who said it"; nobody is told
// to "take what you can carry"; a gone person never pays, feuds or holds a
// grievance; with everyone accused gone, the ending is that they don't come
// back in. Controls: the same case with the accused at home.
// Usage: node scripts/godpath/test-moot-over-gone.js [seed]
const K = require('./lib'), T = K.reporter('moot-over-gone');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village, s = G.state.scholar, me = G.villagerId, hx = v.px ?? 4, hy = v.py ?? 4;
  const all = v.roster.filter(id => id !== me && !(G.vpOf(id) || {}).dead);
  T.ok('fixture: a village of at least seven', all.length >= 7, String(all.length));
  if (all.length < 7) return T.done();
  const said = [];
  for (const k of ['say', 'sysSay']) { const real = G[k]; G[k] = function (m) { said.push(String(m)); return real.apply(this, arguments); }; }
  const griev = [];
  { const real = G.recordGrievance; G.recordGrievance = function (a) { griev.push(a); return real.apply(this, arguments); }; }
  const paid = [];
  { const real = G.weregildPaid; G.weregildPaid = function (c, payers) { paid.push(...payers); return real.apply(this, arguments); }; }
  G.scholarAtHaven && (G.map.px = hx, G.map.py = hy);
  let n = 0;
  // everyone home, idle, at midday; the accused told; belief -40 all round
  // (a theft at -40 is weregild for someone at home: sentenceCase)
  const setup = (accused, goneIds) => {
    for (const k of ['health', 'trust']) v[k] = v[k] || {};
    v.away = {}; v.assignments = {}; v.taskLeads = {}; v.engaged = {};
    for (const id of v.roster) if (id !== me) { G.npcSetNode(id, hx, hy); v.health[id] = 100; }
    v.roster = v.roster.filter(id => !goneIds.includes(id)); // PREPARED: walked away for good (off the roster, not dead)
    G.dayPart = 1; s.dayTicks = 10; s.actionClock = 0; s.kcal = 2000; G.over = null; G.tbfight = null;
    const bs = G.betrayalState(), belief = {};
    for (const id of v.roster) belief[id] = -40;
    const target = v.roster.find(id => id !== me && !accused.includes(id));
    const c = { id: 'mg' + (++n), day: s.day, status: 'open', charge: 'theft', accuser: target, target, accused: accused.slice(), belief, evidence: [], inconsistencies: [], bribes: [], exposedBribes: [], foundBribes: [], playerRole: 'juror' };
    c.told = {}; for (const a of accused) c.told[a] = { at: 0, by: target, seen: true, stays: true };
    bs.cases = [c]; return c;
  };
  const hold = (c) => {
    said.length = 0; griev.length = 0; paid.length = 0;
    const note = G.mootCallNote(c.id, false);
    const r = G.callMoot(c.id, me);
    if (c.trial && c.trial.awaitingPlayerVote) G.castPlayerVote(c.id, true);
    return { note, text: said.join('\n'), r };
  };
  const snap = JSON.stringify({ roster: v.roster, health: v.health, trust: v.trust, groups: v.groups || [], pantry: v.pantry || [] });
  const restore = () => { const o = JSON.parse(snap); v.roster = o.roster; v.health = o.health; v.trust = o.trust; v.groups = o.groups; v.pantry = o.pantry; };

  const [x, y] = all;
  const name = id => G.capFirst(G.disp(id));

  T.section('control: the accused is at home');
  { restore(); const c = setup([x], []); const h = hold(c);
    T.ok('the choice says nothing of anyone gone', !/left Haven for good/.test(h.note), h.note);
    T.ok('it binds and ends in weregild', c.resolution === 'weregild', String(c.resolution));
    T.ok('they pay it', paid.includes(x), JSON.stringify(paid));
    T.ok('they are told who said guilty', /hear exactly who said it/.test(h.text));
    T.ok('they hold your guilty against you', griev.includes(x)); }

  T.section('the one accused has left for good');
  { restore(); const c = setup([x], [x]);
    T.ok('fixture: they are off the roster, and the case still open', !v.roster.includes(x) && c.status === 'open');
    T.ok('mootGone names them', JSON.stringify(G.mootGone(c)) === JSON.stringify([x]));
    const h = hold(c);
    T.ok('the choice says they have left for good and are not counted', h.note.includes(name(x) + ' has left Haven for good') && /aren't counted/.test(h.note), h.note);
    T.ok('the moot can still be held', !!c.trial || c.status === 'resolved', String(c.status));
    T.ok('it says it sits over an empty place', h.text.includes(name(x) + ' is gone from Haven. The moot sits over an empty place'), h.text);
    T.ok('your vote: they won\'t hear it', h.text.includes(name(x) + " is gone, and won't hear it."), h.text);
    T.ok('nobody "hears exactly who said it"', !/hear exactly who said it/.test(h.text));
    T.ok('nobody is told to take what they can carry', !/take what you can carry/i.test(h.text));
    T.ok('the ending fits: already gone, not to come back in', c.resolution === 'exile' && /already gone\. If they come back, they don't come in/.test(h.text), c.resolution + ' | ' + h.text);
    T.ok('no "pays. And stays"', !/pays\. And stays/.test(h.text));
    T.ok('the gone hold no grievance and pay nothing', !griev.includes(x) && !paid.includes(x), JSON.stringify({ griev, paid }));
    T.ok('and they are not put back on the roster', !v.roster.includes(x)); }

  T.section('two accused, one gone');
  { restore(); const c = setup([x, y], [x]); const h = hold(c);
    T.ok('it ends as for the one at home (weregild)', c.resolution === 'weregild', String(c.resolution));
    T.ok('only the one at home pays', paid.includes(y) && !paid.includes(x), JSON.stringify(paid));
    T.ok('the gone one: nobody to pay it', h.text.includes(name(x) + ' is gone: there is nobody to pay it.'), h.text);
    T.ok('the one at home is still told who said guilty', /hear exactly who said it/.test(h.text));
    T.ok('only the one at home holds the grievance', griev.includes(y) && !griev.includes(x), JSON.stringify(griev));
    T.ok('the sentence is spoken to the one at home, by name', h.text.includes(`"${G.capFirst(G.whoTag(y))} pays. And stays`), h.text); }

  T.section('control: the old count, with mootGone blind');
  { restore(); const real = G.mootGone; G.mootGone = () => [];
    const c = setup([x], [x]); const h = hold(c); G.mootGone = real;
    T.ok('without it the gone are told to take what they can carry, or told nothing true', /take what you can carry/i.test(h.text) || /pays\. And stays/.test(h.text) || !/empty place/.test(h.text), h.text); }

  T.section('no draw');
  { restore(); let draws = 0; const r0 = Math.random; Math.random = function () { draws++; return r0(); };
    const c = setup([x], [x]); G.mootGone(c); G.mootCallNote(c.id, false); Math.random = r0;
    T.ok('naming the gone draws nothing', draws === 0, String(draws)); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
