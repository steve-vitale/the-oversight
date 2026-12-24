#!/usr/bin/env node
'use strict';
// A titan comes closer by what it is and what the world gives it, never by a
// daily draw, and the line that says so gives the cause (w14 2026-12-23).
const K = require('./lib');
const { ok, done } = K.reporter('omen causes');
(async () => {
const G = await K.load({ seed: 11 });
K.newRun(G);
const D = G.data.titans;
const said = [];
const say0 = G.say;
G.say = function (t) { said.push(String(t)); return say0.apply(this, arguments); };

// The world as the omens read it. Everything else in the dawn tick is real.
const W = { fires: 2, view: 12, tier: 0, wave: 5, rank: 'national', third: null };
G.hierarchyState = () => Array.from({ length: W.fires }, (_, i) => ({ id: 'l' + i, status: 'active', primary: 'haven', subordinate: 'none' + i, trust: 50 }));
G.havenViewership = () => W.view;
G.unlockedWave = () => W.wave;
G.scaleRank = () => W.rank;
G.overtimeTier = () => W.tier;
G.overtimeThirdTitan = () => W.third;
G._otherVillage = () => null;

function setWorld(o) {
  Object.assign(W, { fires: 2, view: 12, tier: 0, wave: 5, rank: 'national', third: null }, o || {});
  G.state.otherVillages = Array.from({ length: 4 }, (_, i) => ({ id: 'v' + i, name: 'V' + i, roster: [], famine: i < (W.dark || 0) }));
  G.state.village.away = {};
  for (let i = 0; i < (W.out || 0); i++) G.state.village.away['x' + i] = {};
}
// Runs dawns through the real dawn tick; the days each step came.
function walk(tid, apoc, o, each) {
  W.dark = W.out = 0;
  setWorld(o);
  const pg = G.progState();
  pg.moments = [];
  for (const m of G.worldMonsters().slice()) if (m.titan) G.removeWorldMonster(m);
  G.state.titans = Object.assign({ omens: {}, musters: {}, slain: {}, cast: { herald: 'herald', apocalypse: apoc || 'finale' } }, (o || {}).titans || {});
  said.length = 0;
  const at = {};
  for (let d = 101; d < 300 && at.located == null; d++) {
    G.state.scholar.day = d;
    if (each) each(d, pg);
    G.titanDawnTick();
    const om = G.state.titans.omens[tid];
    if (om) { if (at.omen == null) at.omen = d - 100; if (om.stage >= 1 && at.named == null) at.named = d - 100; if (om.stage >= 2) at.located = d - 100; }
  }
  return Object.assign(at, { said: said.slice() });
}
const key = r => [r.omen, r.named, r.located].join('/');
const spread = fn => new Set(Array.from({ length: 12 }, fn)).size;

// No draw: the same world gives the same days, however often it is walked.
for (const [t, a] of [['herald', 'finale'], ['nielsen', 'nielsen'], ['finale', 'finale']]) {
  const r = walk(t, a);
  ok(`${t}: starts, is named, is found, in that order`, r.omen < r.named && r.named < r.located, key(r));
  ok(`${t}: the same world gives the same days`, spread(() => key(walk(t, a))) === 1);
}
// Failing control: the old draws do not repeat.
const old = () => { let d = 0, s = -1, from = 0; while (s < 2 && d < 500) { d++; if (s < 0) { if (Math.random() < 0.1) { s = 0; from = d; } } else if (s === 0) { if (d - from >= 4 && Math.random() < 0.35) s = 1; } else if (d - from >= 9 && Math.random() < 0.4) s = 2; } return d; };
ok('control: the old daily draws give different days for the same world', spread(old) > 1);

// What pulls each one, and what holds it back.
const later = (name, a, b) => ok(name, a.omen > b.omen && a.located > b.located, key(a) + ' vs ' + key(b));
const story = n => (d, pg) => { pg.moments = Array.from({ length: n }, () => ({ day: d - 1, text: 'Haven held the wall.' })); };
later('herald: more allied fires bring it sooner', walk('herald', 'finale', { fires: 0 }), walk('herald', 'finale', { fires: 5 }));
later('herald: fires going out hold it back', walk('herald', 'finale', { dark: 3 }), walk('herald', 'finale'));
later('nielsen: being watched brings it sooner', walk('nielsen', 'nielsen', {}, story(1)), walk('nielsen', 'nielsen', { view: 50 }, story(1)));
later('nielsen: a dull Haven holds it back', walk('nielsen', 'nielsen'), walk('nielsen', 'nielsen', {}, story(1)));
later('finale: an eventful week brings it sooner', walk('finale', 'finale'), walk('finale', 'finale', {}, story(6)));
const slain = () => ({ omens: { herald: { stage: 2, day: 1 } }, slain: { herald: true } });
const stands = () => ({ omens: { herald: { stage: 2, day: 1 } }, slain: {} });
later('finale: a titan already slain brings it sooner', walk('finale', 'finale', { wave: 5, titans: stands() }), walk('finale', 'finale', { titans: slain() }));
later('the climax held back: the longer the chair sits empty, the sooner', walk('nielsen', 'finale', { third: 'nielsen', tier: 2 }), walk('nielsen', 'finale', { third: 'nielsen', tier: 6, view: 12 }));

// People out in the world find it sooner; they do not bring it on.
const none = walk('herald', 'finale', { fires: 0 }), eyes = walk('herald', 'finale', { fires: 0, out: 5 });
ok('people out in the world find it sooner', eyes.located < none.located, key(eyes) + ' vs ' + key(none));
ok('people out in the world do not bring it on', eyes.omen === none.omen);

// The player can read why, and nothing is named before it is known.
const nw = walk('nielsen', 'nielsen', { view: 50, wave: 5 }, story(1));
const own = D._omens.pulls.nielsen;
const o0 = nw.said.find(t => t.includes(D.nielsen.omen0)), o1 = nw.said.find(t => t.includes(D.nielsen.omen1));
ok('the first omen says what draws it', !!o0 && o0.includes(own[0].say), o0);
ok('the naming line says what draws it', !!o1 && o1.includes(own[0].say), o1);
ok('the reason carries no number', !/\d/.test((o0 || '') + (o1 || '')));
ok('nothing names it before it is named', !nw.said.slice(0, nw.said.indexOf(o1)).some(t => /nielsen/i.test(t)));
const turned = walk('nielsen', 'nielsen', { view: 50 }, (d, pg) => { story(1)(d, pg); if (G.state.titans.omens.nielsen && d > 100 + nw.omen + 2) { W.view = 12; pg.moments = []; } });
ok('when it slows, the scouts say so and say why', turned.said.some(t => /slowed/.test(t) && t.includes(own[1].say)), turned.said.join(' | ').slice(0, 300));
for (const tid of Object.keys(D._omens.pulls)) for (const c of D._omens.pulls[tid]) ok(`${tid} / ${c.count}: has words that name no titan`, !!c.say && !/herald|nielsen|finale|network/i.test(c.say));

// The gates stand, and an old save goes on from where it was.
ok('no omen before its wave', walk('herald', 'finale', { wave: 3 }).omen == null);
const oldSave = walk('herald', 'finale', { titans: { omens: { herald: { stage: 0, day: 96, warned: {} } } } });
ok('an old save with an omen under way goes on, and its days so far count', oldSave.located > 0 && oldSave.located < walk('herald', 'finale').located - walk('herald', 'finale').omen, key(oldSave));
done();
})();
