#!/usr/bin/env node
// Diplomatic Incident (2026-12-25): once in seven days its holder ends a real
// quarrel by saying who is right. No roll: the winner trusts them more, the
// loser less by the same amount and remembers, and the loser's own grudge
// against the winner stays, cooler. Somebody at Haven who holds it does the
// same for whoever they are closer to, when it is hot and nobody at home can
// talk it down.
// Usage: node scripts/godpath/test-take-sides.js [seed]
'use strict';
const K = require('./lib'), T = K.reporter('take-sides');
const seed = Number(process.argv.slice(2).find(a => /^\d+$/.test(a))) || 12;

(async () => {
  const G = await K.load({ seed });
  const rnd = Math.random;
  let s, v, a, b, by, far, c;
  const said = K.captureSays(G);
  function fresh(o) {
    o = o || {};
    G.over = false; G.won = false; G.tbfight = null;
    let z = seed; Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647;
    try { K.newRun(G); } finally { Math.random = rnd; }
    s = G.state.scholar; v = G.state.village; s.day = 30;
    G.state.codex.skills = {}; s.abilities = [];
    [a, b, by, far] = v.roster.filter(x => x !== G.villagerId);
    for (const id of v.roster) if (id !== G.villagerId) { const p = G.vpOf(id); if (p) p.skills = []; }
    v.npcAbilities = {}; v.away = {}; v.bonds = {}; v.groups = []; v.gossip = []; v.memory = {}; v.assignments = {};
    v.trust = Object.assign({}, v.trust, { [a]: 45, [b]: 45 });
    G.betrayalState().grievances = [];
    c = { a, b, kind: 'friction', tension: o.tension != null ? o.tension : 60, known: o.known !== false, resolved: false, stage: 0, history: [] };
    v.conflicts = [c];
    if (o.mine !== false) K.giveAbility(G, 'diplomat');
    const h = G.gardenHome ? G.gardenHome() : { x: 4, y: 4 }; G.map.px = h.x; G.map.py = h.y;
    said.length = 0;
  }
  const acts = vid => G.havenPersonActs(vid).find(x => x.id === 'sides');

  T.section('the bearer');
  fresh();
  const offer = acts(a);
  T.ok('a quarrel you know of is offered as a side to take, beside Mediate', !!offer && offer.opts.length === 2 && G.havenPersonActs(a).some(x => x.id === 'mediate'), JSON.stringify(offer));
  T.ok('each answer names who you side with and who will mind', !!offer && offer.opts.every((x, i) => x.label.includes(G.firstRef([a, b][i])) && x.sub.includes(G.firstRef([b, a][i]))), JSON.stringify(offer && offer.opts));
  const was = G.grievanceBetween(b, a), t0 = Object.assign({}, v.trust);
  let rolls = 0; Math.random = () => { rolls++; return rnd(); };
  let r; try { r = G.havenPersonDo(a, 'sides', a); } finally { Math.random = rnd; }
  const up = v.trust[a] - t0[a], down = t0[b] - v.trust[b];
  T.ok('it is over that day', r.ok && c.resolved && c.tension === 0, JSON.stringify([r, c.resolved]));
  T.ok('the one you backed gains and the other loses the same', up > 0 && up === down, up + ' / ' + down);
  const now = G.grievanceBetween(b, a);
  T.ok('the loser still holds it against the winner, cooler', now > 0 && now < was, was + ' -> ' + now);
  T.ok('the winner holds nothing', G.grievanceBetween(a, b) === 0);
  T.ok('both remember what you did', v.memory[b].some(m => m.t === 'sided_against') && v.memory[a].some(m => m.t === 'sided_with'));
  T.ok('the tale goes round from the two of them', v.gossip.some(g => g.action === 'took_sides' && g.heard.length === 2 && g.heard.includes(b)));
  T.ok('nothing was offered for the next one inside the week', (() => { v.conflicts.push({ a: by, b: far, tension: 60, known: true, resolved: false, history: [] }); s.day = 36; return !acts(by); })());
  s.day = 37;
  T.ok('a week later it is', !!acts(by));
  // same pair, same day, other answer: the pick is what decides it
  fresh(); G.takeSides(b);
  T.ok('the other answer turns it round', v.trust[b] > 45 && v.trust[a] < 45);
  // no roll anywhere in who gains and loses: a hundred streams, one result
  const seen = new Set();
  for (let i = 0; i < 12; i++) { fresh(); let z = 7919 * (i + 1); Math.random = () => (z = (z * 16807) % 2147483647) / 2147483647; try { G.takeSides(a); } finally { Math.random = rnd; } seen.add([v.trust[a], v.trust[b], c.resolved, G.grievanceBetween(b, a)].join()); }
  T.ok('no roll decides it', seen.size === 1, [...seen].join(' | '));
  fresh({ mine: false });
  T.ok('control: without the gift there is no such answer', !acts(a) && G.takeSides(a) === null && !c.resolved);
  fresh({ known: false });
  T.ok('control: a quarrel you have not noticed is not offered', !acts(a) && G.takeSides(a) === null);
  fresh(); c.resolved = true;
  T.ok('control: with no quarrel there is nothing', !acts(a));
  fresh(); v.away = { [b]: { purpose: 'forage', sinceDay: 30, sincePart: 0, duration: 2 } };
  T.ok('control: nor while one of them is away', !acts(a));
  // what each of them says later
  fresh(); G.takeSides(a); said.length = 0;
  G.askAbout(b, 'gossip'); const lb = said.join(' ');
  T.ok('asked what they have heard, the loser does not praise you', !/doing right by people/.test(lb), lb);

  T.section('somebody at Haven who holds it');
  const home = (o) => { fresh(Object.assign({ mine: false }, o)); v.npcAbilities = { [by]: o && o.none ? [] : ['diplomat'] }; if (!(o && o.even)) v.bonds[G.bondKey(by, b)] = { v: 40, depth: 0, day: 0, dayGain: 0 }; };
  home(); G.quarrelCool(c);
  T.ok('they end it for the one they are closer to', c.resolved && G.grievanceBetween(a, b) > 0 && G.grievanceBetween(b, a) === 0, JSON.stringify([c.resolved, G.grievanceBetween(a, b)]));
  T.ok('the winner is warmer to them and the loser colder', G.bondGet(by, b).v === 46 && G.bondGet(by, a).v === -6, JSON.stringify([G.bondGet(by, b), G.bondGet(by, a)]));
  T.ok('you see it when you are there', said.some(l => /has had enough of it/.test(l)));
  T.ok('your own standing does not move', v.trust[a] === 45 && v.trust[b] === 45);
  home({ none: true }); G.quarrelCool(c);
  T.ok('control: nobody who holds it, and it only cools', !c.resolved && c.tension === 59);
  home({ even: true }); G.quarrelCool(c);
  T.ok('control: closer to neither, they stay out of it', !c.resolved);
  home({ tension: 54 }); G.quarrelCool(c);
  T.ok('control: a quarrel that is not hot yet is left alone', !c.resolved);
  home(); (v.sidesBy = {})[by] = 24; G.quarrelCool(c);
  T.ok('control: they did it six days ago', !c.resolved);
  home(); const hm = G.havenMediator; G.havenMediator = () => ({ vid: far, val: 0.3 }); try { G.quarrelCool(c); } finally { G.havenMediator = hm; }
  T.ok('control: somebody at home who can talk it down goes first', !c.resolved && c.tension < 60);
  home(); v.away = { [by]: { purpose: 'forage', sinceDay: 30, sincePart: 0, duration: 2 } }; G.quarrelCool(c);
  T.ok('control: away from Haven they settle nothing', !c.resolved);

  T.done();
})();
