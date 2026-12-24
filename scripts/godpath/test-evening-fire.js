// test-evening-fire: the evening fire's lines (havenLife.js havenFireLines,
// drawn by playloop.js; docs/prototypes/evening-fire).
//
// The form (Steve 2026-12-23, "Address all gaps. Make and proceed with
// recommendations based on specs given."; the mock-up he was shown): one line
// per village the player knows, Haven's own lines for the rest. Nothing the
// old evening could show may be lost on the way.
//
// 1. Every row of the fire (havenGatherings) is placed once: a link's rows on
//    the linked village's line, a neighbourly row on its village's line,
//    setting one against another on both, Haven's own rows (the pantry, the
//    fire, the Table, the titan, the show, the relay) in Haven's buckets.
//    Control: a row for an unknown id still lands somewhere (never dropped).
// 2. Every ask (havenAsks) is placed once: a rival's envoy, a link's demand
//    and raiders from a village on that village's line; the rest at Haven's
//    door.
// 3. One line per known village, none for an unknown one; a village a row
//    names opens its own line.
// 4. How they stand is words: no digits in a line's words; a courted ally
//    says "Courted" first with the days left; famine says "Starving"; a quiet
//    village is quiet.
// 5. News naming a village is that village's; the rest is Haven's.
// 6. The real game's own rows and asks (a run 20 days in) are all placed.
//
// Run: node scripts/godpath/test-evening-fire.js
'use strict';
const K = require('./lib');
const T = K.reporter('test-evening-fire');

(async () => {
  const G = await K.load({ seed: 7 });
  K.newRun(G);
  const ovs = (G.state.otherVillages || []).filter(o => o && o.id !== 'haven' && !o.extinct);
  if (ovs.length < 4) { T.ok('the world has four villages to work with', false, 'only ' + ovs.length); T.done(); return; }
  const [A, B, C, D] = ovs;
  // PREPARED: which villages the player knows, Haven's links and a courting
  // are set directly; the placement reads them through the engine's own calls.
  const known = new Set([A.id, B.id, C.id]);
  const realKnows = G.knowsVillage, realLinks = G.villageLinks;
  G.knowsVillage = v => !!v && (v.id === 'haven' || known.has(v.id));
  const links = [
    { id: 'L1', kind: 'tribute', status: 'active', primary: 'haven', subordinate: A.id, trust: 22, tendedWeek: -1 },
    { id: 'L2', kind: 'tribute', status: 'active', primary: B.id, subordinate: 'haven', trust: 64, tributeKcalPerWeek: 4000, tributePaidWeek: -1 },
  ];
  G.villageLinks = () => links;
  C.famine = true;
  // DESIGN CHANGE ON PURPOSE (far days, the lead 2026-12-24: "If you don't
  // know, it doesn't show"): the fire shows a famine Haven has heard of.
  G.heardFamine(C.id, true, 'news');
  G.state.rivals = G.state.rivals || {};
  G.state.rivals.courts = { [A.id]: { by: D.id, day: G.state.scholar.day } };
  const ms = G.mshipState ? G.mshipState() : null;
  if (ms) { ms.allies = ms.allies || []; if (ms.allies.indexOf(A.id) < 0) ms.allies.push(A.id); }

  const gathers = [
    { id: 'grain:L1', label: 'Send grain' }, { id: 'arrears:L1', group: 'links', label: 'Call in' },
    { id: 'tribute:L2', label: 'Pay tribute' }, { id: 'breakaway:L2', group: 'links', label: 'Break away' },
    { id: 'famine:' + C.id, group: 'neighbours', label: 'Send 2,000' }, { id: 'bow:' + C.id, group: 'neighbours', label: 'Bow' },
    { id: 'understanding:' + D.id, group: 'neighbours', label: 'An understanding' },
    { id: 'feud:' + B.id + '|' + C.id, group: 'neighbours', label: 'Set one against another' },
    { id: 'feast', label: 'Host a feast' }, { id: 'storage', label: 'Bins' }, { id: 'pool:2000', group: 'links', label: 'Draw' },
    { id: 'respects:g1', label: 'Words' }, { id: 'markers', label: 'Markers' }, { id: 'capstone:x', group: 'standing', label: 'Deliver' },
    { id: 'table:seat', group: 'table', label: 'Seat' }, { id: 'back:teach:v1', group: 'table', label: 'Back' },
    { id: 'titan:council', group: 'titan', label: 'Council' }, { id: 'wave:call', group: 'wave', label: 'Call' },
    { id: 'relay:log', group: 'relay', label: 'Log' }, { id: 'oddity:1', label: 'Something new' },
  ];
  const asks = [
    { id: 'tribute:' + B.id, kind: 'tribute', eyebrow: "A rival's envoy", text: 'x', choices: [{ id: 'pay' }] },
    { id: 'link:L1:demand', kind: 'link', eyebrow: 'A demand', text: 'x', choices: [{ id: 'yes' }] },
    { id: 'threat:v:' + C.id, kind: 'threat', eyebrow: 'Coming for Haven', text: 'x', choices: [{ id: 'hold' }] },
    { id: 'app:a1', kind: 'app', eyebrow: 'Asking to join', text: 'x', choices: [{ id: 'accept' }] },
    { id: 'aqoffer', kind: 'aqoffer', eyebrow: 'The System offers aid', text: 'x', choices: [{ id: 'accept' }] },
  ];
  const news = [`${C.name} has nothing left in its stores.`, 'The rain comes in hard tonight.', `Word from ${B.name}: ${C.name} is hungry.`];
  const fl = G.havenFireLines({ asks, gathers, news });
  const line = id => fl.villages.find(v => v.id === id);
  const placed = id => fl.villages.filter(v => v.gathers.some(g => g.id === id)).map(v => v.id)
    .concat(Object.keys(fl.haven).filter(k => fl.haven[k].some(g => g.id === id)).map(k => 'haven:' + k));

  T.section('1. every row of the fire is placed once');
  T.ok("a link's rows are on the linked village's line", placed('grain:L1').join() === A.id && placed('arrears:L1').join() === A.id, placed('grain:L1').join());
  T.ok('a link where Haven bows is on the overlord\'s line', placed('tribute:L2').join() === B.id && placed('breakaway:L2').join() === B.id, placed('tribute:L2').join());
  T.ok('a starving village\'s relief is on its line', placed('famine:' + C.id).join() === C.id, placed('famine:' + C.id).join());
  T.ok('a neighbourly row is on its village\'s line', placed('bow:' + C.id).join() === C.id);
  T.ok('setting one against another is on both lines', placed('feud:' + B.id + '|' + C.id).sort().join() === [B.id, C.id].sort().join());
  T.ok('a row naming an unknown village opens that village\'s line', placed('understanding:' + D.id).join() === D.id && !!line(D.id));
  T.ok('the pantry rows are on the stores line', ['feast', 'storage', 'pool:2000'].every(id => placed(id).join() === 'haven:stores'));
  T.ok("the fire's rows are on Haven's people line", ['respects:g1', 'markers', 'capstone:x'].every(id => placed(id).join() === 'haven:fire'));
  T.ok('the Table, the titan, the show and the relay have their own lines', placed('table:seat').join() === 'haven:table' && placed('back:teach:v1').join() === 'haven:table' && placed('titan:council').join() === 'haven:titan' && placed('wave:call').join() === 'haven:show' && placed('relay:log').join() === 'haven:relay');
  T.ok('control: a row of a kind nobody planned for is not dropped', placed('oddity:1').length === 1, placed('oddity:1').join());
  T.ok('no row is placed twice except the feud', gathers.every(g => placed(g.id).length === (/^feud:/.test(g.id) ? 2 : 1)));

  T.section('2. every ask is placed once');
  const askAt = id => fl.villages.filter(v => v.asks.some(a => a.id === id)).map(v => v.id).concat(fl.asks.some(a => a.id === id) ? ['haven'] : []);
  T.ok("a rival's envoy is on that village's line", askAt('tribute:' + B.id).join() === B.id);
  T.ok("a link's demand is on the linked village's line", askAt('link:L1:demand').join() === A.id);
  T.ok('raiders from a village are on its line', askAt('threat:v:' + C.id).join() === C.id);
  T.ok("the rest come to Haven's door", askAt('app:a1').join() === 'haven' && askAt('aqoffer').join() === 'haven');

  T.section('3. one line per known village');
  T.ok('each known village has one line', [A, B, C].every(v => fl.villages.filter(l => l.id === v.id).length === 1));
  const E = ovs.find(v => !known.has(v.id) && v.id !== D.id);
  T.ok('a village nobody named and the player does not know has none', !E || !line(E.id));

  T.section('4. how they stand, in words');
  T.ok('no digits in any line\'s words', fl.villages.every(v => !/\d/.test(v.words)), fl.villages.map(v => v.words).join(' | '));
  T.ok('the courted ally says Courted first, with the days left', line(A.id).top && line(A.id).top.text === 'Courted' && /decide in 3 days/.test(line(A.id).say[0].text) && /^Ally/.test(line(A.id).words), JSON.stringify(line(A.id).top));
  T.ok('a fraying link reads fraying', /fraying/.test(line(A.id).words), line(A.id).words);
  T.ok('Haven bowing reads so, and its tribute is due', /^Haven bows to them, steady/.test(line(B.id).words) && line(B.id).want.some(w => w.text === 'Tribute due'), line(B.id).words);
  T.ok('a village in famine is Starving', line(C.id).want.some(w => w.text === 'Starving'));
  T.ok('control: the same famine unheard of does not show', (() => { const h = C.heard; C.heard = null; const f = G.havenFireLines({ asks: [], gathers: [], news: [] }); const l = f.villages.find(v => v.id === C.id); C.heard = h; return !l || !(l.want || []).some(w => w.text === 'Starving'); })());
  T.ok('the most pressing line comes first', fl.villages[0].id === A.id);
  const fl2 = G.havenFireLines({ asks: [], gathers: [], news: [] });
  T.ok('with nothing asked, a known village with no ties is quiet', (() => { G.state.rivals.courts = {}; C.famine = false; C.heard = null; links.length = 0; const f = G.havenFireLines({ asks: [], gathers: [], news: [] }); return f.villages.every(v => v.quiet) && f.villages.length === 3; })());
  T.ok('control: the same villages with the courting and famine were not quiet', fl2.villages.some(v => !v.quiet));

  T.section("5. news naming a village is that village's line");
  T.ok('a line naming one village is on its line', line(C.id).news.length === 1 && /nothing left/.test(line(C.id).news[0]));
  T.ok('a line naming two goes to the first it names', line(B.id).news.length === 1);
  T.ok("the rest is Haven's news", fl.news.length === 1 && /rain/.test(fl.news[0]));

  T.section("6. the real game's rows and asks are all placed");
  G.knowsVillage = realKnows; G.villageLinks = realLinks;
  const real = G.havenFireLines();
  const rg = G.havenGatherings(), ra = G.havenAsks();
  const ids = real.villages.flatMap(v => v.gathers.map(g => g.id)).concat(Object.values(real.haven).flat().map(g => g.id));
  T.ok('every real row of the fire is on a line', rg.every(g => ids.indexOf(g.id) >= 0), rg.filter(g => ids.indexOf(g.id) < 0).map(g => g.id).join());
  const aids = real.villages.flatMap(v => v.asks.map(a => a.id)).concat(real.asks.map(a => a.id));
  T.ok('every real ask is on a line', ra.every(a => aids.filter(x => x === a.id).length === 1));
  T.ok('the real game has rows to place (a feast at least)', rg.length > 0);
  T.done();
})().catch(e => { console.error(e); process.exitCode = 1; });
