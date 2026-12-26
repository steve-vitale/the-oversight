// node -r cards-probe.js cards-run.js <seed> <arm>: the nofood test's own probe call, 30 days playloop
const PROBE = require(process.cwd() + '/scripts/goals-probe.js');
PROBE.probe({ seed: Number(process.argv[2]), policyName: 'playloop', days: 30, arm: process.argv[3] }).then(o => { process.stdout.write('RESULT ' + JSON.stringify({ n: o.foodAnswers, lapsed: o.foodLapsed, hungry: o.hungry, maxHungryDays: o.maxHungryDays, lowPantryDays: o.lowPantryDays, asks: o.asks }) + '\n'); process.exit(0); }, e => { console.error(e); process.exit(2); });
