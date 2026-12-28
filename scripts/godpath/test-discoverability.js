#!/usr/bin/env node
'use strict';
// test-discoverability.js — Steve 2026-11-19: "Make sure the game is
// appropriately accessible and that a human player will know or learn how to
// access each feature in a timely manner." / "Why are we using real estate
// to explain to people that a feature has moved? We have no users."
// On the live runtime (shared kit, seeded harness):
//  - decisions that wait in the Haven card are listed in plain words, and
//    the first of each kind says once where it is answered;
//  - the phone lights Place, Menu, Pack, Actions and your own square;
//  - luck (the existing luck.global modifier) reaches the long shots;
//  - the screen-reader and motion basics are in the markup;
//  - the old "feature moved" notice is gone.
// Failing controls named inline. Never writes into the repo.
const K = require('./lib'), T = K.reporter('discoverability');

(async () => {
  const G = await K.load({ seed: Number(process.env.SEED || 7) });
  K.newRun(G);
  const said = []; G.say = (m) => { said.push(String(m)); }; G.sysSay = (m) => { said.push(String(m)); };

  T.section('what waits at Haven, and where to answer it');
  {
    T.ok('CONTROL: a quiet day lists nothing', G.havenDecisionsWaiting().length === 0, JSON.stringify(G.havenDecisionsWaiting()));
    G.state.pendingRaid = { target: 'village_0', fighters: [], day: 1 };
    G.state.pendingNational = { shape: 'chaos', day: 1 };
    const w = G.havenDecisionsWaiting().map(x => x.id);
    T.ok('a war party and the crown are listed', w.includes('raid') && w.includes('national'), w.join(','));
    T.ok('the first time, the game says where to answer', G.havenPointerTick() === 2 && said.some(l => /answered at Haven: at the evening fire, or in the classic view on the Haven tile under Place/.test(l)));
    const n = said.length;
    T.ok('CONTROL: only once per kind', G.havenPointerTick() === 0 && said.length === n);
    G.state.pendingRaid = null; G.state.pendingNational = null;
  }

  T.section('the phone points at it');
  {
    const app = K.readSrc('src/js/app.js');
    T.ok('Place lights for Haven decisions', /havenWaits\.length \|\| statusNotes\.some/.test(app));
    T.ok('Place says what waits at Haven and how to get there', /Waiting at Haven:<\/b>/.test(app) && /Walk home and open Place to answer/.test(app));
    T.ok('Menu carries the Sleep dot', /name === 'menu' && contents\.menu\.querySelector\('\.dot'\)/.test(app));
    T.ok('Pack carries the hunger dot', /Pack: you are hungry/.test(app));
    T.ok('Actions counts what is inside and flags a titan decision', /Actions \(\$\{extra\.length\} more\)/.test(app) && /\^titan:/.test(app));
    T.ok('your own square lights while the pods or the wheel wait', /me-dot/.test(app));
    T.ok('the jackpot says how to step up', /tap yourself on the board/.test(K.readSrc('src/js/pods.js')));
  }

  T.section('luck reaches the long shots');
  {
    const real = G.modTarget;
    G.modTarget = (t, d) => (t === 'luck.global' ? 1 : real.call(G, t, d));
    const p0 = G.luckChance(0.15), a0 = G.luckAvoid(0.25), j0 = G.podJackpotOdds('conviction').chance;
    G.modTarget = (t, d) => (t === 'luck.global' ? 1.5 : real.call(G, t, d));
    T.ok('luck lifts a good chance and shrinks a bad one', G.luckChance(0.15) > p0 && G.luckAvoid(0.25) < a0, [p0, G.luckChance(0.15), a0, G.luckAvoid(0.25)].join(','));
    T.ok('the wheel reads luck', G.podJackpotOdds('conviction').chance > j0);
    T.ok('never a sure thing', G.luckChance(0.9) <= 0.95);
    G.modTarget = real;
    T.ok('CONTROL: no luck, no change', G.luckChance(0.15) === 0.15 && G.luckAvoid(0.25) === 0.25);
    // The Trickster owns luck (2026-11-20, the lead's default for OPEN-QUESTIONS Q20).
    K.giveAbility(G, 'misdirection');
    T.ok('the Trickster payoff makes the long shots land', Math.abs(G.luckChance(0.2) - 0.25) < 1e-9 && G.luckAvoid(0.25) < 0.25, [G.luckChance(0.2), G.luckAvoid(0.25)].join(','));
  }

  T.section('accessibility basics');
  {
    const app = K.readSrc('src/js/app.js'), css = K.readSrc('src/css/main.css'), feel = K.readSrc('src/js/feel.js');
    T.ok('the story is a live log for screen readers', (app.match(/class="ord-narration" role="log" aria-live="polite"/g) || []).length === 2);
    T.ok('stat bars are named meters that say "low"', /role="meter"/.test(app) && /', low'/.test(app));
    T.ok('settings toggles are real switches', /setAttribute\('role', 'switch'\)/.test(app));
    T.ok('the in-game motion toggle calms the CSS', /classList\.toggle\('reduce-motion'/.test(feel) && /body\.reduce-motion \.cell\.flashBurst/.test(css));
    T.ok('no flash faster than three a second', /flashBlink 1\.4s/.test(css) && !/flashBlink 0\.55s/.test(css));
    T.ok('dim text is no fainter than 0.8', !/opacity:\s?\.[67](?=["; ])/.test(app));
    T.ok('board squares say what is on them', /<div role="img" aria-label="\$\{esc\(cellAria\(cell, g, isMe\)\)\}" class=/.test(app) && /function cellAria\(/.test(app));
    T.ok('a larger-text setting reaches the story box and sheets', /id="set-textrow"/.test(app) && /classList\.toggle\('large-text'/.test(feel) && /body\.large-text \.ord-narration/.test(css));
    T.ok('no "feature moved" notice', !/now lives in Skills/.test(K.readSrc('src/js/game.js')));
  }

  T.done();
})().catch(e => { console.error(e.stack); process.exitCode = 1; });
