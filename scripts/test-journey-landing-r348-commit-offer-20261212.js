// Proof: r348 revised commit-offer denominator (analyze-landing-r107).
// Synthetic corpus: 1 live offered, 1 live never-offered (unestablished),
// 1 probe never-offered (excluded), 1 settled-by-state silent never-offered
// (excluded — the r344 Marcus shape), 1 settled spoken-line (excluded via
// fallback when no state line). Expect old: sittings=5 neverOffered=3
// settled=1; revised: denom=2 never=1 residual=50.0% probeExcluded=1
// settledStateExcluded=2.
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'r348-co-'));
const mk = (day, lines) => fs.writeFileSync(
  path.join(dir, `journey-landing-r62-transcript-202101-day${day}.txt`), lines.join('\n'));
mk(1, ['menu (turn 1): [dlg:commit] [dlg:help]', 'YOU: [dlg:commit]',
  'want final: id=ask_favor stage=2 resolution=promised',
  'r348 favor-state: start=open end=promised probe=none']);
mk(2, ['menu (turn 1): [dlg:help]',
  'want final: id=ask_favor stage=0 resolution=unestablished',
  'r348 favor-state: start=open end=open probe=none']);
mk(3, ['R53 TOPIC PROBE sitting: topic asks first', 'menu (turn 1): [dlg:help]',
  'want final: id=ask_favor stage=0 resolution=unestablished',
  'r348 favor-state: start=open end=open probe=topic']);
mk(4, ['menu (turn 1): [dlg:help]',
  'want final: id=ask_favor stage=2 resolution=stated',
  'r348 favor-state: start=fulfilled end=fulfilled probe=none']);
mk(5, ['menu (turn 1): [dlg:help]',
  'THEM: "It\'s already handled — the food I needed. Thank you for asking."',
  'want final: id=ask_favor stage=0 resolution=unestablished']);
const out = execFileSync('node',
  [path.join(__dirname, 'analyze-landing-r107-commit-offer.js'), dir], { encoding: 'utf8' });
console.log(out);
const checks = [
  'sittings=5', 'neverOffered=3', 'settled=1',
  'denom=2', 'residual=50.0%', 'probeExcluded=1', 'settledStateExcluded=2',
  'established=0/1', 'unestablished=1/1', 'oldResidual=60.0%',
];
let fail = 0;
for (const c of checks) {
  if (!out.includes(c)) { console.log('FAIL missing: ' + c); fail++; }
  else console.log('ok: ' + c);
}
console.log(fail ? `PROOF FAIL ${fail}` : 'PROOF PASS');
process.exit(fail ? 1 : 0);
