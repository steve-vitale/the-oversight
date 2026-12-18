const fs=require('fs');for(const f of fs.readdirSync((process.argv[2] || '.')).filter(f=>f.endsWith('.json'))){const j=JSON.parse(fs.readFileSync(require('path').join(process.argv[2] || '.', f)));const A=j.A;
console.log(f, j.plan, JSON.stringify(j.cls), (j.abilities||[]).map(a=>a.id).join(','));
console.log('  fights',A.fights,'withAllies',A.withAllies,'firstStrike',A.firstStrike,'results',JSON.stringify(A.results));
console.log('  dealt: you',Math.round(A.pDealt),'allies',Math.round(A.aDealt),'other',Math.round(A.otherDealt),'| taken: you',Math.round(A.pTaken),'allies',Math.round(A.aTaken),'| monster hits on you/allies',A.monsterTargets.p,'/',A.monsterTargets.ally);
console.log('  your strikes',A.pStrikes,'per strike',(A.pDealt/Math.max(1,A.pStrikes)).toFixed(1),'abilities in fight',A.abil,JSON.stringify(A.abilInFight));
console.log('  byAllies',JSON.stringify(Object.fromEntries(Object.entries(A.byAllies).map(([k,b])=>[k,{n:b.n,won:b.won,youDealt:Math.round(b.pD),alliesDealt:Math.round(b.aD),youTaken:Math.round(b.pT),alliesTaken:Math.round(b.aT)}]))));}
