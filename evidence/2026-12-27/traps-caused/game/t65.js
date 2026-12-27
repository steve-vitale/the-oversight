// preload, read only (w5 2026-12-27): game on the ground, counted every tenth dawn after the traps, by whose ground it is. Small = land animals up to 4,000 kcal (what a snare holds); big = the rest on land.
const H=require(process.env.ROOT+'/scripts/sim-harness.js'),fs=require('fs');const L=H.loadGame;
H.loadGame=async function(...a){const r=await L.apply(this,a);const G=r.Game||r;const Z={at:[],err:[],caught:{}};
const ck=f=>{try{f()}catch(e){if(Z.err.length<10)Z.err.push(String(e&&e.stack||e).slice(0,300))}};let kind=null;
const count=()=>{const v=G.state.village,hx=v.px??4,hy=v.py??4,T=G.map.tiles;kind=kind||new Map(G.data.animals.map(q=>[q.id,q.waterAffinity==='in'||!(q.calories>0)?null:q.calories<=4000?'s':'b']));
 const O=(G.state.otherVillages||[]).filter(o=>o.x!=null&&!o.dead&&!(o.population<=0));const m=(x,y,p,q)=>Math.abs(x-p)+Math.abs(y-q);
 // [tiles with game known, small, big, tiles with no small game]
 const B={haven2:[0,0,0,0],haven4:[0,0,0,0],theirs:[0,0,0,0],wires:[0,0,0,0],rest:[0,0,0,0]};
 for(let y=0;y<T.length;y++)for(let x=0;x<T[y].length;x++){const t=T[y][x];if(!t.wildlife||(G.isWildTile&&!G.isWildTile(x,y)))continue;let s=0,b=0;for(const [i,c] of Object.entries(t.wildlife)){const k=kind.get(i);if(k==='s')s+=c;else if(k==='b')b+=c}
  const h=m(x,y,hx,hy),put=k=>{const q=B[k];q[0]++;q[1]+=s;q[2]+=b;if(!s)q[3]++};
  put(h<=2?'haven2':h<=4?'haven4':O.some(o=>m(x,y,o.x,o.y)<=2)?'theirs':'rest');if((t.traps||[]).some(q=>q.owner&&q.owner!=='home'))put('wires')}
 Z.at.push([G.state.scholar.day,B,O.length])};
const c0=G.checkTraps;let n=0;G.checkTraps=function(){const o=c0.apply(this,arguments);ck(()=>{if(n++%10===0)count()});return o};
process.on('exit',()=>{ck(count);Z.theirs=(G.state.snareLog||{}).theirs||0;fs.writeFileSync(process.env.TRACE+'.t65',JSON.stringify(Z))});return r};
