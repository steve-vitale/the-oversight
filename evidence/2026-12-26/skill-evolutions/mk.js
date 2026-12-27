// Make scripts/goals-probe-evo.js in a lean root: goals-probe plus evo-count (agent tool).
const fs=require('fs'),path=require('path');const root=process.argv[2];let s=fs.readFileSync(path.join(root,'scripts/goals-probe.js'),'utf8').replace(/\r\n/g,'\n');
const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('anchor '+a);s=s.replace(a,()=>b)};
rep("const start = landingOf(G, man);","const start = landingOf(G, man);\n  const EC = require('./evo-count.js')(G);");
rep("try { sample(); } catch (e) { warn('sample', e); }","try { sample(); } catch (e) { warn('sample', e); }\n      try { EC.dayEnd(); } catch (e) { warn('evocount', e); }");
rep("told: A.told, heard, abilityDefs,","told: A.told, heard, abilityDefs, evocount: EC.out(),");
rep("const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));","const pmod = require(path.join(__dirname, 'policies', (['maker','merchant','caregiver'].includes(policyName) ? 'livelihood' : policyName) + '.js'));");
fs.writeFileSync(path.join(root,'scripts/goals-probe-evo.js'),s);fs.copyFileSync(path.join(__dirname,'evo-count.js'),path.join(root,'scripts/evo-count.js'));
