#!/usr/bin/env node
// Every status put on a fighter says who caused it, and every written trigger
// uses an event and an op the engine has.
//
// A trigger that waits for a status its holder caused ("by self", the default
// role for onStatusApplied) can only fire if the status carries `by`. Every
// blind in the game (pocket sand, a resident's pocket sand, the birds) was
// applied without one, so the Sand and Knuckles pair could never fire
// (w13 2026-12-25, lead: "every blind must say who caused it").
// A pair whose op or event the engine does not know fails silently in play,
// so the data is checked here against the live engine.
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./godpath/lib.js');

(async () => {
  const T = K.reporter('status-source');
  const G = await K.load({ seed: 77501 });
  const S = globalThis.Scattering;

  T.section('every written trigger uses an event and an op the engine has');
  {
    const TR = S.triggers, events = new Set(Object.keys(TR.EVENTS)), ops = new Set(Object.keys(TR.ops));
    const bad = [];
    const walk = (o, where) => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o.triggers)) for (const t of o.triggers) {
        if (!t) continue;
        if (!events.has(t.on)) bad.push(where + ' ' + (o.id || '?') + ': event ' + t.on);
        for (const d of [].concat(t.do || [])) if (d && !ops.has(d.op)) bad.push(where + ' ' + (o.id || '?') + ': op ' + d.op);
      }
      for (const k in o) if (k !== 'triggers') walk(o[k], where);
    };
    const files = ['synergies', 'abilities', 'items', 'evolutions'];
    for (const f of files) walk(G.data[f], f);
    T.ok('every pair, gift, item and evolution trigger names a known event and op', bad.length === 0, bad.slice(0, 6));
    const pairs = (G.data.synergies || []).filter(s => (s.triggers || []).length);
    T.ok('control: the pairs with triggers were read', pairs.length >= 15, pairs.length);
  }

  T.section('a blind the bearer throws is theirs, and Sand and Knuckles answers it');
  const fired = [];
  const tele = G.tele;
  G.tele = function (t, d) { if (t === 'trigger' && d) fired.push(d.id); return tele.apply(this, arguments); };
  const throwSand = (withPair) => {
    K.newRun(G);
    const s = G.state.scholar;
    K.giveAbility(G, 'pocket_sand', { force: true });
    if (withPair) { K.giveAbility(G, 'adrenaline_surge', { force: true }); s.synergies = (s.synergies || []).concat('sand_and_knuckles'); }
    G.recomputeActiveSynergies && G.recomputeActiveSynergies();
    const m = K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 4, my: 4 });
    fired.length = 0;
    const r = G.useAbility('pocket_sand', 'throw_sand', m && m.key);
    const st = (m && m.statuses || []).find(x => x && x.id === 'blind');
    return { r, active: (s.activeSynergies || []).includes('sand_and_knuckles'), by: st ? st.by : undefined, blind: m && m.blind, fired: fired.slice(), bound: m && (m._bound || 0) };
  };
  const on = throwSand(true);
  T.ok('the pair is active', on.active, on);
  T.ok('the sand blinds, and the blind says the bearer caused it', on.r === true && on.blind > 0 && on.by === 'p', on);
  T.ok('Sand and Knuckles fires on that blind and the foe goes down on one knee', on.fired.includes('sand_and_knuckles') && on.bound > 0, on);
  const off = throwSand(false);
  T.ok('control: without the pair, the same throw fires nothing of it', off.r === true && off.blind > 0 && !off.fired.includes('sand_and_knuckles'), off);
  G.tele = tele;

  T.section('no status lands on a fighter without saying who caused it');
  {
    // Calls whose target is the bearer's own body from food, weather or bites
    // ('scholar') have no fighter to credit; the rest must pass `by`. The
    // engine's own pass-through calls build an options object carrying by.
    const root = path.join(K.ROOT, 'src/js');
    const files = fs.readdirSync(root).filter(f => f.endsWith('.js')).map(f => path.join(root, f)).concat(fs.readdirSync(path.join(root, 'engine')).map(f => path.join(root, 'engine', f)));
    const PASS = /\(\s*(target|t),\s*(s\.id|d\.id),\s*o\s*\)/;           // statusEffects.js / triggers.js: o carries by
    const FOOD = /strange meat/;                                           // a disease eaten, not dealt
    const bad = [];
    for (const f of files) {
      const lines = fs.readFileSync(f, 'utf8').split('\n');
      lines.forEach((l, i) => {
        if (/^\s*(\/\/|\*)/.test(l)) return;
        for (const m of l.matchAll(/\b(applyStatus|applyControl)\(([^;]*)/g)) {
          const args = m[2];
          if (/^\s*(target|id|effectId|t, id|who)\b.*\)\s*\{/.test(args) || /function/.test(l.slice(0, m.index))) continue; // definitions
          if (/^\s*'scholar'/.test(args) || PASS.test('(' + args) || FOOD.test(args)) continue;
          if (/^\s*(target|person|p|t), (effectId|id|vid|dz\.id), (opts|o)\b/.test(args)) continue; // wrappers handing on the caller's own opts
          if (!/\bby:/.test(args)) bad.push(path.basename(f) + ':' + (i + 1) + ' ' + l.trim().slice(0, 90));
        }
      });
    }
    T.ok('every status and control put on a fighter carries by', bad.length === 0, bad.slice(0, 8));
  }
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
