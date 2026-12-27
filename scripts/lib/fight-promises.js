// Every promise a fight button can make, and whether it is read whole.
//
// WHY: on the phone a promise stands in a narrow column beside its label. One
// that ran past three lines lost its end, and with it what the choice does
// (w14 2026-12-25: "They would sooner fight on." was never seen).
//
// collect(G) -> [{ id, label, promise, row, from }]: real fights with every monster and
//   titan piece, before and after its trick is known, played on by the choice
//   bot; the signature buttons' own hints from the source; and the asks with
//   the longest names the game gives.
// lines(text, px) -> how many lines it takes at 13px in a column px wide.
// cut(choice) -> null, or why the phone would not show all of it.
'use strict';
const fs = require('fs'), path = require('path');
const F = require('./fight-fixture'), FB = require('./fight-choice-bot'), JS = path.join(__dirname, '../../src/js');
// Widths at 13px as Chromium draws them on Windows (Segoe UI). A phone's own
// letters are a little wider or narrower: SPARE keeps a few pixels free.
const W = { d: 7.01, ' ': 3.56, '!': 3.69, '"': 5.1, '%': 10.64, '&': 10.4, "'": 2.99, '(': 3.92, ')': 3.92, '+': 8.89, ',': 2.82, '-': 5.2, '.': 2.82, '/': 5.07, ':': 2.82, ';': 2.82, '?': 5.83, A: 8.39, B: 7.45, C: 8.05, D: 9.12, E: 6.58, F: 6.35, G: 8.92, H: 9.23, I: 3.46, J: 4.64, K: 7.54, L: 6.12, M: 11.67, N: 9.72, O: 9.8, P: 7.28, Q: 9.8, R: 7.78, S: 6.91, T: 6.81, U: 8.93, V: 8.07, W: 12.14, X: 7.67, Y: 7.19, Z: 7.41, a: 6.61, b: 7.64, c: 6, e: 6.8, f: 4.07, g: 7.66, h: 7.36, i: 3.15, j: 3.15, k: 6.46, l: 3.15, m: 11.2, n: 7.36, o: 7.62, p: 7.64, q: 7.66, r: 4.52, s: 5.52, t: 4.41, u: 7.36, v: 6.23, w: 9.39, x: 5.97, y: 6.29, z: 5.88, '·': 2.82, '’': 2.98, '—': 13, '…': 9.53 };
W.D = 9.12;
const wide = t => [...t].reduce((a, ch) => a + (/\d/.test(ch) ? 7.01 : ch === 'd' ? 7.66 : W[ch] || 13), 0);
// px at 390 wide: the column beside a label; the label's own; the two buttons
// under the list, and the running one when what it leaves is read whole.
const LIST = 143, LABEL = 163, ROW = 139, WIDE = 173, SPARE = 4;
const whole = c => c.group === 'escape' && c.promise.length > 45; // pl-fc-leaves: never cut
const count = c => lines(c.promise, (whole(c) ? WIDE : c.row ? ROW : LIST) - SPARE);
// null when it is read whole, else why not.
function cut(c) {
  const n = count(c), max = whole(c) ? 7 : c.row ? 2 : 3;
  if (n > max) return `${n} lines, room for ${max}`;
  const k = c.known ? lines(c.known, LABEL - SPARE) : 0;
  return k > 3 ? `what you know takes ${k} lines, room for 3` : null;
}
function lines(text, px) {
  let n = 1, at = 0;
  for (const w of String(text).split(/(?<=[-—])|\s+/).filter(Boolean)) {
    const b = wide(w), gap = at ? W[' '] : 0;
    if (at && at + gap + b > px) { n++; at = b; } else at += gap + b;
  }
  return n;
}
const TALK = ['peacemaker', 'intimidating_presence'];
const long = (list) => String((list || []).slice().sort((a, b) => b.length - a.length)[0] || '');
function collect(G, only) {
  const got = new Map(); let from = '';
  const real = G.fightChoices; let shown = null;
  G.fightChoices = function () {
    const v = real.apply(this, arguments);
    const put = (c, promise) => { if (promise) { const key = c.group + '|' + promise; if (!got.has(key)) got.set(key, { id: c.id, label: c.label, promise, known: c.known, row: c.group === 'escape' || c.group === 'end', group: c.group, from }); } };
    for (const c of (v && v.choices) || []) { put(c, c.promise); if (c.ask) put(c, c.ask.promise); }
    return v;
  };
  try {
    // The longest first name anybody here can have.
    const names = []; JSON.stringify(G.data.characterGen || {}, (k, v) => { if (k === 'firstNames') names.push(...v); return v; });
    const name = long(names); shown = G.displayName;
    if (!name) throw Error('no first names to try');
    G.displayName = () => name + ' Reyes';
    const kinds = G.data.monsters.filter(m => !only || only.includes(m.id));
    for (const m of kinds) for (const known of [false, true]) {
      from = m.id + (known ? ', known' : '');
      const titan = !!(m.campaignOnly || (G.isTitan && G.isTitan(m.id)));
      let mf = null;
      try { mf = titan ? F.meetTitan(G, m.id, { known, late: true }) : F.meet(G, m.id, { known, late: true, party: 3 }); } catch (e) { continue; }
      if (!mf) continue;
      // They came as your party: one told once to stand fast, one badly hurt.
      const with_ = G.tbfight.fighters.filter(x => x.kind === 'villager');
      G.state.village.party = with_.map(x => x.villagerId);
      if (with_[0]) with_[0].told = { hold: true };
      if (with_[1]) with_[1].hp = Math.max(1, Math.round(with_[1].maxHp * 0.3));
      const st = FB.state({ committed: true }), f = G.tbfight, stop = known ? 8 : 3;
      const wait = G.tbIsPlayerTurn; // the bot plays until this round, then the fight is dropped
      G.tbIsPlayerTurn = function () { if (f.round > stop && !f.over) f.over = true; return wait.apply(this, arguments); };
      try { FB.drive(G, st); } finally { G.tbIsPlayerTurn = wait; }
      G.tbfight = null;
    }
    // Walk In and Stare Down, which only their holders have: every way they say who goes and how likely.
    const mod = G.modTarget, had = G.hasAbility;
    if (!only) for (const way of ['pair', 'lone', 'lingers', 'elder', 'one of two', 'march']) for (const bonus of [0, 5, 60]) {
      from = 'walk in, ' + way;
      try { if (way === 'march') F.meetTitan(G, 'finale_crew', { known: true, late: true }); else F.meet(G, 'bulldozer', { known: true, late: true }); } catch (e) { continue; }
      const f = G.tbfight, beasts = f.fighters.filter(x => x.kind === 'monster'), have = G.state.scholar.abilities;
      if (way === 'march') for (const m of beasts) if (G.tbUnmoved(m)) { m.alive = false; m.hp = 0; }
      if (way === 'pair' || way === 'one of two') { const m = Object.assign({}, beasts[0], { key: 'm_9' }); f.fighters.push(m); f.order.push('m_9'); }
      if (way === 'lingers') f.worldOrigin = { id: beasts[0].monsterId, lingering: true };
      if (way === 'elder' || way === 'one of two') beasts[0].elderCalm = true;
      G.state.scholar.abilities = (have || []).filter(x => !TALK.includes(x.id || x)).concat(TALK.map(id => ({ id, level: 1 })));
      G.hasAbility = function (id) { return TALK.includes(id) || had.apply(this, arguments); };
      G.modTarget = function (k) { return k === 'drama.resolve_bonus' ? bonus : k === 'social.intimidate' ? [0, 0.1, 0.45][[0, 5, 60].indexOf(bonus)] : mod.apply(this, arguments); };
      const p = G.tbFighter('p'); p.acted = false; f.turnIdx = f.order.indexOf('p');
      try { G.fightChoices(); } finally { G.modTarget = mod; G.hasAbility = had; G.state.scholar.abilities = have; G.tbfight = null; }
    }
    // Leaving the Finale's crew with two of the three badly hurt and in reach, laden: the longest way out there is.
    if (!only) for (const known of [false, true]) for (const down of [0, 1, 2]) {
      from = 'the crew, two left' + (known ? ', known' : '');
      F.meetTitan(G, 'finale_crew', { known, late: true });
      const f = G.tbfight, p = G.tbFighter('p'), crew = f.fighters.filter(x => x.kind === 'monster');
      if (known) for (const m of crew) G.ensureMonsterEntry(m.mdef.id).stage = 'slain';
      crew.forEach((m, i) => { if (i === down) { m.alive = false; m.hp = 0; } else m.hp = Math.max(1, Math.floor(m.maxHp * 0.2)); });
      const [a, b] = crew.filter((m, i) => i !== down);
      Object.assign(p, { mx: 5, my: 5, acted: false }); a.mx = 6; a.my = 5; b.mx = 4; b.my = 6;
      for (let i = 0; i < 9; i++) G.state.scholar.inventory.push({ itemId: 'stone', name: 'Stone', units: 1, kg: 2.6 });
      f.turnIdx = f.order.indexOf('p');
      try { G.fightChoices(); } finally { G.tbfight = null; }
    }
  } finally { G.fightChoices = real; if (shown) G.displayName = shown; }
  // A signature's hint is its button's title, whichever fight brings it out.
  if (!only) for (const file of fs.readdirSync(JS).filter(x => /^(sigW|finale-campaign|network-campaign|game)/.test(x) && /\.js$/.test(x))) {
    const s = fs.readFileSync(path.join(JS, file), 'utf8');
    for (const m of s.matchAll(/<button[^>]*?(?:data-sig|data-finale|c-funeral|c-nameit|c-closeeyes|c-skipad|c-lookaway)[^>]*?title="([^"]+)"/g)) {
      const t = m[1].replace(/\\'/g, "'").replace(/\\u([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
      if (!/['+]\s*$|^'/.test(t) && !got.has('act|' + t)) got.set('act|' + t, { id: 'act:sig', label: '', promise: t, group: 'act', from: file });
    }
    for (const m of s.matchAll(/\bbtn\('(\w+)', *'(?:\\'|[^'])*', *'((?:\\'|[^'])*)' *[,)]/g)) {
      const t = m[2].replace(/\\'/g, "'").replace(/\\u([0-9a-f]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
      if (!got.has('act|' + t)) got.set('act|' + t, { id: 'act:sig:' + m[1], label: '', promise: t, group: 'act', from: file });
    }
  }
  return [...got.values()];
}
module.exports = { collect, lines, count, cut };
