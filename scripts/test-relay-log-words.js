#!/usr/bin/env node
// test-relay-log-words.js — the relay log in words (lead 2026-12-28, "If
// you don't know, it doesn't show"; at its source, comms.js
// switchboardLogWords): Haven's "Read the relay log" row and the classic
// relay panel say what has passed through the office, never "routed 0,
// delayed 0, edited 0"; with nothing yet, they say so plainly. Messages
// routed through the real office (switchboardRoute) move the words; the
// confrontation says the softened messages without a tally; the play-loop
// bot reads the office's counts from state (test-playloop-sense.js).
//   node scripts/test-relay-log-words.js
'use strict';
const K = require('./godpath/lib');
const T = K.reporter('relay-log-words');

(async () => {
  const Game = await K.load({ seed: 1228 });
  K.newRun(Game);
  Game.state.systemArrived = true; Game.state.networkLive = true;
  const roster = Game.state.village.roster || [];
  const holder = roster.find(id => id !== Game.villagerId) || roster[0];
  Game.state.switchboard = { holderId: holder, bearerHeld: false, stage: 'village relay', routed: 0, delayed: 0, edited: 0, skimmed: 0, log: [] };
  const row = () => ((Game.havenGatherings() || []).find(r => r.id === 'relay:log') || {}).sub || '';

  const r0 = row();
  T.ok('with nothing yet, the relay row says so plainly', /holds it: nothing has passed through it yet$/.test(r0) && !/\d/.test(r0), r0);

  // Real messages through the real office.
  let routed = 0;
  for (let i = 0; i < 6; i++) { Game.switchboardRoute({ kind: 'news', from: Game.villagerId, text: 'word ' + i }); routed++; }
  const sw = Game.switchboard();
  const r1 = row();
  T.ok('messages routed through the office move the row, in words (' + routed + ' sent)', (sw.routed + sw.delayed + sw.edited) >= routed && r1 !== r0 && !/\d/.test(r1) && /(carried|held|softened)/.test(r1), r1 + ' :: ' + JSON.stringify({ r: sw.routed, d: sw.delayed, e: sw.edited }));

  // Every mix reads in words, with no tally.
  const mixes = [[1, 0, 0], [3, 1, 0], [12, 0, 2], [40, 6, 9], [0, 0, 1]];
  const said = mixes.map(([r, d, e]) => Game.switchboardLogWords({ routed: r, delayed: d, edited: e }));
  T.ok('every mix of carried, held back and softened reads without a number', said.every(t => t && !/\d/.test(t)) && /carried one message straight through/.test(said[0]) && /held one back/.test(said[1]) && /softened a few/.test(said[2]), said.join(' | '));

  // The confrontation: softened messages, said without a tally.
  for (const e of [1, 3, 12]) {
    Game.state.switchboard = { holderId: holder, bearerHeld: false, stage: 'village relay', routed: 20, delayed: 0, edited: e, skimmed: 0, log: [] };
    const c = K.captureSays(Game);
    try { Game.confrontSwitchboard(); } finally { c.restore(); }
    const l = c.find(x => /softened|chose the words/.test(x)) || '';
    T.ok('the confrontation says ' + (e === 1 ? 'one' : e <= 4 ? 'a few' : 'many') + ' softened message' + (e === 1 ? '' : 's') + ' without a tally', !!l && !/\d/.test(l), l);
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
