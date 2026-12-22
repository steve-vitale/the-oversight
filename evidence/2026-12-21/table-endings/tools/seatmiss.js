const {rows}=require('./sum.js');
for (const r of rows.filter(r=>r.sit!=null)) { const d=(r.sitSnap||{}).seatDetail||{}; const L=(r.sitSnap||{}).ladder||{};
 const miss=[]; if(!(d.w1>=5&&d.w2>=5&&d.w3>=4&&d.w4>=3&&d.w5>=2)) miss.push('waves '+[d.w1,d.w2,d.w3,d.w4,d.w5].join('/')); if(!(d.contestsN>=3)) miss.push('contests '+d.contestsN); if(!(d.crisesN>=3)) miss.push('crises '+d.crisesN); if(d.rank && !(d.rank==='national'||d.rank==='global')) miss.push('rank '+d.rank); if(!(d.stage>=2)) miss.push('stage '+d.stage); if(!d.foodDeeds) miss.push('foodDeeds'); if(!(L.peak>=3)) miss.push('ladderPeak '+L.peak); if(!L.capstone) miss.push('capstone');
 console.log(r.policy, r.seed, r.seat, 'full-seat missing:', miss.join('; ')||'-', '| waits', JSON.stringify(r.ctx)); }
