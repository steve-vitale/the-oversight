#!/usr/bin/env node
// test-fight-sig-verbs.js — every monster's own answer is played on the
// place screen (ledger C11; Steve: "Fighting has been neutered and all
// character or fun has been lost in the fighting").
//
// The original grid drew each signature monster's counters as buttons
// (sigCombatButtonsHTML, sigW3bCombatButtons, sigW3cCombatButtons,
// sigW4CombatButtons, sigW5CombatButtons; sigW3a/3b/3c/4/5.js). The play loop's
// fight card reads the same buttons as choices (fightChoices.js sigActions).
// This proves, from the sig files' own source, that every verb the grid
// offered is offered on the card and taken by the engine when pressed through
// Game.fightChoose: nothing bespoke is left behind on the classic grid.
//
// For each signature monster, on a few seeds, a fresh bearer meets it alone
// (scripts/lib/fight-fixture.js), carrying what the answers ask for (food,
// a tool, a poisoned meal, something alive, the audience's favour). A driver
// presses a signature choice it has not yet seen taken whenever one is open,
// and otherwise holds, with a blow now and then, so the fight's later beats
// come round.
//
// --control hides one wave's buttons from the card (sigW4CombatButtons) and
// must FAIL: the census of verbs catches a monster whose answers are gone.
//
//   node scripts/test-fight-sig-verbs.js             # 3 seeds
//   node scripts/test-fight-sig-verbs.js --seeds 6
//   node scripts/test-fight-sig-verbs.js --control   # must fail
'use strict';
const fs = require('fs');
const path = require('path');
const K = require('./godpath/lib');
const F = require('./lib/fight-fixture');

const args = process.argv.slice(2);
const arg = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const SEEDS = Math.max(1, +arg('seeds', 3));
const SEED0 = +arg('seed0', 9101);
const CONTROL = args.includes('--control');
const VERBOSE = args.includes('--verbose');
const ONLY = arg('only', null);

// Every verb the grid's signature buttons can carry, read from the source.
const JS = path.join(__dirname, '..', 'src', 'js');
function gridVerbs() {
  const out = new Set();
  const src = (f) => fs.readFileSync(path.join(JS, f), 'utf8');
  for (const m of src('sigW3a.js').matchAll(/data-sig-act="([\w-]+)"/g)) out.add(m[1]);
  for (const m of src('sigW3b.js').matchAll(/data-sigw3b="(\w+)"/g)) out.add(m[1]);
  const W3C = { 'c-funeral': 'tbPlayerFuneral', 'c-nameit': 'tbPlayerNameIt', 'c-closeeyes': 'tbPlayerCloseEyes', 'c-skipad': 'tbPlayerSkipAd', 'c-lookaway': 'tbPlayerLookAway' };
  for (const m of src('sigW3c.js').matchAll(/id="(c-[a-z]+)"/g)) if (W3C[m[1]]) out.add(W3C[m[1]]);
  // sigW4/sigW5 build their buttons through a btn(fn, label, title[, arg])
  // helper: read the verb names; the arg-carrying ones are named by HOSTS.
  const w4 = src('sigW4.js'), w4b = w4.slice(w4.indexOf('sigW4CombatButtons: function'), w4.indexOf('sigW4WireCombat: function'));
  for (const m of w4b.matchAll(/btn\((?:'(\w+)'|i === 0 \? '(\w+)' : d\.id === 'still' \? '(\w+)' : '(\w+)')/g)) for (const x of m.slice(1)) if (x) out.add(x);
  const w5 = src('sigW5.js'), w5b = w5.slice(w5.indexOf('sigW5CombatButtons() {'), w5.indexOf('sigW5WireCombat(on, rerender) {'));
  for (const m of w5b.matchAll(/btn\('(\w+)',[\s\S]*?\)\)/g)) {
    const a = /, '(\w+)'\)\)$/.exec(m[0]);
    out.add(a && /^(tbRrLeaveMessage|tbFiSacrifice|tbNnBadNote)$/.test(m[1]) ? m[1] + ':' + a[1] : m[1]);
  }
  // The feed-an-item button's title holds nested calls: it is the 'item' one.
  if (out.delete('tbFiSacrifice')) out.add('tbFiSacrifice:item');
  return out;
}

// Which monster carries which answers (the sig files' own ids).
const HOSTS = {
  gavel: ['gavel-object', 'gavel-recess', 'gavel-confess'], focus_group: ['dodge'],
  spool: ['tbSpoolExamineReel'], chorus_line: ['tbChorusDance', 'tbChorusThrowGravel'],
  terms_of_service: ['tbTosRead', 'tbTosObject', 'tbTosAccept', 'tbTosInvokeLoophole'],
  callback: ['tbPlayerFuneral', 'tbPlayerNameIt'], buffering: ['tbPlayerCloseEyes'], ad_break: ['tbPlayerSkipAd', 'tbPlayerLookAway'],
  congregation: ['tbCongAccept', 'tbCongRefuse', 'tbCongHeresy'], strike: ['tbStrikeMeet', 'tbStrikeStill', 'tbStrikeTool', 'tbStrikeScab'],
  influencer: ['tbInflOutentertain'], audit: ['tbAuditRead'], suburb: ['tbSuburbRest', 'tbSuburbLeave', 'tbSuburbAlive'],
  eulogy: ['tbEulogyContradict', 'tbEulogyRewrite'], algorithm: ['tbAlgoTank'], eater: ['tbEaterPoison'],
  cancellation: ['tbCxOffScript', 'tbCxSpendFavor'], editor: ['tbEdRetrieve', 'tbEdContradict'],
  rerun: ['tbRrLeaveMessage:rigging', 'tbRrLeaveMessage:left', 'tbRrLeaveMessage:big', 'tbRrReadMessages'],
  spoiler: ['tbSpAsk', 'tbSpCheapFulfill'], timeslot: ['tbTsOwnVenue'], nielsen: ['tbNiPlayToCamera'],
  finale: ['tbFiSacrifice:item', 'tbFiSacrifice:memory', 'tbFiSacrifice:memories'],
  network_note: ['tbNnBadNote:smaller', 'tbNnBadNote:drama', 'tbNnBadNote:adbreak', 'tbNnReadMemo'],
};
const keyOf = (id) => id.replace(/^act:sig:/, '').replace(/^(tbFiSacrifice:item):.*$/, '$1');

// What the answers ask the bearer to carry (items.json ids; the engine's own
// favour call). Given the same way to every monster.
function provision(Game) {
  const s = Game.state.scholar;
  const items = Game.data.items || [];
  const add = (id, units, more) => {
    const d = items.find(x => x.id === id) || {};
    s.inventory.push(Object.assign({ itemId: id, name: d.name || id, units: units || 1, kg: d.kg || 0.5 }, d.kcalEach ? { kcalEach: d.kcalEach } : {}, more));
  };
  // food (the strike's 2,000 kcal), gravel (the chorus's count), the eater's
  // bad meal (tainted meat, which badMeals names; the eater known, so the
  // meal is known to be bad).
  add('pemmican', 6); add('gravel', 3); add('tainted_meat', 2, { name: 'Tainted meat' });
  s.kcal = Math.max(s.kcal || 0, 6000);
  try { if (Game.apAdjustFavor) Game.apAdjustFavor(60, 'test'); } catch (e) { console.warn('[sig-verbs] favor', e.message); }
}

(async () => {
  const T = K.reporter('fight-sig-verbs' + (CONTROL ? ' (control)' : ''));
  const Game = await K.load({ seed: SEED0 });
  if (CONTROL) Game.sigW4CombatButtons = () => '';
  const verbs = gridVerbs();
  const hosted = new Set([].concat(...Object.values(HOSTS)));
  const unhosted = [...verbs].filter(v => !hosted.has(v));
  T.ok('every grid signature verb is mapped to its monster here', unhosted.length === 0 && verbs.size >= 50, `unmapped: ${unhosted.join(', ')} (${verbs.size} read)`);

  const offered = {}, taken = {}, refused = {};
  let fights = 0, errors = 0;
  const floor = { away: 0, offered: 0 };
  for (const [mid, want] of Object.entries(HOSTS)) {
    if (ONLY && !ONLY.split(',').includes(mid)) continue;
    for (let k = 0; k < SEEDS; k++) {
      for (const known of [true, false]) {
        // A titan or a march piece (the Nielsen, the Finale) is met with its muster.
        let mf = F.meet(Game, mid, { i: k, known, hp: 2000, late: true });
        if (!mf) { try { mf = F.meetTitan(Game, mid, { i: k, known }); } catch (e) { console.warn('[sig-verbs] titan ' + mid, e.message); } }
        if (!mf) continue;
        provision(Game);
        fights++;
        const f0 = Game.tbfight;
        let g = 0;
        while (Game.tbfight === f0 && !f0.over && g++ < 160 && !Game.over) {
          if (!Game.tbIsPlayerTurn()) { Game.tbAdvance(); continue; }
          const s = Game.state.scholar, p = Game.tbFighter('p');
          if (p) p.hp = Math.max(p.hp, 400); // the fight runs long enough to meet every answer
          s.kcal = Math.max(s.kcal || 0, 4000);
          let v;
          try { v = Game.fightChoices(); } catch (e) { errors++; console.warn('[sig-verbs] choices', e.message); break; }
          const all = (v.choices || []).concat(...(v.choices || []).map(c => c.options || []));
          // The Editor's floor holds what it cut and you stand away from it
          // with steps left and a free step toward it: the card offers the way.
          const fl = f0.edFloor;
          const cb = (x, y) => Math.max(Math.abs(fl.x - x), Math.abs(fl.y - y));
          // A free square one step off and nearer the floor, walkable in that one
          // step (none when the Editor or the brush stands round it): then
          // there is a way to offer.
          const nearer = () => { const d = Game.genDetail(Game.map.px, Game.map.py), gm = Game.tbGridMax();
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const x = p.mx + dx, y = p.my + dy;
              if (x < 0 || y < 0 || x > gm || y > gm || cb(x, y) >= cb(p.mx, p.my) || Game.cellProps(d[y] && d[y][x]).blocks || Game.tbBlocked(x, y) || Game.tbTerrainCost(x, y) > p.moveLeft) continue;
              const way = Game.findPath(p.mx, p.my, x, y); if (way && way.length === 1) return true; }
            return false; };
          if (fl && (f0.edFloorItems || []).length && p && (p.moveLeft || 0) > 0 && cb(p.mx, p.my) > 1 && nearer()) {
            floor.away++;
            if (all.some(c => c.id === 'move:floor')) floor.offered++;
            else if (VERBOSE) console.log('  no floor move', JSON.stringify({ fl, at: [p.mx, p.my], mons: f0.fighters.filter(x => x.alive && x.kind === 'monster').map(x => [x.mx, x.my, Game.fighterSize(x)]), left: p.moveLeft, acted: p.acted, moves: all.filter(c => c.group === 'move').map(c => c.id + '>' + c.dest) }));
          }
          for (const c of all) if (/^act:sig:/.test(c.id)) (offered[keyOf(c.id)] = offered[keyOf(c.id)] || new Set()).add(mid);
          // Press an answer not yet seen taken; the feed choice carries its options.
          const fresh = all.filter(c => /^act:sig:/.test(c.id) && c.ok !== false && !c.options && !taken[keyOf(c.id)] && !(refused[mid + ':' + keyOf(c.id)] > 2));
          // An answer given only from a place (the Editor's floor): walk there.
          const there = all.find(c => /^act:sig:/.test(c.id) && c.ok === false && !taken[keyOf(c.id)]) && all.find(c => c.id === 'move:floor');
          if (there && !fresh.length) { Game.fightChoose(there.id); if (VERBOSE) console.log(`  ${mid} r${f0.round} ${there.id}`); }
          // With none fresh, an answer already taken is pressed again every other
          // turn: some open the next (read the terms enough and §0 shows). Not
          // the spoiler's question: its answer replaces the prophecy with a
          // blink, so a prophecy to fulfil cheaply would never stand.
          const again = all.filter(c => /^act:sig:/.test(c.id) && c.id !== 'act:sig:tbSpAsk' && c.ok !== false && !c.options && !(refused[mid + ':' + keyOf(c.id)] > 2));
          const pick = fresh[(g + fights) % Math.max(1, fresh.length)] || (g % 2 ? again[g % Math.max(1, again.length)] : null);
          if (pick) {
            const r = Game.fightChoose(pick.id);
            if (r.ok) (taken[keyOf(pick.id)] = taken[keyOf(pick.id)] || new Set()).add(mid);
            else refused[mid + ':' + keyOf(pick.id)] = (refused[mid + ':' + keyOf(pick.id)] || 0) + 1;
            if (VERBOSE) console.log(`  ${mid} r${f0.round} ${pick.id} -> ${r.ok ? 'taken' : 'refused: ' + r.why}`);
            if (r.ok) continue;
          }
          // Otherwise keep the fight going so its later beats come round: a
          // blow now and then (some answers need it hurt or angry), else hold.
          const strike = (v.choices || []).find(c => /^act:strike:/.test(c.id));
          const r = strike && f0.round % 3 === 0 ? Game.fightChoose(strike.id) : Game.fightChoose('end:hold');
          if (!r.ok && Game.tbfight === f0 && !f0.over && Game.tbIsPlayerTurn()) Game.tbPlayerWait();
        }
        if (VERBOSE) console.log((Game.log || []).slice(-6).map(e => '     | ' + String((e && e.text) || e)).join('\n'));
        if (VERBOSE) console.log(`  ${mid} known=${known} ended r${f0.round} over=${f0.over} result=${f0.result || ''} g=${g}`);
        if (Game.tbfight && !Game.tbfight.over) { try { Game.tbEnd && Game.tbEnd('test'); } catch (e) { console.warn('[sig-verbs] end', e.message); } Game.tbfight = null; }
        if (want.every(w => taken[w])) break;
      }
      if (want.every(w => taken[w])) break;
    }
  }
  const never = [...verbs].filter(v => !offered[v]);
  const notTaken = [...verbs].filter(v => offered[v] && !taken[v]);
  console.log(`  ${fights} fights; ${verbs.size} grid verbs; offered ${Object.keys(offered).length}, taken ${Object.keys(taken).length}`);
  T.ok('every signature verb the grid offered is offered on the place screen\'s card', never.length === 0, 'never offered: ' + never.join(', '));
  T.ok('every one offered is taken by the engine when pressed from the card', notTaken.length === 0, 'offered, never taken: ' + notTaken.join(', '));
  T.ok(`away from the Editor's floor with steps left, the card walks you to it (${floor.offered}/${floor.away} turns)`, floor.away > 0 && floor.offered === floor.away);
  T.ok('no errors while playing', errors === 0, errors + ' errors');
  T.done();
})().catch(e => { console.error(e); process.exit(1); });
