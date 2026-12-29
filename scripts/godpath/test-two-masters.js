'use strict';
// Two masters (Steve's pick in the question UI, 2026-12-28, of the lead's
// option): Haven never pays two fires at once. While Haven serves one master,
// a second may still demand Haven (a counter-offer that would take Haven,
// hierarchy.js, or a rival's envoy, rivals.js). The answers are refuse;
// change masters, after which the first answers by who leads it and how
// strong it is (a raid, arrears called in, or letting Haven go), never a roll;
// or send word to the first and let it deal with the second. The card says
// what each costs in nights of food, and who the first master is.
// tributeWeek.js secondMasterRead/secondMasterChoices/firstMasterReacts/
// changeMasters/sendWordToMaster; hierarchy.js proposeLink/answerCounter;
// rivals.js answerRivalDemand; havenLife.js the counter and envoy cards.
// Usage: node scripts/godpath/test-two-masters.js [seed]
const K = require('./lib'), T = K.reporter('two-masters');

(async () => {
  const G = await K.load({ seed: Number(process.argv[2] || process.env.SEED || 7) });
  K.newRun(G);
  const v = G.state.village;
  const ovs = (G.state.otherVillages || []).filter(o => o && !o.extinct && (o.population | 0) > 0);
  T.ok('fixture: two neighbours', ovs.length >= 2, String(ovs.length));
  if (ovs.length < 2) return T.done();
  const [A, B] = ovs;
  const said = [];
  { const real = G.say; G.say = function (m) { said.push(String(m)); return real.apply(this, arguments); }; }
  const snapA = JSON.stringify(A), snapB = JSON.stringify(B);
  const masters = () => G.hierarchyState().filter(l => l && l.status === 'active' && l.subordinate === 'haven');
  // Haven serves A: a fed, friendly, many-peopled master led by someone steady
  const fresh = (o) => {
    Object.assign(A, JSON.parse(snapA)); Object.assign(B, JSON.parse(snapB));
    for (const l of G.hierarchyState()) l.status = 'broken';
    G.state.pendingCounter = null;
    const RS = G.rivalsState(); RS.demands = {};
    const raid = G.raidState ? G.raidState() : null; if (raid) raid.villages = {};
    v.pantry = [{ id: 'dried_meat', name: 'Dried meat', kcalEach: 1000, units: 400, quality: 1 }]; v.famine = false;
    o = o || {};
    A.population = o.aPop ?? 40; B.population = o.bPop ?? 10;
    A.pantryKcal = o.aFood ?? A.population * 2000 * 5; B.pantryKcal = B.population * 2000 * 5;
    A.opinion = o.aOp ?? 30; A.famine = false;
    A.faces = Object.assign({}, A.faces, { leaderTemper: o.temper || 'steady' });
    for (const o2 of [A, B]) G.recordVillageLore(G.playerKnowerId(), o2.id, { how: 'visit' });
    const link = G._formLink(A.id, { asSubordinate: true, tributeKcalPerWeek: 3000 }, null);
    link.trust = o.trust ?? 40; link.arrears = o.arrears || 0;
    said.length = 0;
    return link;
  };
  const counter = () => { G.state.pendingCounter = { targetId: B.id, opts: { asSubordinate: false }, asSubordinate: true, tributeKcalPerWeek: 5000, day: G.state.scholar.day, terms: `They'll TAKE Haven — 5,000 kcal/week, them primary.` }; };
  const card = kind => G.havenAsks().find(a => a.kind === kind);
  const aName = A.name;

  T.section('control: no master');
  { fresh(); for (const l of G.hierarchyState()) l.status = 'broken';
    T.ok('secondMasterRead is null without a master', G.secondMasterRead(B.id) === null);
    counter(); const c = card('counter');
    T.ok('the counter card offers accept, sweeten, walk', c && c.choices.map(x => x.id).join() === 'accept,sweeten,walk', c && c.choices.map(x => x.id).join()); }

  T.section('one master: no bowing to a second');
  { fresh();
    T.ok('Haven serves A', masters().length === 1 && G.havenMasterLink().primary === A.id);
    const r = G.proposeLink(B.id, { asSubordinate: true, tributeKcalPerWeek: 3000 });
    T.ok('fixture: B is known', G.knowsVillage(B));
    T.ok('an offer to bow to B is refused at once', r === null && masters().length === 1 && said.some(m => m.includes('cannot serve two masters')), JSON.stringify([r, said])); }

  T.section('the bow row at the fire');
  { fresh(); const bow = () => G.havenGatherings().find(r => r.id === 'bow:' + B.id);
    const r = bow(); T.ok('bowing to a second shows shut, saying whom Haven serves', r && r.ok === false && r.why.includes(`Haven already serves ${aName}`), JSON.stringify(r));
    for (const l of G.hierarchyState()) l.status = 'broken';
    const r2 = bow(); T.ok('control: with no master it is open', r2 && r2.ok === true, JSON.stringify(r2)); }

  T.section('the counter card when Haven already serves');
  { fresh(); counter(); const c = card('counter');
    T.ok('the card names the first master and says it cannot pay both', c && c.text.includes(`Haven already serves ${aName}: it cannot pay both.`), c && c.text);
    const ids = c ? c.choices.map(x => x.id).join() : '';
    T.ok('the answers are refuse, change, word; no accept', ids === 'refuse,change,word', ids);
    const ch = c && c.choices.find(x => x.id === 'change');
    T.ok('changing masters is priced in nights of Haven\'s food', !!ch && /night/.test(ch.sub) && /5,000 kcal/.test(ch.sub), ch && ch.sub);
    T.ok('refuse and word cost no food', c.choices.filter(x => x.id !== 'change').every(x => /no food/.test(x.sub)));
    const r = G.answerCounter('accept');
    T.ok('accepting both is refused', r === 'counter' && masters().length === 1 && !!G.state.pendingCounter, JSON.stringify(r)); }

  T.section('the counter, as it is said');
  { fresh(); G._stageCounter(B.id, { asSubordinate: false }, { score: 40, reasons: [] });
    T.ok('the counter says whom Haven serves and the three answers', said.some(m => m.includes(`Haven already serves ${aName}: refuse`) && /send word to/.test(m)), said.join(' | '));
    T.ok('and never "accept their terms"', !said.some(m => /accept their terms/.test(m))); }
  { fresh(); for (const l of G.hierarchyState()) l.status = 'broken'; said.length = 0; G._stageCounter(B.id, { asSubordinate: false }, { score: 40, reasons: [] });
    T.ok('control: with no master it lays out accept, sweeten or walk', said.some(m => /accept their terms/.test(m))); }

  T.section('refuse');
  { fresh(); counter(); const op = +B.opinion || 0;
    G.havenAnswer('counter', 'refuse');
    T.ok('the second goes home; Haven still serves only A', !G.state.pendingCounter && masters().length === 1 && masters()[0].primary === A.id);
    T.ok('the second remembers it', (+B.opinion || 0) < op, [op, B.opinion].join('->')); }

  T.section('send word: the first stands');
  { const link = fresh(); counter(); const tr = link.trust;
    const r = G.havenAnswer('counter', 'word');
    T.ok('a fed, friendly, stronger master stands for Haven', r.result && r.result.stands === true, JSON.stringify(r));
    T.ok('the second lets it lie; still one master', !G.state.pendingCounter && masters().length === 1);
    T.ok('the bond grows', link.trust > tr); }
  T.section('send word: control, a weaker first');
  { fresh({ aPop: 5 }); counter();
    const r = G.havenAnswer('counter', 'word');
    T.ok('fewer than the second, it will not stand, and says why', r.result && r.result.stands === false && /fewer than/.test(r.result.why), JSON.stringify(r));
    T.ok('the demand still stands', !!G.state.pendingCounter);
    const c = card('counter'), w = c && c.choices.find(x => x.id === 'word');
    T.ok('word cannot be sent twice', w && w.ok === false, JSON.stringify(w)); }
  T.section('send word: control, a hungry first');
  { fresh({ aFood: 0 }); counter(); const r = G.havenAnswer('counter', 'word');
    T.ok('a hungry master will not stand', r.result && r.result.stands === false && /hungry/.test(r.result.why), JSON.stringify(r)); }

  T.section('change masters: the first answers by who it is');
  const change = (o) => { const link = fresh(o); counter(); const k0 = G.pantryKcalLive(); const r = G.havenAnswer('counter', 'change'); return { link, r: r.result || {}, k0, k1: G.pantryKcalLive() }; };
  { const x = change({ temper: 'bold' });
    T.ok('a bold master with more people raids', x.r.reaction && x.r.reaction.kind === 'raid', JSON.stringify(x.r.reaction));
    const s = (G.raidState().villages || {})[A.id] || {};
    T.ok('its resolve is at the raid line (the warned ladder, not a raid at once)', (s.intent || 0) >= ((G.data.migration.raids || {}).raidAt || 1), JSON.stringify(s));
    T.ok('Haven now serves B alone', masters().length === 1 && masters()[0].primary === B.id); }
  { const x = change({ temper: 'bold', aPop: 3 });
    T.ok('control: a bold master with fewer people than Haven does not raid', x.r.reaction && x.r.reaction.kind !== 'raid', JSON.stringify(x.r.reaction)); }
  { const x = change({ arrears: 4000 });
    T.ok('a steady master that is owed calls in the arrears', x.r.reaction && x.r.reaction.kind === 'arrears' && x.r.reaction.took === 4000 && Math.round(x.k0 - x.k1) >= 4000, JSON.stringify([x.r.reaction, x.k0, x.k1])); }
  { const x = change();
    T.ok('a steady master that is owed nothing lets Haven go', x.r.reaction && x.r.reaction.kind === 'letgo' && Math.round(x.k0 - x.k1) === 0, JSON.stringify(x.r.reaction));
    T.ok('the old link is broken, a new one with B formed', x.link.status !== 'active' && masters().length === 1 && masters()[0].primary === B.id); }

  T.section('a rival\'s envoy while Haven serves');
  const envoy = () => { const RS = G.rivalsState(); RS.demands[B.id] = { villageId: B.id, name: B.name, kcal: 4000, day: G.state.scholar.day, until: G.state.scholar.day + 3 }; };
  { fresh(); envoy(); const c = card('tribute');
    T.ok('the envoy card names the first master', c && c.text.includes(`Haven already serves ${aName}: it cannot pay both.`), c && c.text);
    T.ok('its answers are refuse, change, word', c && c.choices.map(x => x.id).join() === 'refuse,change,word', c && c.choices.map(x => x.id).join());
    const k0 = G.pantryKcalLive(), r = G.answerRivalDemand(B.id, 'pay');
    T.ok('paying both is refused, and nothing leaves', r.ok === false && G.pantryKcalLive() === k0, JSON.stringify(r));
    const w = G.havenAnswer(c.id, 'word');
    T.ok('word to a strong first: it stands, and the demand is answered', w.result && w.result.stands && G.rivalDemands().length === 0, JSON.stringify(w)); }
  { fresh(); envoy(); for (const l of G.hierarchyState()) l.status = 'broken'; const c = card('tribute');
    T.ok('control: with no master the envoy card is pay or refuse', c && c.choices.map(x => x.id).join() === 'pay,refuse', c && c.choices.map(x => x.id).join()); }

  T.section('the play-loop bot, on the real cards');
  { const PL = require('../policies/playloop.js');
    const P = { status: () => ({ pantryDays: 30, rosterCount: 3 }), havenPeople: () => [], view: { pantryKcal: () => 300000 }, st: () => ({ scholar: { health: 90, day: 40 }, village: {} }), reserve: () => null, havenStoresDays: () => null };
    const pick = a => { const c = PL.sense.askChoice(P, a, {}); return c && c.id; };
    fresh(); counter(); T.ok('a second master\'s counter: the bot sends word', pick(card('counter')) === 'word');
    G.havenAnswer('counter', 'word'); fresh({ aPop: 5 }); counter(); G.havenAnswer('counter', 'word');
    T.ok('word already sent: the bot keeps to the first', pick(card('counter')) === 'refuse', pick(card('counter')));
    fresh(); envoy(); T.ok('a second master\'s envoy: the bot sends word too', pick(card('tribute')) === 'word');
    fresh(); for (const l of G.hierarchyState()) l.status = 'broken'; counter();
    T.ok('control: no master, a counter the stores carry is accepted', pick(card('counter')) === 'accept', pick(card('counter'))); }

  T.section('no draw');
  { fresh({ temper: 'bold' }); counter(); let draws = 0; const r0 = Math.random; Math.random = function () { draws++; return r0(); };
    G.secondMasterChoices(B.id, 5000, false); G.sendWordToMaster(B.id); G.firstMasterReacts(G.havenMasterLink()); Math.random = r0;
    T.ok('reading, word and the first master\'s answer draw nothing', draws === 0, String(draws)); }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
