// Proof: r371 commit-offer denominator (r366 metric-review proposal).
// Favor end=moot sittings leave the binding denominator; a stated-meet
// never-offered sitting still counts (broken control: if the exclusion
// swallowed stated sittings too, residual would read 0 and this fails).
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'r371-commit-'));
function sit(seed, day, lines) {
  fs.writeFileSync(path.join(dir, `journey-landing-r62-transcript-${seed}-day${day}.txt`), lines.join('\n') + '\n');
}
const fin = r => `want final: id=ask_favor stage=1 resolution=${r}`;
// 1: moot-end, never offered -> excluded from r371 denom (counted in r348)
sit(1, 5, ['r348 favor-state: start=asked end=moot probe=false', 'THEM: Never mind the food I needed — we got it handled. Thanks anyway.', fin('stated')]);
// 2: stated-meet, never offered -> counts, residual numerator
sit(2, 6, ['r348 favor-state: start=asked end=asked probe=false', 'THEM: Meet me at the creek at dawn.', fin('stated')]);
// 3: offered + promised -> denominator only
sit(3, 7, ['r348 favor-state: start=asked end=promised probe=false', 'menu (1) [dlg:commit] I will do it', 'YOU: [dlg:commit] I will do it', fin('promised')]);
// 4: probe sitting -> excluded everywhere revised
sit(4, 8, ['R53 TOPIC PROBE sitting', 'r348 favor-state: start=asked end=asked probe=true', fin('stated')]);
// 5: settled at start -> excluded
sit(5, 9, ['r348 favor-state: start=moot end=moot probe=false', fin('stated')]);
const out = execFileSync('node', [path.join(__dirname, 'analyze-landing-r371-commit-offer.js'), dir], { encoding: 'utf8' });
console.log(out);
const checks = [
  ['r348 revised keeps moot-end (denom=3 never=2)', /R348 REVISED COMMIT-OFFER: denom=3 neverOffered=2/],
  ['r371 binding excludes moot-end (denom=2 never=1 residual=50.0%)', /R371 COMMIT-OFFER \(binding\): denom=2 neverOffered=1 residual=50\.0% endMootExcluded=1 endMootNever=1 statedNever=1/],
];
let fail = 0;
for (const [name, re] of checks) {
  const ok = re.test(out);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) fail++;
}
fs.rmSync(dir, { recursive: true, force: true });
console.log(fail ? 'PROOF FAIL' : 'PROOF PASS');
process.exit(fail ? 1 : 0);
