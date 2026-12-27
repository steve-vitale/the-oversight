#!/usr/bin/env node
// EVERY AIM CAN BE PRESSED (2026-12-25). The phone's fight list stopped at the
// first three foes an ability could take and the first three things to say:
// against five, 42 turns in 48 had somebody you could not choose, and Lie,
// Bribe and Taunt could never be pressed at all.
//
// Late kits from real runs (scripts/lib/late-kits.json) meet one foe, three,
// five, and an uprising of four. The screen itself is walked: its own render()
// draws into a stand-in page, and every button on it, under More and inside
// each "which?" is found by pressing. That set is compared with what the
// engine says is legal. Also:
//   - one row per act, and one aim alone acts at once, with no question;
//   - no two rows of a question read the same;
//   - opening, reading and leaving a question changes nothing and draws no dice;
//   - an aim past the third reaches the engine as that aim.
// --all walks every kit (a minute). --control cuts the list at three again and must FAIL.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const K = require('./lib.js');
// Every fourth kit and each that holds Blink; all 48 with --all.
const KITS = require('../lib/late-kits.json').kits.filter((k, i) => i % 4 === 0 || k.includes('blink') || process.argv.includes('--all'));
const CONTROL = process.argv.includes('--control');
const seedArg = process.argv.indexOf('--seed');
(async () => {
  const G = await K.load({ seed: seedArg > 0 ? +process.argv[seedArg + 1] : 5 });
  const S = globalThis.Scattering;
  const { ok: _ok, done } = K.reporter('fight-every-aim' + (CONTROL ? ' (control)' : ''));
  const ok = (c, l, x) => _ok(l, !!c, x && JSON.stringify(x).slice(0, 600));

  // ---- a stand-in page: just enough for the fight screen to draw and be pressed
  const un = (t) => String(t).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const root = {
    set innerHTML(h) { this.html = h; this.btns = []; this.back = this.more = null; const re = /<button([^>]*)>([\s\S]*?)<\/button>/g; let m;
      while ((m = re.exec(h))) { const id = /data-pl-fc="([^"]*)"/.exec(m[1]); const b = { text: un(m[2]), off: /\sdisabled/.test(m[1]), dataset: {} };
        if (id) { b.dataset.plFc = un(id[1]); this.btns.push(b); } else if (/data-pl-fcback/.test(m[1])) this.back = b; else if (/data-pl-fcmore/.test(m[1])) this.more = b; } },
    querySelectorAll(q) { return q === '[data-pl-fc]' ? this.btns : []; },
    querySelector(q) { return q === '[data-pl-fcback]' ? this.back : q === '[data-pl-fcmore]' ? this.more : q === '.pl-fc-pick, .pl-fc-more' && this.back ? this.box : q === '.pl-fc-more' && /pl-fc-more"/.test(this.html) ? this.long : q === '[data-pl="below"]' && this.back ? {} : null; },
    long: { offsetHeight: 0, style: {} },
    box: { scrollHeight: 0, clientHeight: 0, scrollTop: 0, classList: { toggle() {} } },
  };
  const page = { document: { createElement: () => ({}), head: { appendChild() {} }, documentElement: { scrollHeight: 0 } }, window: { innerHeight: 844, innerWidth: 390 }, localStorage: { getItem: () => null } };
  const had = {};
  let worn = 0; // drawing happens inside a press
  const dress = (on) => { if (on ? worn++ : --worn) return; for (const k of Object.keys(page)) { if (on) { had[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: page[k], configurable: true, writable: true }); } else if (had[k]) Object.defineProperty(globalThis, k, had[k]); else delete globalThis[k]; } };
  dress(true);
  vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../../src/js/playloop-fight.js'), 'utf8'));
  dress(false);
  if (CONTROL) {
    const real = G.fightChoices;
    G.fightChoices = function () { const v = real.apply(this, arguments), n = {}; v.choices = v.choices.filter(c => { const k = c.fold && c.fold.key; if (!k) return true; n[k] = (n[k] || 0) + 1; return n[k] <= 3; }); v.ground = []; return v; };
  }
  const had0 = S.ui; S.ui = Object.assign({}, had0 || {}, { rerender: () => draw() });
  const draw = () => { dress(true); try { S.PlayLoopFight.render(root, {}, null); } finally { dress(false); } };
  const press = (b) => { dress(true); try { b.onclick({ preventDefault() {} }); } finally { dress(false); } };
  // Everything pressable from the screen as it stands: up front, under More,
  // and inside every question on either.
  const asks = (b) => /^fold:/.test(b.dataset.plFc) || (G.fightChoices().choices.find(c => c.id === b.dataset.plFc) || {}).options;
  function walk() {
    const got = new Set(), panels = [], lists = [];
    draw();
    for (const side of [0, 1]) {
      if (side) { if (!root.more) break; press(root.more); }
      const here = root.btns.slice(); lists.push(here);
      for (const b of here) {
        if (b.off) continue;
        if (!asks(b)) { got.add(b.dataset.plFc); continue; }
        press(root.btns.find(x => x.dataset.plFc === b.dataset.plFc));
        panels.push({ id: b.dataset.plFc, row: b.text, rows: root.btns.slice(), html: root.html, way: !!root.back });
        for (const o of root.btns) if (!o.off) got.add(o.dataset.plFc);
        press(root.back);
      }
    }
    if (root.more && /Fewer/.test(root.more.text)) press(root.more);
    return { got, panels, lists };
  }

  function stage(kit, kind) {
    G.over = false; G.won = false; G.tbfight = null; K.newRun(G);
    const s = G.state.scholar, v = G.state.village;
    s.day = 80; s.health = 70; s.kcal = 6000; s.abilities = []; G.state.systemArrived = true; s.integration = 100;
    for (const id of kit) try { K.giveAbility(G, id, { force: true, level: 2 }); } catch (e) { /* a gift the kit cannot hold twice */ }
    if (kind === 'uprising') { G.justiceState().stage = 4; G.startVillageUprising('x'); }
    else {
      const mf = K.fight(G, 'bulldozer', { hp: 70, party: true }), f = G.tbfight, n = { one: 1, three: 3, five: 5 }[kind];
      for (let i = 1; i < n; i++) { const c = Object.assign({}, mf, { key: 'x' + i, mx: [5, 6, 7, 5][i - 1], my: [2, 5, 6, 6][i - 1] }); f.fighters.push(c); f.order.push(c.key); }
      if (n > 1) v.roster.filter(x => x !== G.villagerId).slice(0, 3).forEach((id, i) => { f.fighters.push({ key: 'v' + i, kind: 'villager', villagerId: id, name: 'V' + i, hp: 60, maxHp: 100, alive: true, mx: 1, my: 3 + i, speed: 3 }); f.order.push('v' + i); });
    }
    const f = G.tbfight; f.turnIdx = f.order.indexOf('p'); G.tbFighter('p').acted = false; f.round = 3;
    return f;
  }
  // What the engine would accept now, asked of the engine and not the list.
  function legal(f) {
    const out = new Set(), p = G.tbFighter('p'), foes = f.fighters.filter(x => (x.kind === 'monster' || x.kind === 'hostile') && x.alive && !x.fled);
    for (const a of G.activatableAbilities().filter(x => x && x.combat && x.actionId && x.available)) {
      const id = `act:ability:${a.abilityId}.${a.actionId}`, t = G.abilityTargetChoices(a.abilityId, a.actionId);
      if (id === 'act:ability:war_cry.bellow') continue; // its own row, act:warcry
      if (t.type === 'none' || t.type === 'self') out.add(id); else for (const c of t.choices) out.add(id + ':' + c.key);
    }
    for (const h of foes.filter(x => x.kind === 'hostile')) for (const t of G.tbTalkTactics()) out.add(`act:talk:${h.key}:${t.id}`);
    const reach = G.equippedWeapon().range || 1;
    for (const m of foes) if (G.fighterDistTo(m, p.mx, p.my) <= reach) out.add('act:strike:' + m.key);
    return out;
  }
  const print = () => JSON.stringify([G.tbfight, G.state.scholar, G.state.village], (k, v) => (v instanceof Set ? [...v] : v));

  const lost = {}, twins = [], moved = [], split = [], alone = [], noway = [];
  let far = 0, spots = 0, turns = 0, aims = 0, past = 0, longest = 0, dice = 0;
  for (const kit of KITS) for (const kind of ['one', 'three', 'five', 'uprising']) {
    const f = stage(kit, kind); turns++;
    const want = legal(f), r0 = Math.random, was = print();
    Math.random = function () { dice++; return r0(); };
    let w; try { w = walk(); } finally { Math.random = r0; }
    if (print() !== was) moved.push(kind);
    aims += want.size;
    for (const id of want) if (!w.got.has(id)) { const k = kind + ' ' + id.split(':').slice(0, 3).join(':'); lost[k] = (lost[k] || 0) + 1; }
    if ([...w.got].filter(x => /^move:close:/.test(x)).length > 3) far++;
    for (const q of w.panels) {
      if (/blink/.test(q.id)) spots = Math.max(spots, q.rows.length);
      if (/^fold:/.test(q.id)) { past += Math.max(0, q.rows.length - 3); longest = Math.max(longest, q.rows.length); if (q.rows.length < 2) alone.push(q.id); }
      if (!q.way) noway.push(q.id);
      // Read with its heading, as it stands on the screen.
      const seen = {}; let head = '';
      for (const m of q.html.matchAll(/<p class="pl-fc-head">([\s\S]*?)<\/p>|<button[^>]*data-pl-fc="[^"]*"[^>]*>([\s\S]*?)<\/button>/g)) { if (m[1] != null) { head = un(m[1]); if (seen['h' + head]) twins.push(head); seen['h' + head] = 1; } else { const t = head + '|' + un(m[2]); if (seen[t]) twins.push(q.id + ' ' + t); seen[t] = 1; } }
    }
    for (const l of w.lists) { const per = {}; for (const b of l) { const id = b.dataset.plFc.replace(/^fold:/, ''), k = /^act:ability:/.test(id) ? id.split(':').slice(0, 3).join(':') : /^act:talk/.test(id) ? 'act:talk' : null; if (k) per[k] = (per[k] || 0) + 1; } for (const k in per) if (per[k] > 1) split.push(kind + ' ' + k); }
  }
  ok(turns === KITS.length * 4 && aims > KITS.length * 40, 'enough turns and legal aims to mean something', { turns, aims });
  ok(!Object.keys(lost).length, 'every aim the engine allows can be pressed on the screen', lost);
  ok(past > KITS.length * 8, 'questions of more than three were really asked', { past, longest });
  ok(far > 0, 'the fourth and fifth of them can be closed in on', far);
  ok(spots > 20, 'Blink offers all its ground', spots);
  ok(!split.length, 'one act is one row', [...new Set(split)]);
  ok(!alone.length, 'one aim alone is never asked about', alone);
  ok(!twins.length, 'no two rows of a question read the same', [...new Set(twins)].slice(0, 6));
  ok(!noway.length, 'every question has a way back', noway);
  ok(!moved.length && dice === 0, 'opening, reading and leaving them all changes nothing and draws no dice', { moved: moved.length, dice });

  // A press past the third is that one and no other; one foe alone is struck at once.
  const spy = (name, fn) => { const real = G[name], calls = []; G[name] = function (...a) { calls.push(a); return true; }; try { fn(); } finally { G[name] = real; } return calls; };
  let kit = null, f = null, w = null, q = null;
  for (const k of KITS) { f = stage(k, 'five'); w = walk(); q = w.panels.find(x => /^fold:act:ability:/.test(x.id) && x.rows.length >= 5 && !/blink/.test(x.id)); if (q) { kit = k; break; } }
  const into = (id) => { draw(); let b = root.btns.find(x => x.dataset.plFc === id); if (!b) { press(root.more); b = root.btns.find(x => x.dataset.plFc === id); } press(b); };
  if (q) {
    const calls = spy('useAbility', () => { into(q.id); press(root.btns[4]); }), id = q.rows[4].dataset.plFc.split(':');
    ok(calls.length === 1 && calls[0][2] === id[3] && `${calls[0][0]}.${calls[0][1]}` === id[2], 'the fifth aim reaches the engine as the fifth', { calls, id });
    f = stage(kit, 'one'); draw(); const act = id.slice(0, 3).join(':'); w = walk();
    ok(!w.panels.some(x => x.id === 'fold:' + act), 'against one foe the same act asks nothing', act);
  } else ok(false, 'a kit with an act five could take');
  // The list can move under a finger. Down on one answer and up on another is
  // no answer; down and up on the same one is, however the finger drifted.
  if (kit) {
    f = stage(kit, 'five'); into(q.id);
    const finger = (a, b) => spy('useAbility', () => { root.box.onpointerdown({ target: { closest: () => root.btns[a] } }); dress(true); try { root.btns[b].onclick({ preventDefault() {}, detail: 1 }); } finally { dress(false); } });
    const was = print(), crossed = finger(1, 3);
    ok(!crossed.length && print() === was && root.back, 'a press that ends on another answer does nothing and spends nothing', crossed);
    ok(finger(1, 1).length === 1, 'and one that ends where it began is taken');
  }
  // What differs from foe to foe is said of each foe, inside the question.
  f = stage(['intimidating_presence'], 'five'); G.tbFighter('x2').fearless = true;
  const eyes = walk().panels.find(x => /stare_down/.test(x.id));
  const says = eyes ? eyes.rows.map(b => [b.dataset.plFc.split(':')[3], b.text]) : [];
  ok(says.length === 5 && says.every(([k, t]) => (k === 'x2' ? /It will not go/.test(t) : /(Very likely|Likely|An even chance|A poor chance) it backs off/.test(t))), 'Stare Down says of each of them how it would go', says);
  f = stage([], 'uprising'); draw();
  const said = spy('tbPlayerTalk', () => { into('fold:act:talk'); press(root.btns[root.btns.length - 1]); });
  ok(said.length === 1 && said[0][1] === 'taunt' && f.fighters.filter(x => x.kind === 'hostile').pop().key === said[0][0], 'the last word to the last of them is said to them', said);
  // The list under More takes the room the screen has left, never more.
  const se = page.document.documentElement;
  const openMore = (tall, over) => { f = stage(['intimidating_presence', 'pocket_sand', 'war_cry'], 'five'); draw(); root.long = { offsetHeight: tall, style: {} }; se.scrollHeight = 844 + over; press(root.more); const h = root.long.style.maxHeight; press(root.more); se.scrollHeight = 0; return h; };
  ok(openMore(429, 168) === '261px', 'More choices gives up what would run past the screen', openMore(429, 168));
  ok(openMore(300, 0) === undefined, 'and keeps its whole height when it fits', openMore(300, 0));
  ok(openMore(300, 290) === '84px', 'and never shows less than one choice', openMore(300, 290));
  console.log(`turns ${turns}, legal aims ${aims}, unreachable ${Object.values(lost).reduce((a, b) => a + b, 0)}, longest question ${longest}`);
  S.ui = had0;
  done();
})().catch(e => { console.error(e); process.exit(1); });
