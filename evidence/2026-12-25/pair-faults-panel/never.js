const fs=require('fs');const P=['capable','playloop','maker','caregiver'];
const syn=JSON.parse(fs.readFileSync('root-cand/src/data/synergies.json','utf8'));const L=Array.isArray(syn)?syn:(syn.synergies||Object.values(syn));
const pd={},ld={};
for(const p of P)for(let s=78701;s<=78716;s++){const c=JSON.parse(fs.readFileSync('panel/cand-'+p+'-'+s+'.json')).syncount;
 for(const w of ['p','v']){for(const [k,v] of Object.entries((c.days||{})[w]||{}))pd[k]=(pd[k]||0)+v;for(const [k,v] of Object.entries((c.L||{})[w]||{}))ld[k]=(ld[k]||0)+v;}}
const rows=[];
for(const y of L){if(!y||!y.id)continue;const sets=y.requires_any||(y.requires?[y.requires]:null);if(!sets)continue;if(pd[y.id])continue;
 rows.push(y.id+': '+sets.map(set=>set.map(l=>l+'='+(ld[l]||0)).join('+')).join(' | '));}
const held=L.filter(y=>y&&y.id&&pd[y.id]).length;console.log('pairs held at least once:',held,'of',L.length,'; never held (cand, 64 runs):',rows.length);console.log(rows.join('\n'));
