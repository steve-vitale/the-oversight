// Make scripts/goals-probe-bc.js in a lean root: goals-probe plus evo-count and gc (agent tool, read-only observers).
const fs = require('fs'), path = require('path'); const root = process.argv[2];
let s = fs.readFileSync(path.join(root, 'scripts/goals-probe.js'), 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b) => { if (s.split(a).length !== 2) throw Error('anchor ' + a); s = s.replace(a, () => b); };
rep("const start = landingOf(G, man);", "const start = landingOf(G, man);\n  const EC = require('./evo-count.js')(G); const GC = require('./gc.js')(G);");
rep("try { sample(); } catch (e) { warn('sample', e); }", "try { sample(); } catch (e) { warn('sample', e); }\n      try { EC.dayEnd(); } catch (e) { warn('evocount', e); }");
rep("told: A.told, heard, abilityDefs,", "told: A.told, heard, abilityDefs, evocount: EC.out(), gc: GC.out(),");
rep("const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));", "const pmod = require(path.join(__dirname, 'policies', (['maker','merchant','caregiver'].includes(policyName) ? 'livelihood' : policyName) + '.js'));");
fs.writeFileSync(path.join(root, 'scripts/goals-probe-bc.js'), s);
for (const f of ['evo-count.js', 'gc.js']) fs.copyFileSync(path.join(__dirname, f), path.join(root, 'scripts', f));
