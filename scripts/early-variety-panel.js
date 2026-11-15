#!/usr/bin/env node
'use strict';
// early-variety-panel.js: how different are the first weeks of two runs?
//
// Steve 2026-11-15: "keep the early game from feeling boring and repetitive.
// Random people and random locations should help this." This panel measures
// that claim instead of asserting it. For each seed x policy it plays the
// first DAYS (default 30) under the real bot and records, read-only, at the
// end of every day:
//   - events: which events.json beats fired, and on which day
//   - people: every distinct stranger who stood at Haven (visitors, drifters),
//     every remote application, and every new roster member
//   - places: tiles walked for the first time, and authored points of
//     interest (state.pois) discovered, by kind
// Reads only raw state (no getters that hydrate or roll), so the observer
// never changes the run. One child process per seed chunk: the harness must
// never run twice in one process.
//
//   SEEDS=190423-190438 POLICIES=reference,capable DAYS=30 JOBS=16 \
//     OUT=/outside/the/repo/ev.json node scripts/early-variety-panel.js
//
// Nothing is written into the repo unless OUT points there.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

function parseSeeds(text) {
  const out = [];
  for (const part of String(text || '').split(',').map(s => s.trim()).filter(Boolean)) {
    const m = /^(\d+)-(\d+)$/.exec(part);
    if (m) { for (let s = +m[1]; s <= +m[2]; s++) out.push(s); }
    else if (/^\d+$/.test(part)) out.push(+part);
    else throw new Error('Bad seed spec: ' + part);
  }
  return out;
}

// observe(Game, rec): one end-of-day read. Pure reads of raw state.
function observe(Game, rec) {
  const st = Game.state || {};
  const s = st.scholar || {};
  const v = st.village || {};
  const day = s.day || 0;
  const fired = st.firedEvents || {};
  for (const id of Object.keys(fired)) {
    if (!rec.events[id]) rec.events[id] = fired[id].lastDay || day;
  }
  for (const vis of (v.visitors || [])) {
    const key = vis.id || vis.name;
    if (key && !rec.people[key]) rec.people[key] = { day, kind: vis.drifter || vis.type || 'visitor', name: vis.name || null, via: 'visitor' };
  }
  // Wayfarers (wayfarers.js, 2026-11-15): people on the road at Haven.
  // One record per group (first person id + arrival day); answers counted once.
  const ws = st.wayfarers || {};
  const groups = (ws.active || []).map(wf => ({ arch: wf.arch, day: wf.day, ids: (wf.people || []).map(p => p.id), name: ((wf.people || [])[0] || {}).name || null }))
    .concat((ws.met || []).map(w => ({ arch: w.arch, day: w.day, ids: w.ids || [], name: null, answer: w.joined ? 'takein' : (w.choice || null) })));
  for (const g of groups) {
    const key = 'wf:' + (g.ids[0] || '?') + '@' + g.day;
    if (!rec.people[key]) rec.people[key] = { day: g.day || day, kind: 'wayfarer:' + g.arch, name: g.ids[0] || null, via: 'wayfarer' };
    if (g.answer && !rec.answered[key]) { rec.answered[key] = 1; const k = g.arch + ':' + g.answer; rec.answers[k] = (rec.answers[k] || 0) + 1; }
  }
  const m = v.mship || {};
  for (const app of (m.applications || [])) {
    const key = 'app:' + (app.id || app.name);
    if (!rec.people[key]) rec.people[key] = { day, kind: 'application', name: app.name || null, via: 'application' };
  }
  for (const id of (v.roster || [])) {
    if (!rec.roster0) continue;
    if (rec.roster0.indexOf(id) < 0 && !rec.joins[id]) rec.joins[id] = day;
  }
  const seen = s.seenTiles || {};
  for (const k of Object.keys(seen)) {
    if (seen[k] && seen[k].k === 'v' && !rec.tiles[k]) rec.tiles[k] = day;
  }
  for (const p of (st.pois || [])) {
    if (p && p.discoveredDay && !rec.pois[p.id]) rec.pois[p.id] = { day: p.discoveredDay, kind: p.kind };
    if (p && p.known && !p.discoveredDay && !rec.heard[p.id]) rec.heard[p.id] = { day, kind: p.kind };
    if (p && p.done && !rec.used[p.id]) rec.used[p.id] = { day: p.doneDay || day, kind: p.kind };
  }
}

async function child(seeds, policies, days, outFile) {
  const { loadGame, setupGame, runDays } = require('./sim-harness');
  const { POLICY_REGISTRY } = require('./sweep-compare');
  const rows = [];
  for (const pid of policies) {
    const base = POLICY_REGISTRY[pid];
    if (!base) throw new Error('unknown policy ' + pid);
    for (const seed of seeds) {
      const { Game, manifest } = await loadGame({ seed, mode: 'early-variety-' + pid, fullTelemetry: false });
      await setupGame(Game);
      const rec = { events: {}, people: {}, joins: {}, tiles: {}, pois: {}, heard: {}, used: {}, answers: {}, answered: {}, roster0: ((Game.state.village || {}).roster || []).slice() };
      const policy = Object.assign({}, base);
      const origDaily = base.daily;
      policy.daily = (G, ctx) => {
        let r;
        if (origDaily) { try { r = origDaily(G, ctx); } catch (e) {} }
        try { observe(G, rec); } catch (e) { rec.err = String(e && e.message).slice(0, 80); }
        return r;
      };
      const result = await runDays(Game, policy, { days, manifest, sampleEvery: 10 });
      try { observe(Game, rec); } catch (e) {}
      delete rec.roster0; delete rec.answered;
      let deaths = [];
      try { deaths = (result.samples.deaths || []).filter(d => d.kind !== 'monster').map(d => ({ day: d.day, kind: d.kind, cause: d.cause, player: !!d.player })); } catch (e) {}
      rec.deaths = deaths;
      let bearerDead = 0;
      try { bearerDead = (result.samples.deaths || []).filter(d => d.player).length; } catch (e) {}
      let villagerDeaths = 0;
      const deathKinds = {};
      try {
        for (const d of (result.samples.deaths || [])) deathKinds[d.kind || '?'] = (deathKinds[d.kind || '?'] || 0) + 1;
        villagerDeaths = (result.samples.deaths || []).filter(d => !d.player && /villager|human|person/.test(String(d.kind))).length;
      } catch (e) {}
      rows.push({ policy: pid, seed, gameDays: result.gameDays, endReason: result.endReason, bearerDeaths: bearerDead, villagerDeaths, deathKinds, rec });
    }
  }
  fs.writeFileSync(outFile, JSON.stringify(rows));
}

// summarize(rows, window): pure. Variety across seeds within one policy.
function summarize(rows, windowDays) {
  const W = windowDays || 30;
  const n = rows.length;
  const calendars = new Set(), first14 = new Set();
  const eventIds = new Set(), personKinds = {}, poiKinds = {};
  let people = 0, joins = 0, tiles = 0, pois = 0, events = 0, bearerDeaths = 0, villagerDeaths = 0, heard = 0, used = 0;
  const answers = {}, distinctNames = new Set(), deathCauses = {};
  const perRunDistinctEvents = [];
  for (const r of rows) {
    const ev = Object.entries(r.rec.events).filter(([, d]) => d <= W).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1));
    calendars.add(ev.map(([id, d]) => id + '@' + d).join(','));
    first14.add(ev.filter(([, d]) => d <= 14).map(([id, d]) => id + '@' + d).join(','));
    for (const [id] of ev) eventIds.add(id);
    events += ev.length; perRunDistinctEvents.push(ev.length);
    const ppl = Object.values(r.rec.people).filter(p => p.day <= W);
    people += ppl.length;
    for (const p of ppl) { personKinds[p.kind] = (personKinds[p.kind] || 0) + 1; if (p.name) distinctNames.add(p.name); }
    heard += Object.values(r.rec.heard || {}).filter(p => p.day <= W).length;
    used += Object.values(r.rec.used || {}).filter(p => p.day <= W).length;
    for (const [k, n] of Object.entries(r.rec.answers || {})) answers[k] = (answers[k] || 0) + n;
    for (const d of (r.rec.deaths || [])) if (d.day <= W) { const k = (d.player ? 'bearer:' : '') + d.cause; deathCauses[k] = (deathCauses[k] || 0) + 1; }
    joins += Object.values(r.rec.joins).filter(d => d <= W).length;
    tiles += Object.values(r.rec.tiles).filter(d => d <= W).length;
    const pp = Object.values(r.rec.pois).filter(p => p.day <= W);
    pois += pp.length;
    for (const p of pp) poiKinds[p.kind] = (poiKinds[p.kind] || 0) + 1;
    bearerDeaths += r.bearerDeaths || 0; villagerDeaths += r.villagerDeaths || 0;
  }
  const per = x => n ? Math.round(100 * x / n) / 100 : null;
  return {
    runs: n, window: W,
    distinctCalendars: calendars.size,
    distinctFirst14: first14.size,
    distinctEventIdsAcrossRuns: eventIds.size,
    eventsPerRun: per(events),
    strangersPerRun: per(people), personKinds,
    joinsPerRun: per(joins),
    tilesWalkedPerRun: per(tiles),
    poisFoundPerRun: per(pois), poiKinds,
    poisHeardOfPerRun: per(heard), poisUsedPerRun: per(used),
    distinctNamedStrangers: distinctNames.size,
    wayfarerAnswers: answers,
    deathCauses,
    bearerDeathsPerRun: per(bearerDeaths),
    villagerDeathsPerRun: per(villagerDeaths),
  };
}

async function main() {
  if (process.env.EV_CHILD) {
    return child(parseSeeds(process.env.SEEDS), process.env.POLICIES.split(','), +process.env.DAYS, process.env.EV_CHILD);
  }
  const seeds = parseSeeds(process.env.SEEDS || '190423-190438');
  const policies = (process.env.POLICIES || 'capable').split(',').map(s => s.trim()).filter(Boolean);
  const days = parseInt(process.env.DAYS || '30', 10);
  const jobs = Math.max(1, Math.min(seeds.length, parseInt(process.env.JOBS || String(Math.max(1, os.cpus().length - 2)), 10)));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oversight-earlyvar-'));
  const chunks = Array.from({ length: jobs }, () => []);
  seeds.forEach((s, i) => chunks[i % jobs].push(s));
  console.log(`early-variety: ${policies.join(',')} x ${seeds.length} seeds x ${days} days, ${jobs} processes`);
  const failures = [];
  await Promise.all(chunks.map((chunk, i) => new Promise(resolve => {
    const outFile = path.join(tmp, `part-${i}.json`);
    const p = spawn(process.execPath, [__filename], {
      cwd: path.join(__dirname, '..'), stdio: ['ignore', 'ignore', 'pipe'],
      env: Object.assign({}, process.env, { EV_CHILD: outFile, SEEDS: chunk.join(','), POLICIES: policies.join(','), DAYS: String(days) }),
    });
    let err = '';
    p.stderr.on('data', d => { err += d; });
    p.on('close', code => { if (code !== 0 || !fs.existsSync(outFile)) failures.push({ seeds: chunk, code, err: err.slice(-400) }); resolve(); });
  })));
  const rows = [];
  for (const f of fs.readdirSync(tmp)) rows.push(...JSON.parse(fs.readFileSync(path.join(tmp, f), 'utf8')));
  fs.rmSync(tmp, { recursive: true, force: true });
  const report = { generated: new Date().toISOString(), seeds, policies, days, failures, byPolicy: {}, rows };
  for (const pid of policies) {
    report.byPolicy[pid] = summarize(rows.filter(r => r.policy === pid), days);
    console.log(`\n=== early variety: ${pid} ===\n` + JSON.stringify(report.byPolicy[pid], null, 1));
  }
  if (failures.length) console.log(`\n${failures.length} chunk(s) FAILED: ${JSON.stringify(failures).slice(0, 600)}`);
  if (process.env.OUT) { fs.writeFileSync(process.env.OUT, JSON.stringify(report)); console.log('\nwrote ' + process.env.OUT); }
  process.exitCode = failures.length ? 1 : 0;
}

module.exports = { parseSeeds, observe, summarize };
if (require.main === module) main().catch(e => { console.error(e); process.exitCode = 1; });
