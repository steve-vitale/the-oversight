#!/usr/bin/env node
'use strict';
// fun-tedium.js: the tedium meter and novelty (docs/EVALUATION.md, "Fun or
// tedious", tool 3; Steve 2027-01-01 chose "Tedium meter + novelty": "the
// tedium meter counts taps per change, repeated routines and repeated text,
// and novelty is when new content stops appearing"). It tests "Decisions,
// not chores" and "One mobile screen" from the press side.
//
// Two sources:
//   harness  one seeded run per process with the policy as it plays. Every
//            press the policy makes (the play loop's screen presses and the
//            engine verbs the fun laws count) is recorded with whether the
//            game moved (a compact key of the clock, the place, the body,
//            the pack, the pantry, the people and the telemetry stream) and
//            whether it said anything (Game.say / sysSay text, captured in
//            place of the harness's silent stubs; the text is what the game
//            already built, so nothing new is computed). Per day: presses,
//            presses per change, dead presses (nothing moved, nothing said),
//            repeated press routines (3-grams and whole days seen before),
//            repeated lines. Novelty per day: first-seen creatures, events,
//            places, items, people, knowledge and lines of text, and the day
//            each dries up.
//   browser  the tile-day browser driver's log.json (scripts/tile-day-browser.js,
//            trusted touch): taps per stage that moved the game, dead taps,
//            repeated messages. It is one scripted day, so it prices the
//            screen's taps for a fixed route; it cannot say what a player
//            would choose.
//
//   node scripts/fun-tedium.js run --seed N --policy playloop --days 30 --out DIR [--root R] [--tag T]
//   node scripts/fun-tedium.js panel --seeds a-b --policies playloop,capable --roots lead=.,cand=R --days 30 --par 6 --out DIR
//   node scripts/fun-tedium.js analyze DIR [--json F]
//   node scripts/fun-tedium.js browser <tile-day out dir or log.json> [...]
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const crypto = require('crypto');
const FT = require('./lib/fun-tools');
const HERE = path.resolve(__dirname, '..');
const warn = (where, e) => console.warn('[fun-tedium] ' + where + ': ' + (e && e.message || e));

// The presses: the fun laws' list (fun-probe.js PRESSES, STATE_PRESSES,
// OPEN_PRESSES, ACTIONS), by name, so one observer serves every root.
const PRESS_FNS = ['journeyStart', 'journeyStay', 'standoffStrike', 'standoffWalkOut', 'standoffMove', 'fightChoose', 'areaDo', 'fieldDo', 'counterDo', 'gardenDo', 'havenGatherDo', 'landmarkAct', 'heldAct', 'feedIt', 'havenAnswer',
  'chooseAbility', 'keepAbilities', 'contestChoose',
  'tbPlayerStrike', 'tbPlayerMove', 'tbPlayerWait', 'tbPlayerShout', 'tbPlayerOfferFood', 'useAbility', 'activateAbility', 'standGround', 'convoTurn', 'havenTalkReply', 'talkTo', 'havenPersonDo', 'chooseTableOption',
  'journeyWalk', 'journeyEnd', 'fireEvening', 'clearBlockage', 'startCombat', 'eat', 'drinkWater', 'villageCardAction', 'placeSkillDo', 'fieldStoreDo', 'havenTalkEnd', 'eatOne', 'cookFood', 'takeFromPantry', 'takeFromPantryBulk', 'donateToPantry', 'stockPantry',
  'fillWater', 'boilWater', 'treatDisease', 'treatVillager', 'useMedicine', 'tendVillager', 'setTrap', 'craft', 'makePlot', 'sowPlot', 'readBook', 'sortBag', 'endConvo', 'askAbout', 'teachPlant', 'teachVillager', 'assignTask', 'proposeTrade', 'travelTo', 'pathStep', 'beginPathWalk',
  'hostFeast', 'corpseTakeItem', 'corpseLootAll', 'rallyVillage', 'doAction'];
// the argument that names what was pressed (the verb, the label, the id)
const VERB_ARG = { counterDo: 0, fieldDo: 0, areaDo: 2, doAction: 0, villageCardAction: 0, fieldStoreDo: 0, placeSkillDo: 0, havenGatherDo: 0, landmarkAct: 1, heldAct: 1, feedIt: 1, fightChoose: 0, havenPersonDo: 1, assignTask: 1, havenAnswer: 1, gardenDo: 0, journeyStart: 0 };
const verbKind = (v) => (v == null ? '' : String(typeof v === 'object' ? (v.kind || v.id || v.verb || '') : v).toLowerCase().replace(/[:|].*$/, '').replace(/[_ -]?\d+$/, '').slice(0, 40));
const normLine = (t) => String(t || '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().slice(0, 200);

// stateKey(G): what a press can move, compactly.
function stateKey(G, said) {
  const S = G.state || {}, s = S.scholar || {}, v = S.village || {}, j = S.journey || null;
  const inv = s.inventory || [], pan = v.pantry || [];
  return [s.day, s.dayTicks, G.dayPart, G.map && G.map.px, G.map && G.map.py, s.mx, s.my, Math.round(s.kcal || 0), Math.round(s.hydration || 0), Math.round(s.health || 0),
    inv.length, inv.reduce((t, i) => t + ((i && i.units) || 0), 0), pan.length, Math.round(pan.reduce((t, i) => t + ((i && i.kcalEach) || 0) * ((i && i.units) || 1), 0)),
    (v.roster || []).length, j ? (j.kind + ':' + j.at) : '-', !!s.insideHaven, (S.telemetry || []).length, !!G.tbfight, !!G.pendingEncounter, (s.abilities || []).length, said].join('|');
}
// What is new: keys by group.
function seenNow(G) {
  const S = G.state || {}, s = S.scholar || {}, v = S.village || {}, C = S.codex || {};
  const out = { creature: [], event: [], place: [], item: [], person: [], knowledge: [] };
  for (const k of Object.keys(C.animals || {})) out.creature.push('animal:' + k);
  for (const k of Object.keys(C.monsters || {})) out.creature.push('monster:' + k);
  if (s.animal && s.animal.id) out.creature.push('animal:' + s.animal.id);
  if (G.pendingMonsterId) out.creature.push('monster:' + G.pendingMonsterId);
  for (const k of Object.keys(S.firedEvents || {})) out.event.push('event:' + k);
  for (const k of Object.keys(S.contestsSeen || {})) out.event.push('contest:' + k);
  for (const k of Object.keys(((S.stageBeats || {}).stages) || {})) out.event.push('stage:' + k);
  for (const k of Object.keys(((S.titans || {}).omens) || {})) out.event.push('titan:' + k);
  for (const k of Object.keys(s.seenTiles || {})) out.place.push('tile:' + k);
  for (const p of (S.pois || [])) if (p && p.known) out.place.push('poi:' + p.kind + ':' + (p.x + ',' + p.y));
  for (const o of (S.otherVillages || [])) if (o && o.known) out.place.push('village:' + o.id);
  for (const it of (s.inventory || [])) { const id = it && (it.itemId || it.plantId || it.id || it.name); if (id) out.item.push('item:' + String(id).replace(/[_ -]?\d+$/, '')); }
  for (const k of Object.keys(v.met || {})) out.person.push('met:' + k);
  for (const m of (((S.wayfarers || {}).met) || [])) if (m) out.person.push('wayfarer:' + (m.id || m.arch));
  for (const g of ['plants', 'skills', 'techniques', 'recipes', 'trees']) for (const k of Object.keys(C[g] || {})) out.knowledge.push(g + ':' + k);
  return out;
}

function observeTedium(G) {
  const O = { inPolicy: 0, nest: 0, days: {}, lines: [], linesAt: 0, seen: {}, novelty: [], lastDay: null };
  const day = () => ((G.state && G.state.scholar) || {}).day || 0;
  const today = () => O.days[day()] || (O.days[day()] = { presses: [], lines: [] });
  const cap = (t) => { const l = normLine(t); if (l) { O.lines.push(l); today().lines.push(l); } };
  G.say = function () { cap([].join.call(arguments, ' ')); };
  G.sysSay = function () { cap([].join.call(arguments, ' ')); };
  for (const fn of PRESS_FNS) {
    const d = Object.getOwnPropertyDescriptor(G, fn);
    if (!d || typeof d.value !== 'function' || !d.writable) continue;
    const orig = d.value;
    G[fn] = function () {
      const mine = O.inPolicy > 0 && O.nest === 0;
      if (!mine) { O.nest++; try { return orig.apply(this, arguments); } finally { O.nest--; } }
      const n0 = O.lines.length;
      const k0 = stateKey(G, 0);
      const d0 = day();
      O.nest++;
      let r;
      try { r = orig.apply(this, arguments); } finally {
        O.nest--;
        try {
          const moved = stateKey(G, 0) !== k0, said = O.lines.length > n0;
          const verb = VERB_ARG[fn] != null ? verbKind(arguments[VERB_ARG[fn]]) : '';
          (O.days[d0] || (O.days[d0] = { presses: [], lines: [] })).presses.push({ key: fn + (verb ? ':' + verb : ''), changed: moved || said, moved, said });
        } catch (e) { warn('press ' + fn, e); }
      }
      return r;
    };
  }
  const sampleNovelty = () => {
    try {
      const d = day();
      const now = seenNow(G), fresh = {};
      for (const [g, list] of Object.entries(now)) {
        const S = O.seen[g] || (O.seen[g] = new Set());
        let n = 0; for (const k of list) if (!S.has(k)) { S.add(k); n++; }
        fresh[g] = n;
      }
      const LS = O.seen.line || (O.seen.line = new Set());
      let nl = 0; for (let i = O.linesAt; i < O.lines.length; i++) if (!LS.has(O.lines[i])) { LS.add(O.lines[i]); nl++; }
      O.linesAt = O.lines.length;
      fresh.line = nl;
      O.novelty.push({ day: d, new: fresh });
    } catch (e) { warn('novelty', e); }
  };
  const endDay = G.endDay;
  if (typeof endDay === 'function') G.endDay = function () { const r = endDay.apply(this, arguments); sampleNovelty(); return r; };
  const wrapPolicy = (base) => {
    const p = Object.assign({}, base);
    for (const h of ['setup', 'upkeep', 'daily', 'fight', 'contest', 'pending']) {
      if (typeof base[h] !== 'function') continue;
      p[h] = function () { O.inPolicy++; try { return base[h].apply(base, arguments); } finally { O.inPolicy--; } };
    }
    return p;
  };
  return { O, wrapPolicy, sampleNovelty };
}

async function child(spec) {
  const root = path.resolve(spec.root || HERE);
  if (spec.landing) process.env.SIM_LANDING = spec.landing;
  const H = require(path.join(root, 'scripts', 'sim-harness.js'));
  const SV = require(path.join(root, 'scripts', 'sim-value-probe.js'));
  const base = SV.policyFor(spec.policy);
  const { Game: G } = await H.loadGame({ seed: spec.seed, fullTelemetry: true });
  await H.quietLog(() => H.setupGame(G, spec.origin || null));
  const T = spec.observer === false ? null : observeTedium(G);
  const policy = T ? T.wrapPolicy(base) : base;
  await H.quietLog(() => H.runDays(G, policy, { days: spec.days }));
  if (T) T.sampleNovelty();
  const S = G.state || {};
  const hash = crypto.createHash('sha1').update(JSON.stringify(S, (k, v) => (k === 'pacing' ? undefined : v))).digest('hex').slice(0, 16);
  const days = T ? Object.keys(T.O.days).map(Number).sort((a, b) => a - b).map(d => Object.assign({ day: d }, T.O.days[d])) : [];
  return { tool: 'fun-tedium', seed: spec.seed, policy: spec.policy, tag: spec.tag || null, root, days: spec.days, landing: spec.landing || 'fixed', endDay: (S.scholar || {}).day, hash, perDay: days, novelty: T ? T.O.novelty : [] };
}

function spawnChild(spec, outFile) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [__filename, '__child', JSON.stringify(spec)], { cwd: path.resolve(spec.root || HERE), stdio: ['ignore', 'pipe', 'pipe'], env: process.env });
    let out = '', err = '';
    p.stdout.on('data', c => { out += c; }); p.stderr.on('data', c => { err += c; });
    p.on('close', (code) => {
      const line = out.split('\n').filter(l => l.startsWith('{"tool":"fun-tedium"')).pop();
      if (code !== 0 || !line) { resolve({ error: 'exit ' + code + ': ' + err.slice(-400) }); return; }
      if (outFile) fs.writeFileSync(outFile, line);
      resolve(JSON.parse(line));
    });
  });
}

// analyze(runs): per group, the tedium and the novelty readings.
function analyze(runs) {
  const groups = {};
  for (const r of runs) (groups[(r.tag || path.basename(r.root)) + ' ' + r.policy] = groups[(r.tag || path.basename(r.root)) + ' ' + r.policy] || []).push(r);
  const rep = {};
  for (const [g, list] of Object.entries(groups)) {
    const te = list.map(r => FT.tedium(r.perDay));
    const nv = list.map(r => FT.novelty(r.novelty));
    const med = (f) => FT.round(FT.median(te.map(f)));
    const pressKeys = {};
    for (const r of list) for (const d of r.perDay) for (const p of d.presses) { const k = pressKeys[p.key] || (pressKeys[p.key] = { n: 0, dead: 0 }); k.n++; if (!p.changed) k.dead++; }
    const deadTop = Object.entries(pressKeys).filter(([, x]) => x.dead >= 5).sort((a, b) => b[1].dead - a[1].dead).slice(0, 8).map(([k, x]) => ({ press: k, n: x.n, dead: x.dead, share: FT.round(x.dead / x.n) }));
    const lineTop = {};
    for (const t of te) for (const l of t.topLines) lineTop[l.text] = (lineTop[l.text] || 0) + l.n;
    const groupsN = new Set(); for (const n of nv) for (const k of Object.keys(n)) groupsN.add(k);
    const nov = {};
    for (const k of groupsN) {
      const dry = nv.map(n => n[k] ? n[k].dryUp : null);
      nov[k] = { total: FT.median(nv.map(n => n[k] ? n[k].total : 0)), dryUp: FT.median(dry.filter(x => x != null)), neverDry: dry.filter(x => x == null).length, halfBy: FT.median(nv.map(n => n[k] ? n[k].halfBy : null)) };
    }
    // new things per day (all groups but lines), by day, median over runs
    const byDay = {};
    for (const r of list) for (const x of r.novelty) { const n = Object.entries(x.new).filter(([k]) => k !== 'line').reduce((a, [, b]) => a + b, 0); (byDay[x.day] = byDay[x.day] || []).push(n); }
    rep[g] = {
      runs: list.length,
      pressesPerDay: FT.round(FT.median(list.map((r, i) => te[i].presses / Math.max(1, te[i].days)))),
      pressesPerChange: med(t => t.pressesPerChange), deadPresses: med(t => t.deadPresses), repeat3: med(t => t.repeat3), repeatDay: med(t => t.repeatDay), repeatLines: med(t => t.repeatLines),
      deadTop, topLines: Object.entries(lineTop).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([text, n]) => ({ text, n })),
      novelty: nov, newPerDay: Object.keys(byDay).map(Number).sort((a, b) => a - b).map(d => [d, FT.median(byDay[d])]),
    };
  }
  return rep;
}
function print(rep) {
  const L = [];
  for (const [g, r] of Object.entries(rep)) {
    L.push(`== ${g}: ${r.runs} runs; presses/day ${r.pressesPerDay}; presses per change ${r.pressesPerChange}; dead ${r.deadPresses}; repeated 3-press routines ${r.repeat3}; repeated days ${r.repeatDay}; repeated lines ${r.repeatLines}`);
    if (r.deadTop.length) L.push('   dead presses: ' + r.deadTop.map(x => `${x.press} ${x.dead}/${x.n}`).join('; '));
    L.push('   novelty (median total, dry-up day, runs never dry, half by): ' + Object.entries(r.novelty).map(([k, x]) => `${k} ${x.total}/${x.dryUp}/${x.neverDry}/${x.halfBy}`).join('; '));
    L.push('   new things per day: ' + r.newPerDay.map(([d, n]) => d + ':' + n).join(' '));
    L.push('   most repeated lines: ' + r.topLines.slice(0, 4).map(x => JSON.stringify(x.text.slice(0, 70)) + ' x' + x.n).join('; '));
  }
  return L.join('\n');
}

const argv = process.argv.slice(2);
const flag = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const { seedList, FORBIDDEN } = require('./fun-tension');
if (require.main === module) {
  (async () => {
    if (argv[0] === '__child') { const out = await child(JSON.parse(argv[1])); process.stdout.write('\n' + JSON.stringify(out) + '\n'); return; }
    const outDir = flag('out', null);
    if ((argv[0] === 'run' || argv[0] === 'panel') && (!outDir || path.resolve(outDir).startsWith(HERE))) throw Error('--out <dir outside the repo> is required');
    if (argv[0] === 'run' || argv[0] === 'panel') {
      fs.mkdirSync(outDir, { recursive: true });
      const seeds = argv[0] === 'run' ? [Number(flag('seed', 92001))] : seedList(flag('seeds', '92001-92004'));
      if (seeds.some(FORBIDDEN)) throw Error('refused: goal or confirmation seeds');
      const pols = flag(argv[0] === 'run' ? 'policy' : 'policies', 'playloop').split(',');
      const roots = argv[0] === 'run' ? [[flag('tag', 'run'), flag('root', HERE)]] : flag('roots', 'lead=' + HERE).split(',').map(x => x.split('='));
      const jobs = [];
      for (const [tag, root] of roots) for (const policy of pols) for (const seed of seeds) jobs.push({ seed, policy, tag, root: path.resolve(root), days: Number(flag('days', 30)), landing: flag('landing', null) });
      const par = Math.min(6, Number(flag('par', 3)));
      let i = 0;
      const worker = async () => { while (i < jobs.length) { const j = jobs[i++]; const f = path.join(outDir, `${j.tag}-${j.policy}-${j.seed}.json`); if (fs.existsSync(f)) continue; const r = await spawnChild(j, f); if (r.error) console.log('failed', j.tag, j.policy, j.seed, r.error.slice(0, 200)); } };
      await Promise.all(Array.from({ length: par }, worker));
      console.log(`done: ${jobs.length} jobs in ${outDir}`);
      return;
    }
    if (argv[0] === 'analyze') {
      const runs = [];
      for (const a of argv.slice(1)) { if (a.startsWith('--')) break; const st = fs.statSync(a); const fl = st.isDirectory() ? fs.readdirSync(a).filter(f => f.endsWith('.json')).map(f => path.join(a, f)) : [a]; for (const f of fl) { try { const r = JSON.parse(fs.readFileSync(f, 'utf8')); if (r.tool === 'fun-tedium') runs.push(r); } catch (e) { warn('skip ' + f, e); } } }
      const rep = analyze(runs);
      console.log(print(rep));
      if (flag('json', null)) fs.writeFileSync(flag('json'), JSON.stringify(rep, null, 1));
      return;
    }
    if (argv[0] === 'browser') {
      for (const a of argv.slice(1)) {
        const f = fs.statSync(a).isDirectory() ? path.join(a, 'log.json') : a;
        const r = FT.browserTedium(JSON.parse(fs.readFileSync(f, 'utf8')));
        console.log(`${f}: ${r.stages} stages, ${r.taps} taps, ${r.changes} changes, taps per change ${r.tapsPerChange}, dead taps ${r.deadTaps} (${r.deadShare}), repeated messages ${r.repeatMsgs}`);
        for (const s of r.per) if (!s.moved && s.taps) console.log('   dead: ' + s.stage + ' (' + s.taps + ' taps)');
      }
      return;
    }
    console.log('usage: fun-tedium.js run|panel|analyze|browser ...');
  })().catch(e => { console.error(e && e.stack || e); process.exit(1); });
}
module.exports = { observeTedium, stateKey, seenNow, child, analyze, print, PRESS_FNS };
