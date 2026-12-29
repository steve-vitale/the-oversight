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

  T.section('a trigger waiting for a status on a foe waits for one a person can cause');
  {
    // Person-caused: a written status op (it carries the holder as by), or a
    // call in the code that names who caused it, not a monster (m.key / o.key
    // put a status on people). A trigger whose every status is caused by
    // nothing a person does can never fire (Paid to Leave waited on fear its
    // own gifts never cause; w13 2026-12-25).
    const root = path.join(K.ROOT, 'src');
    const caused = new Set();
    const walkOps = o => { if (!o || typeof o !== 'object') return; if (o.op === 'status' && typeof o.id === 'string') caused.add(o.id); for (const k in o) walkOps(o[k]); };
    for (const f of fs.readdirSync(path.join(root, 'data'))) if (f.endsWith('.json') && f !== 'monsters.json') walkOps(JSON.parse(fs.readFileSync(path.join(root, 'data', f), 'utf8')));
    const js = fs.readdirSync(path.join(root, 'js')).filter(f => f.endsWith('.js')).map(f => path.join(root, 'js', f))
      .concat(fs.readdirSync(path.join(root, 'js', 'engine')).map(f => path.join(root, 'js', 'engine', f)));
    for (const f of js) for (const m of fs.readFileSync(f, 'utf8').matchAll(/\b(applyStatus|applyControl)\(\s*[^,;]+,\s*'([a-z_]+)'([^;]*)/g)) {
      const by = (m[3].match(/\bby:\s*([^,}]+)/) || [])[1];
      if (by && !/^(m|o)\.key\b/.test(by.trim())) caused.add(m[2]);
    }
    const waits = [];
    const walk = (o, where) => {
      if (!o || typeof o !== 'object') return;
      if (Array.isArray(o.triggers)) for (const t of o.triggers) {
        const c = (t && t.if) || {};
        if (t && t.on === 'onStatusApplied' && c.targetKind === 'foe' && c.status != null) waits.push({ who: where + ' ' + (o.id || '?'), status: [].concat(c.status) });
      }
      for (const k in o) if (k !== 'triggers') walk(o[k], where);
    };
    for (const f of ['synergies', 'abilities', 'items', 'evolutions']) walk(G.data[f], f);
    const dead = w => !w.status.some(id => caused.has(id));
    const bad = waits.filter(dead).map(w => w.who + ': ' + w.status.join('/'));
    T.ok('every such trigger waits for at least one status a person causes', bad.length === 0, bad);
    T.ok('control: the census sees the statuses people cause, and a wait on one nobody causes fails',
      waits.length >= 4 && caused.has('blind') && caused.has('hesitate') && dead({ status: ['stun_full'] }) && !dead({ status: ['stun_full', 'stun'] }), { waits: waits.length, caused: [...caused].sort() });
  }

  T.section('a pair waiting on a status can be fed by its own parts');
  {
    // For each pair that answers a status on a foe, each of its part sets is
    // put in the bearer's hands and used once (every action, then a strike).
    // At least one set must cause a status the pair answers to, and every set
    // that causes none must be named here, so a new dead set fails quick.
    // (A rule that only asked "does anything cause it" would not have caught
    // Paid to Leave, which waited on fear its own parts never cause.)
    const NONE_BY_DESIGN = {
      // agent decisions with the lead (w13 2026-12-25): these sets cause no
      // status by an action. Four now pay the pair through a trigger of their
      // own and one through the fear aura as a fight opens (test-pair-feed);
      // two are left dead and asked in OPEN-QUESTIONS.
      'paid_to_leave:rally_aura+sweetener': 'paid by its own trigger: an emboldened ally\'s hit (test-pair-feed)',
      'paid_to_leave:fear_aura+hoarder': 'fed as the fight opens by the fear aura, bearer or resident (test-pair-feed); no action of its own',
      'paid_to_leave:crowd_favorite+haggle': 'paid away from the board: a hostile talk settled with goods at Haggle\'s price, the crowd counted (C38, Steve 2026-12-28; test-paid-to-leave-talk)',
      'sand_and_knuckles:blink+rage': 'paid by its own trigger: a raging strike after a blink (test-pair-feed)',
      'sand_and_knuckles:turncoat+unbreakable': 'paid by its own trigger: a blow taken on the brace (test-pair-feed)',
      'sand_and_knuckles:nowhere_man+cornered_rat': 'paid by its own trigger: a dodge (test-pair-feed; broken-builds list)',
      'sand_and_knuckles:second_skin+adrenaline_control': 'paid by its own trigger: the arrival shove, once a fight on an arrival day (C39, Steve 2026-12-28; test-sand-and-knuckles-arrival)',
    };
    const caused = [];
    const AS = G.applyStatus;
    G.applyStatus = function (t, id, o) { if (t && typeof t === 'object' && t.kind === 'monster' && o && o.by === 'p') caused.push(id); return AS.apply(this, arguments); };
    const bad = [], fed = {}, seen = [];
    try {
      for (const y of G.data.synergies) for (const t of y.triggers || []) {
        if (t.on !== 'onStatusApplied' || !t.if || t.if.targetKind !== 'foe' || t.if.status == null) continue;
        const want = [].concat(t.if.status);
        for (const set of (y.requires_any || [y.requires])) {
          const key = y.id + ':' + set.join('+'); seen.push(key);
          let hit = false;
          for (const leg of set) {
            const def = G.data.abilities.find(a => a.id === leg) || {};
            for (const act of ((def.actions || []).map(a => a.id)).concat(['strike'])) {
              if (hit) break;
              K.newRun(G);
              const v = G.state.village; v.party = [v.roster.find(i => i !== G.villagerId)];
              for (const l of set) K.giveAbility(G, l, { force: true, level: 3 });
              G.state.scholar.synergies = [y.id]; G.recomputeActiveSynergies();
              G.state.scholar.kcal = 5000;
              const m = K.fight(G, 'hushwolf', { px: 3, py: 4, mx: 4, my: 4, party: true });
              caused.length = 0;
              const R = Math.random; Math.random = () => 0.01;
              try { if (act === 'strike') G.tbPlayerStrike(m.key); else G.useAbility(leg, act, m.key); }
              finally { Math.random = R; }
              if (caused.some(c => want.includes(c))) hit = true;
            }
          }
          if (hit) fed[y.id] = true;
          if (hit && NONE_BY_DESIGN[key]) bad.push(key + ': named as dead but its parts feed it now; take it off the list');
          if (!hit && !NONE_BY_DESIGN[key]) bad.push(key + ': its parts cause none of ' + want.join('/'));
        }
      }
    } finally { G.applyStatus = AS; }
    const pairs = [...new Set(seen.map(k => k.split(':')[0]))];
    for (const id of pairs) if (!fed[id]) bad.push(id + ': no part set feeds it');
    for (const k of Object.keys(NONE_BY_DESIGN)) if (!seen.includes(k)) bad.push(k + ': named but no such part set');
    T.ok('every status-waiting pair is fed by its own parts, dead sets named', bad.length === 0, bad);
    T.ok('control: the pairs were read and fed (Sand and Knuckles, Paid to Leave among them)', pairs.length >= 4 && fed.sand_and_knuckles && fed.paid_to_leave, { pairs, fed });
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
