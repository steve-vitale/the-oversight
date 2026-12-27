// Make scripts/goals-probe-count.js in a lean root: goals-probe plus the pair count (agent tool).
const fs=require('fs'),path=require('path');const root=process.argv[2];let s=fs.readFileSync(path.join(root,'scripts/goals-probe.js'),'utf8').replace(/\r\n/g,'\n');
const rep=(a,b)=>{if(s.split(a).length!==2)throw Error('anchor '+a);s=s.replace(a,()=>b)};
rep("const start = landingOf(G, man);","const start = landingOf(G, man);\n  const SC = require('./syn-count.js')(G);");
rep("try { sample(); } catch (e) { warn('sample', e); }","try { sample(); } catch (e) { warn('sample', e); }\n      try { SC.dayEnd(); } catch (e) { warn('syncount', e); }");
rep("told: A.told, heard, abilityDefs,","told: A.told, heard, abilityDefs, syncount: SC.out(),");
rep("const pmod = require(path.join(__dirname, 'policies', policyName + '.js'));","const pmod = require(path.join(__dirname, 'policies', (['maker','merchant','caregiver'].includes(policyName) ? 'livelihood' : policyName) + '.js'));");
fs.writeFileSync(path.join(root,'scripts/goals-probe-count.js'),s);fs.copyFileSync(path.join(__dirname,'syn-count.js'),path.join(root,'scripts/syn-count.js'));
