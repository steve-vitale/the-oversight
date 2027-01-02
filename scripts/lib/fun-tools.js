'use strict';
// fun-tools.js: the pure half of the fun tools (docs/EVALUATION.md, "Fun or
// tedious: four measurements", 2027-01-01). Steve chose all four tools to
// turn "is this fun or tedious" into numbers the sims report; the canon they
// test: "Decisions, not chores." "If you don't know, it doesn't show." "One
// mobile screen." "We want this game to be a series of quick decisions
// playable with even one hand via mobile. But don't restrict depth."
//
// Nothing here loads the game, reads the clock or draws randomness: every
// reading is a function of the records the runners wrote, so a report is
// reproducible from them. scripts/test-fun-tools.js proves each reading on
// fabricated records, each with a failing control.
//
//   1. decision branching  classifyDecision, branchThresholds, branchReport
//   2. tension curve       margins, tensionShape, tensionReport, tensionSvg
//   3. tedium and novelty  tedium, browserTedium, novelty
// Every band below is proposed (the lead's reading), not Steve's call.

const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const median = (a) => { const b = a.filter(x => num(x) != null).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const mean = (a) => { const b = a.filter(x => num(x) != null); return b.length ? b.reduce((s, x) => s + x, 0) / b.length : null; };
const round = (x, k = 3) => (num(x) == null ? null : Math.round(x * 10 ** k) / 10 ** k);
const share = (n, d) => (d ? round(n / d) : null);

// ---------------------------------------------------------------- 1. branching
// The outcome vector, read N days after a decision. Every metric is "higher
// is better" for the player. MIN is the smallest difference that is a
// difference a player would feel (proposed): one person, a tenth of the
// belly, ten points of water or health, two person-days of Haven food, one
// step of progression (an ability, a piece of knowledge), two points of the
// people's mean trust in the bearer.
const METRICS = ['havenUp', 'people', 'bearerAlive', 'food', 'water', 'hp', 'pantry', 'prog', 'rel'];
const MIN = { havenUp: 1, people: 1, bearerAlive: 1, food: 0.1, water: 10, hp: 10, pantry: 2000, prog: 1, rel: 2 };

// branchThresholds(noiseGaps): per metric, the larger of MIN and the median
// gap between the policy's own option and the same option with other dice
// (the noise floor). noiseGaps: [{metric: |own - noise|}].
function branchThresholds(noiseGaps, mins) {
  const M = Object.assign({}, MIN, mins || {}), out = {};
  for (const m of METRICS) {
    const g = median((noiseGaps || []).map(x => x && num(x[m]) != null ? Math.abs(x[m]) : null));
    out[m] = Math.max(M[m], g == null ? 0 : g);
  }
  return out;
}

// classifyDecision(results, thr): results {option: vector | null}. Returns
//   {cls: 'chore'|'fake'|'real'|'unknown', played, differ: [metrics that
//   split the options], dominant: option|null}
// A difference counts when it reaches the threshold (one person is a
// difference).
// chore: every option ends within the threshold on every metric (the choice
//        changed nothing the player would feel N days on);
// fake:  one option is at least as good as every other on every metric
//        (no other beats it by the threshold), so there was only one right answer;
// real:  the options split, and none is best on every measure (a tradeoff).
// unknown: fewer than two options were actually played.
function classifyDecision(results, thr) {
  const opts = Object.keys(results || {}).filter(k => results[k] && typeof results[k] === 'object');
  if (opts.length < 2) return { cls: 'unknown', played: opts.length, differ: [], dominant: null };
  const v = (o, m) => num(results[o][m]);
  const differ = METRICS.filter(m => {
    const xs = opts.map(o => v(o, m)).filter(x => x != null);
    return xs.length >= 2 && Math.max(...xs) - Math.min(...xs) >= thr[m];
  });
  if (!differ.length) return { cls: 'chore', played: opts.length, differ, dominant: null };
  // a dominant option: no other option beats it by more than the threshold
  // on any metric that split the options
  const dom = opts.filter(a => opts.every(b => b === a || differ.every(m => {
    const x = v(a, m), y = v(b, m);
    return x == null || y == null || y - x < thr[m];
  })));
  if (dom.length) return { cls: 'fake', played: opts.length, differ, dominant: dom[0] };
  return { cls: 'real', played: opts.length, differ, dominant: null };
}

// branchReport(decisions, opts): decisions [{day, type, own, options,
// results: {option: vector|null}, noise: vector|null}]. Thresholds come
// from the pooled noise gaps (opts.thr overrides). Returns the real-decision
// share per day and per type, and the top chores and fakes by type.
function branchReport(decisions, opts) {
  opts = opts || {};
  const gaps = [];
  for (const d of decisions) {
    const own = d.results && d.results[d.own];
    if (own && d.noise) { const g = {}; for (const m of METRICS) if (num(own[m]) != null && num(d.noise[m]) != null) g[m] = own[m] - d.noise[m]; gaps.push(g); }
  }
  const thr = opts.thr || branchThresholds(gaps, opts.mins);
  const rows = decisions.map(d => Object.assign({ day: d.day, type: d.type, own: d.own, options: d.options }, classifyDecision(d.results, thr)));
  const tally = (list) => {
    const t = { n: list.length, chore: 0, fake: 0, real: 0, unknown: 0 };
    for (const r of list) t[r.cls]++;
    const known = t.chore + t.fake + t.real;
    t.realShare = share(t.real, known); t.choreShare = share(t.chore, known); t.fakeShare = share(t.fake, known);
    return t;
  };
  const by = (key) => { const o = {}; for (const r of rows) (o[r[key]] = o[r[key]] || []).push(r); return o; };
  const perDay = {}, perType = {};
  for (const [k, list] of Object.entries(by('day'))) perDay[k] = tally(list);
  for (const [k, list] of Object.entries(by('type'))) perType[k] = tally(list);
  // the top chores and fakes by type: which option sets, and which option
  // dominates a fake (and whether the policy took it)
  const top = {};
  for (const [type, list] of Object.entries(by('type'))) {
    const c = {}, f = {};
    for (const r of list) {
      const set = (r.options || []).slice().sort().join('/');
      if (r.cls === 'chore') c[set] = (c[set] || 0) + 1;
      if (r.cls === 'fake') { const k = set + ' -> ' + r.dominant + (r.dominant === r.own ? ' (taken)' : ' (not taken)'); f[k] = (f[k] || 0) + 1; }
    }
    const rank = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => ({ what: k, n }));
    top[type] = { chores: rank(c), fakes: rank(f) };
  }
  return { thr, all: tally(rows), perDay, perType, top, rows };
}

// ---------------------------------------------------------------- 2. tension
// margins(sample): the margin to trouble in each lane, 0 (in trouble) to 1
// (as far from it as the lane reads). Trouble lines (proposed, the fun laws'
// danger lines where they exist): a quarter belly, 25 water, 40 health, one
// day of Haven food; Haven's food reads full at 7 days (villageFoodTier's
// abundant), winter's put-by full at what is needed; a fight is trouble, a
// creature in sight is half way. A lane with no reading is left out.
const LANES = {
  food: (s) => num(s.food) == null ? null : (s.food - 0.25) / 0.75,
  water: (s) => num(s.water) == null ? null : (s.water - 25) / 75,
  hp: (s) => num(s.hp) == null ? null : (s.hp - 40) / 60,
  stores: (s) => num(s.havenDays) == null ? null : (s.havenDays - 1) / 6,
  winter: (s) => (num(s.winterHave) == null || !num(s.winterNeed)) ? null : s.winterHave / s.winterNeed,
  threat: (s) => (s.fight ? 0 : s.creature ? 0.5 : s.threatKnown === false ? null : 1),
};
const clamp01 = (x) => Math.max(0, Math.min(1, x));
function margins(sample) {
  const out = {};
  let min = null, bind = null;
  for (const [lane, f] of Object.entries(LANES)) {
    const x = f(sample || {});
    if (x == null || !Number.isFinite(x)) continue;
    out[lane] = round(clamp01(x));
    if (min == null || out[lane] < min) { min = out[lane]; bind = lane; }
  }
  return { lanes: out, margin: min, binding: bind };
}

// tensionShape(series, {near, far}): series [margin 0..1] through a run.
// near: at or under this is near trouble (default 0.25); far: at or over
// this is far from it (default 0.6).
//   flat    share of samples far from trouble
//   pinned  share of samples near trouble
//   cycles  rise/release count: the margin falls to near trouble and then
//           climbs back to far (hysteresis, so jitter at a line is not a cycle)
//   shape   'flat' when flat >= 0.8 and no cycle; 'pinned' when pinned >=
//           0.5; 'waves' when at least one cycle; else 'drifting'
function tensionShape(series, o) {
  o = o || {};
  const near = o.near == null ? 0.25 : o.near, far = o.far == null ? 0.6 : o.far;
  const xs = (series || []).filter(x => num(x) != null);
  if (!xs.length) return { n: 0, flat: null, pinned: null, cycles: 0, shape: 'unknown' };
  let state = xs[0] <= near ? 'near' : 'free', cycles = 0, rises = 0;
  for (const x of xs) {
    if (state === 'free' && x <= near) { state = 'near'; rises++; }
    else if (state === 'near' && x >= far) { state = 'free'; cycles++; }
  }
  const flat = share(xs.filter(x => x >= far).length, xs.length);
  const pinned = share(xs.filter(x => x <= near).length, xs.length);
  const shape = pinned >= 0.5 ? 'pinned' : cycles >= 1 ? 'waves' : flat >= 0.8 ? 'flat' : 'drifting';
  return { n: xs.length, flat, pinned, cycles, rises, minMargin: round(Math.min(...xs)), meanMargin: round(mean(xs)), shape };
}

// tensionReport(runs): runs [{seed, policy, samples: [{day, part, ...}]}]
// -> per policy: the shape counts, median flat/pinned/cycles, the lane that
// binds most often, and the median margin by day (the curve's spine).
function tensionReport(runs, o) {
  const byPol = {};
  for (const r of runs) (byPol[r.policy] = byPol[r.policy] || []).push(r);
  const out = {};
  for (const [pol, list] of Object.entries(byPol)) {
    const shapes = [], bindCount = {}, byDay = {}, laneShapes = {};
    for (const r of list) {
      const per = {};
      const ms = (r.samples || []).map(s => {
        const m = margins(s);
        if (m.binding) bindCount[m.binding] = (bindCount[m.binding] || 0) + 1;
        (byDay[s.day] = byDay[s.day] || []).push(m.margin);
        // each lane alone, and the body (the bearer's own food, water, health)
        const body = ['food', 'water', 'hp'].map(k => m.lanes[k]).filter(x => x != null);
        for (const [k, x] of Object.entries(m.lanes).concat(body.length ? [['body', Math.min(...body)]] : [])) (per[k] = per[k] || []).push(x);
        return m.margin;
      });
      const sh = tensionShape(ms, o);
      shapes.push(Object.assign({ seed: r.seed }, sh));
      for (const [k, xs] of Object.entries(per)) (laneShapes[k] = laneShapes[k] || []).push(tensionShape(xs, o));
    }
    const lanes = {};
    for (const [k, list2] of Object.entries(laneShapes)) lanes[k] = { runs: list2.length, flat: round(median(list2.map(x => x.flat))), pinned: round(median(list2.map(x => x.pinned))), cycles: median(list2.map(x => x.cycles)), minMargin: round(median(list2.map(x => x.minMargin))) };
    const count = {}; for (const s of shapes) count[s.shape] = (count[s.shape] || 0) + 1;
    const spine = Object.keys(byDay).map(Number).sort((a, b) => a - b).map(d => [d, round(median(byDay[d]))]);
    const totalBind = Object.values(bindCount).reduce((a, b) => a + b, 0);
    out[pol] = {
      runs: list.length, shapes: count,
      flat: round(median(shapes.map(s => s.flat))), pinned: round(median(shapes.map(s => s.pinned))), cycles: median(shapes.map(s => s.cycles)),
      cyclesPerWeek: round(mean(shapes.map((s, i) => { const days = (list[i].samples || []).map(x => x.day); const span = days.length ? Math.max(...days) - Math.min(...days) + 1 : 0; return span ? s.cycles / (span / 7) : null; }))),
      lanes,
      binding: Object.fromEntries(Object.entries(bindCount).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k, share(n, totalBind)])),
      spine, perRun: shapes,
    };
  }
  return out;
}

// tensionSvg(runs, {title, lane, near, far, width, height}): one small chart, the
// margin to trouble by day: every run a thin line, the median a thick one,
// the near-trouble band shaded. Plain SVG (no library), so it opens anywhere.
function tensionSvg(runs, o) {
  o = o || {};
  const W = o.width || 640, H = o.height || 300, L = 44, R = 12, T = 34, B = 34;
  const near = o.near == null ? 0.25 : o.near, far = o.far == null ? 0.6 : o.far;
  // o.lane: one lane alone, or 'body' (the bearer's own food, water and
  // health), instead of the nearest lane of all
  const pick = (s) => { const m = margins(s); if (!o.lane) return m.margin; if (o.lane !== 'body') return m.lanes[o.lane] == null ? null : m.lanes[o.lane]; const b = ['food', 'water', 'hp'].map(k => m.lanes[k]).filter(x => x != null); return b.length ? Math.min(...b) : null; };
  const pts = runs.map(r => (r.samples || []).map(s => [s.day + (s.part || 0) / 4, pick(s)]).filter(p => p[1] != null));
  const all = [].concat(...pts);
  const x0 = all.length ? Math.min(...all.map(p => p[0])) : 0, x1 = all.length ? Math.max(...all.map(p => p[0])) : 1;
  const X = (x) => L + (W - L - R) * ((x - x0) / Math.max(1e-9, x1 - x0));
  const Y = (y) => T + (H - T - B) * (1 - y);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const line = (p) => p.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join(' ');
  const byDay = {};
  for (const p of pts) for (const q of p) (byDay[Math.floor(q[0])] = byDay[Math.floor(q[0])] || []).push(q[1]);
  const spine = Object.keys(byDay).map(Number).sort((a, b) => a - b).map(d => [d + 0.5, median(byDay[d])]);
  const ticks = [];
  const step = Math.max(1, Math.ceil((x1 - x0) / 10));
  for (let d = Math.ceil(x0); d <= x1; d += step) ticks.push(`<line x1="${X(d).toFixed(1)}" x2="${X(d).toFixed(1)}" y1="${H - B}" y2="${H - B + 4}" stroke="#888"/><text x="${X(d).toFixed(1)}" y="${H - B + 16}" font-size="11" text-anchor="middle" fill="#555">${d}</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="system-ui, sans-serif">
<rect width="${W}" height="${H}" fill="#fff"/>
<text x="${L}" y="18" font-size="14" font-weight="600" fill="#222">${esc(o.title || 'Margin to trouble')}</text>
<rect x="${L}" y="${Y(near).toFixed(1)}" width="${W - L - R}" height="${(Y(0) - Y(near)).toFixed(1)}" fill="#f4d9d0"/>
<rect x="${L}" y="${Y(1).toFixed(1)}" width="${W - L - R}" height="${(Y(far) - Y(1)).toFixed(1)}" fill="#e3eee3"/>
<text x="${W - R - 4}" y="${(Y(near) + 13).toFixed(1)}" font-size="10" text-anchor="end" fill="#9a4a35">near trouble</text>
<text x="${W - R - 4}" y="${(Y(1) + 13).toFixed(1)}" font-size="10" text-anchor="end" fill="#3f6b3f">far from trouble</text>
${[0, 0.25, 0.5, 0.75, 1].map(y => `<text x="${L - 6}" y="${(Y(y) + 4).toFixed(1)}" font-size="11" text-anchor="end" fill="#555">${y}</text>`).join('')}
<line x1="${L}" x2="${L}" y1="${T}" y2="${H - B}" stroke="#888"/><line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#888"/>
${ticks.join('')}
<text x="${(L + W - R) / 2}" y="${H - 4}" font-size="11" text-anchor="middle" fill="#555">game day</text>
${pts.map(p => `<path d="${line(p)}" fill="none" stroke="#7a8fb0" stroke-opacity="0.35" stroke-width="1"/>`).join('\n')}
<path d="${line(spine)}" fill="none" stroke="#1d3d6e" stroke-width="2.5"/>
<text x="${L + 4}" y="${T - 4}" font-size="10" fill="#1d3d6e">thick: median of ${runs.length} runs; thin: each run</text>
</svg>`;
}

// ---------------------------------------------------------------- 3. tedium and novelty
// tedium(days): days [{day, presses: [{key, changed}], lines: [text]}], in
// order. key names the press (function and verb), changed says whether the
// game's state moved. Returns per day and overall:
//   pressesPerChange  presses over presses that moved the state
//   deadPresses       share of presses that moved nothing
//   repeatDay         share of days whose press sequence equals an earlier day's
//   repeat3           share of a day's press 3-grams already seen on an earlier day
//   repeatLines       share of lines shown that were shown before (exact text)
function tedium(days) {
  const seen3 = new Set(), seenSeq = new Set(), seenLines = new Set(), lineCount = {};
  const per = [];
  let P = 0, C = 0, L = 0, RL = 0, G = 0, RG = 0, RD = 0;
  for (const d of days) {
    const keys = (d.presses || []).map(p => p.key);
    const changed = (d.presses || []).filter(p => p.changed).length;
    const grams = [];
    for (let i = 0; i + 3 <= keys.length; i++) grams.push(keys.slice(i, i + 3).join(' > '));
    const rep3 = grams.filter(g => seen3.has(g)).length;
    const seq = keys.join(' > ');
    const repDay = keys.length > 0 && seenSeq.has(seq);
    let repL = 0;
    for (const l of (d.lines || [])) { if (seenLines.has(l)) repL++; lineCount[l] = (lineCount[l] || 0) + 1; }
    per.push({ day: d.day, presses: keys.length, changed, pressesPerChange: changed ? round(keys.length / changed, 2) : null, deadPresses: share(keys.length - changed, keys.length), repeat3: share(rep3, grams.length), repeatDay: repDay, lines: (d.lines || []).length, repeatLines: share(repL, (d.lines || []).length) });
    P += keys.length; C += changed; G += grams.length; RG += rep3; L += (d.lines || []).length; RL += repL; if (repDay) RD++;
    for (const g of grams) seen3.add(g);
    if (keys.length) seenSeq.add(seq);
    for (const l of (d.lines || [])) seenLines.add(l);
  }
  const topLines = Object.entries(lineCount).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([text, n]) => ({ text: text.slice(0, 140), n }));
  return { days: days.length, presses: P, pressesPerChange: C ? round(P / C, 2) : null, deadPresses: share(P - C, P), repeat3: share(RG, G), repeatDay: share(RD, days.filter(d => (d.presses || []).length).length), repeatLines: share(RL, L), topLines, per };
}

// browserTedium(log): the tile-day browser driver's log.json (one row per
// stage: taps so far and what the screen and the game showed). A stage
// whose game key (clock, place, body, pack, card) did not move cost its
// taps for nothing.
function browserTedium(log) {
  // tile-day-browser writes {log: [stages], taps}; a bare array is accepted too
  if (log && !Array.isArray(log)) log = log.log;
  const key = (r) => JSON.stringify([r.t, r.day, r.part, r.map, r.me, r.kcal, r.hyd, r.kg, r.td && r.td.card, r.td && r.td.sheet, r.td && r.td.fire, r.td && r.td.world]);
  let prev = null, taps = 0, changes = 0, deadTaps = 0;
  const seenMsg = new Set(); let msgs = 0, repMsg = 0;
  const stages = [];
  for (const r of log || []) {
    const t = (r.taps || 0) - (prev ? prev.taps || 0 : 0);
    const moved = !prev || key(r) !== key(prev);
    taps += t; if (moved && prev) changes++; if (!moved) deadTaps += t;
    if (r.msg) { msgs++; if (seenMsg.has(r.msg)) repMsg++; seenMsg.add(r.msg); }
    stages.push({ stage: r.stage, taps: t, moved });
    prev = r;
  }
  return { stages: stages.length, taps, changes, tapsPerChange: changes ? round(taps / changes, 2) : null, deadTaps, deadShare: share(deadTaps, taps), repeatMsgs: share(repMsg, msgs), per: stages };
}

// novelty(perDay, o): perDay [{day, new: {group: n}}] in order. For each
// group and for all content together: first-seen count per day and the
// dry-up day, the first day from which the rolling mean (o.window days,
// default 3) of new things per day stays under o.floor (default 1) to the
// end of the record. null: it never dried up inside the record.
function novelty(perDay, o) {
  o = o || {};
  const win = o.window || 3, floor = o.floor == null ? 1 : o.floor;
  const groups = new Set();
  for (const d of perDay) for (const g of Object.keys(d.new || {})) groups.add(g);
  // 'all' is the world's content: every group but the lines of text (o.notAll),
  // which are reported on their own (a new sentence is not new content)
  const notAll = new Set(o.notAll || ['line']);
  const series = { all: perDay.map(d => Object.entries(d.new || {}).filter(([g]) => !notAll.has(g)).reduce((a, [, b]) => a + (b || 0), 0)) };
  for (const g of groups) series[g] = perDay.map(d => (d.new || {})[g] || 0);
  const days = perDay.map(d => d.day);
  const dry = (xs, fl) => {
    const roll = xs.map((_, i) => mean(xs.slice(Math.max(0, i - win + 1), i + 1)));
    let at = null;
    for (let i = roll.length - 1; i >= 0; i--) { if (roll[i] < fl) at = days[i]; else break; }
    // a record whose last window is still above the floor never dried up
    return at;
  };
  const out = {};
  for (const [g, xs] of Object.entries(series)) {
    const fl = g === 'all' ? (o.allFloor == null ? floor : o.allFloor) : (o.groupFloor == null ? 0.34 : o.groupFloor);
    const tot = xs.reduce((a, b) => a + b, 0);
    let half = null, c = 0;
    for (let i = 0; i < xs.length; i++) { c += xs[i]; if (half == null && c >= tot / 2 && tot > 0) half = days[i]; }
    out[g] = { total: tot, perDay: xs, dryUp: dry(xs, fl), halfBy: half };
  }
  return out;
}

module.exports = { METRICS, MIN, branchThresholds, classifyDecision, branchReport, LANES, margins, tensionShape, tensionReport, tensionSvg, tedium, browserTedium, novelty, median, mean, round };
