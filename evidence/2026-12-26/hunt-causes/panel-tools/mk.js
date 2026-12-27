// Make scripts/goals-probe-hk.js in a lean root: goals-probe plus hko.js (agent tool, read-only observer).
const fs = require('fs'), path = require('path'); const root = process.argv[2];
let s = fs.readFileSync(path.join(root, 'scripts/goals-probe.js'), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b) => { if (s.split(a).length !== 2) throw Error('anchor ' + a); s = s.replace(a, () => b); };
rep("const start = landingOf(G, man);", "const start = landingOf(G, man);\n  const GS = require('./hko.js')(G);");
rep("told: A.told, heard, abilityDefs,", "told: A.told, heard, abilityDefs, hk: GS.out(),");
rep("const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));", "const pmod = require(path.join(__dirname, 'policies', (['maker','merchant','caregiver'].includes(policyName) ? 'livelihood' : policyName) + '.js'));");
fs.writeFileSync(path.join(root, 'scripts/goals-probe-hk.js'), s);
fs.copyFileSync(path.join(__dirname, 'hko.js'), path.join(root, 'scripts', 'hko.js'));
