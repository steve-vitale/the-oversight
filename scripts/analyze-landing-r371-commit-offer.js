// R371 COMMIT-OFFER (r107 analyzer + r371 end-moot denominator, see
// evidence/2026-12-18/journey-landing-r371-prereg.md Q2: r366 metric-review
// proposal adopted BEFORE corpus — sittings whose favor ends moot are
// excluded from the BINDING denominator; r348 revised line kept verbatim
// for comparability, r371 line is the judged one, bar <=15% unchanged.)
// R107 COMMIT-OFFER (journey-landing r107, 2026-11-05) — read-only transcript
// analysis. For each ask_favor sitting in a landing panel's saved transcripts:
// was dlg:commit ever offered in a menu? was it picked? what was the final
// resolution? If 'stated' after a commit pick, capture the refusal line spoken
// right after the pick (away guard / open-commitment / unsupported).
// Method proven on the r106 corpus pre-panel (27 ask_favor sittings: offered
// 20, promised 18, offered-but-stated 2 — both the R72 away-guard line —
// never-offered 7, want never engaged). Usage:
//   node scripts/analyze-landing-r107-commit-offer.js <panel-OUTDIR>
// R122 REVISION (journey-landing r122): settled-favor exclusion — a sitting
// is SETTLED when a THEM line speaks one of the engine's own settled-favor
// lines (moot opener "Never mind … — we got it handled. Thanks anyway.",
// handled pool "It's handled. Really…", "No, really, it's fine. Forget I
// even asked.", "All sorted. Some things just work out.", or "It's already
// handled. Thank you for asking."). Those lines fire only for settled favor
// states (convo-wants.js:716,2013,743-750; convo-dialogue.js:450), so the
// rule reads the engine's own settled state. Settled sittings are reported
// separately (settled=N) and do NOT count as never-offered.
const fs = require('fs');
const path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('usage: node analyze-landing-r107-commit-offer.js <panel-OUTDIR>'); process.exit(1); }
const files = fs.readdirSync(dir)
  .filter(f => /^journey-landing-r62-transcript-\d+-day\d+\.txt$/.test(f)).sort();
let sittings = 0, offered = 0, picked = 0, promised = 0, statedAfterPick = 0, neverOffered = 0, settled = 0;
// R348 REVISED DENOMINATOR (journey-landing r348 prereg, adopting r344's
// metric-review proposal): denominator = ask_favor sittings EXCLUDING
// R53/R55 probe sittings (driver deliberately pages topics, never engages
// the want) and settled-favor sittings read from favor STATE at sitting
// start (r348 driver 'r348 favor-state:' line; settled states per
// convo-dialogue.js dlg:help branch), falling back to the spoken settled
// line when no state line exists (pre-r348 corpora). Old-denominator
// headline above is unchanged for comparability. Established split:
// resolution promised/stated = established (r344 definition).
const SETTLED_STATES = ['moot', 'fulfilled', 'thanked', 'broken', 'acknowledged', 'declined'];
let revDenom = 0, revNever = 0, probeExcluded = 0, settledStateExcluded = 0;
let estDenom = 0, estNever = 0, unestDenom = 0, unestNever = 0;
let r371Denom = 0, r371Never = 0, endMootExcluded = 0, endMootNever = 0, statedNever = 0;
const rows = [];
for (const f of files) {
  const lines = fs.readFileSync(path.join(dir, f), 'utf8').split('\n');
  const fin = lines.find(l => l.startsWith('want final:'));
  const m = fin && fin.match(/id=(\S+) stage=(\d+) resolution=(\S+)/);
  if (!m || m[1] !== 'ask_favor') continue;
  sittings++;
  const seed = f.match(/transcript-(\d+)-day(\d+)/);
  const menuOffered = lines.some(l => l.startsWith('menu (') && l.includes('[dlg:commit]'));
  const pickIdx = lines.findIndex(l => l.startsWith('YOU: [dlg:commit]'));
  const pickedCommit = pickIdx >= 0;
  // R122 SETTLED-FAVOR EXCLUSION: the engine's own settled-favor lines,
  // spoken by THEM in this sitting. A settled favor has nothing to commit
  // to — offering one would be the lie — so it never counts as never-offered.
  const SETTLED_LINES = [
    'we got it handled. Thanks anyway.',            // moot opener (convo-wants.js:716,2013)
    "It's handled. Really",                        // handled pool (convo-wants.js:747)
    "No, really, it's fine. Forget I even asked.", // handled pool (convo-wants.js:748)
    'All sorted. Some things just work out.',      // handled pool (convo-wants.js:749)
    "It's already handled. Thank you for asking.", // settled favor (convo-dialogue.js:450)
    "It's already handled — ",                     // named settled favor (r247, convo-dialogue.js:660; r344: Xavier 189103 d11 counted never-offered)
  ];
  const settledFavor = lines.some(l => l.startsWith('THEM: ') && SETTLED_LINES.some(s => l.includes(s)));
  // Refusal line (only meaningful when the pick did NOT promise): the first
  // THEM: line after the commit pick — the handler speaks the refusal
  // immediately on the refused turn. On a promised pick the next THEM line is
  // the commit beat, not a refusal, so it is not captured.
  const res = m[3];
  let refusal = null;
  if (pickedCommit && res !== 'promised') {
    for (let i = pickIdx + 1; i < lines.length; i++) {
      if (lines[i].startsWith('THEM: ')) { refusal = lines[i].slice(6).trim().slice(0, 160); break; }
      if (lines[i].startsWith('menu (')) break;
    }
  }
  const probeSit = lines.some(l => l.startsWith('R53 TOPIC PROBE sitting') || l.startsWith('R55 WIND-DOWN PROBE sitting'));
  const fsLine = lines.find(l => l.startsWith('r348 favor-state:'));
  const fsM = fsLine && fsLine.match(/start=(\S+) end=(\S+) probe=(\S+)/);
  const settledByState = fsM ? SETTLED_STATES.includes(fsM[1]) : settledFavor;
  const established = (res === 'promised' || res === 'stated');
  if (probeSit) probeExcluded++;
  else if (settledByState) settledStateExcluded++;
  else {
    revDenom++;
    if (!menuOffered) revNever++;
    if (established) { estDenom++; if (!menuOffered) estNever++; }
    else { unestDenom++; if (!menuOffered) unestNever++; }
  }
  // R371: binding denominator = r348 revised minus favor end=moot.
  if (!probeSit && !settledByState) {
    if (fsM && fsM[2] === 'moot') { endMootExcluded++; if (!menuOffered) endMootNever++; }
    else { r371Denom++; if (!menuOffered) { r371Never++; statedNever++; } }
  }
  if (menuOffered) offered++;
  if (pickedCommit) picked++;
  if (res === 'promised') promised++;
  if (pickedCommit && res === 'stated') statedAfterPick++;
  if (settledFavor) settled++;
  if (!menuOffered && !settledFavor) neverOffered++;
  rows.push({ seed: seed[1], day: seed[2], offered: menuOffered, picked: pickedCommit,
    resolution: res, refusal, settled: settledFavor, probe: probeSit,
    favorStart: fsM ? fsM[1] : null, favorEnd: fsM ? fsM[2] : null, settledByState });
}
console.log(`R107 COMMIT-OFFER: sittings=${sittings} offered=${offered} picked=${picked} promised=${promised} statedAfterPick=${statedAfterPick} neverOffered=${neverOffered} settled=${settled}`);
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : 'n/a';
console.log(`R348 REVISED COMMIT-OFFER: denom=${revDenom} neverOffered=${revNever} residual=${pct(revNever, revDenom)} probeExcluded=${probeExcluded} settledStateExcluded=${settledStateExcluded} established=${estNever}/${estDenom} (${pct(estNever, estDenom)}) unestablished=${unestNever}/${unestDenom} (${pct(unestNever, unestDenom)}) oldResidual=${pct(neverOffered, sittings)}`);
console.log(`R371 COMMIT-OFFER (binding): denom=${r371Denom} neverOffered=${r371Never} residual=${pct(r371Never, r371Denom)} endMootExcluded=${endMootExcluded} endMootNever=${endMootNever} statedNever=${statedNever}`);
for (const r of rows) {
  console.log(`  ${r.seed} d${r.day} offered=${r.offered} picked=${r.picked} resolution=${r.resolution}` +
    (r.settled ? ' settled=true' : '') +
    (r.probe ? ' probe=true' : '') +
    (r.favorStart ? ` favorStart=${r.favorStart}` : '') + (r.favorEnd ? ` favorEnd=${r.favorEnd}` : '') +
    (r.settledByState ? ' settledByState=true' : '') +
    (r.refusal ? ` refusal="${r.refusal}"` : ''));
}
