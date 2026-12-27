'use strict';
const K=require('./lib'),fs=require('fs'),path=require('path'),T=K.reporter('boot data version');
(async()=>{
 const G=await K.load({seed:181031}),originalFetch=global.fetch,originalData=global.SCATTER_DATA,originalVersion=global.BUILD_VERSION,originalLocation=global.location;
 const requests=[],version='fixture-new-build',stale=[{id:'stale-old-plant'}];
 delete global.SCATTER_DATA;
 // Assigned after module evaluation, like build.js in the real script order.
 global.BUILD_VERSION=version;
 global.location={protocol:'https:',origin:'https://boot.test'};
 global.fetch=async(url,options)=>{
  requests.push({url,options});
  const u=new URL(url,'https://boot.test/');
  // An existing worker can serve the old unversioned response even when the
  // page asks for no-store. Versioned requests reach fresh definitions.
  const body=u.searchParams.get('v')===version
   ?JSON.parse(fs.readFileSync(path.join(K.ROOT,u.pathname.slice(1)),'utf8')):stale;
  return {ok:true,status:200,json:async()=>body};
 };
 try{
  const data=await G.init(),plan=require('../build-offline-assets').collect(K.ROOT);
  const stamp=JSON.parse(fs.readFileSync(path.join(K.ROOT,'version.json'),'utf8')).version;
  T.ok('real init loads current definitions despite an old worker cache',JSON.stringify(data.plants)===JSON.stringify(JSON.parse(fs.readFileSync(path.join(K.ROOT,'src/data/plants.json'),'utf8'))));
  // 49: stage-beats.json and early-variety.json (both 2026-11-15).
  // 47 on the merged tree: keepsakes.json and challenge-options.json (both 2026-11-14).
  // 50: difficulty-curve.json (2026-11-15, the difficulty curve).
  // 46, not 45: keepsakes (2026-11-14) added keepsakes.json to the boot data
  // list in game.js init() (lanes, levels, deed bond, inheritance share).
  // 45, not 44: pellet boost (2026-11-08) added pellet-boost.json to the
  // boot data list in game.js init() (the reactor's cost/lever data).
  // 44, not 43: ladder leg 2 (2026-11-08) added ladder-capstones.json to the
  // boot data list in game.js init() (leg-1 owed item — the browser otherwise
  // reads only the fallback mirror).
  // DESIGN CHANGE ON PURPOSE (2026-11-17): 50 -> 51, migration.json joins the
  // boot data (people are finite, Steve 2026-11-17).
  // DESIGN CHANGE ON PURPOSE (2026-11-19): 51 -> 52, roads.json joins the
  // boot data (the three roads, Steve 2026-11-19).
  // DESIGN CHANGE ON PURPOSE (2026-12-14): 52 -> 54, intuitions.json (growth
  // is felt, not named) and standoff.json (a monster on your place is a
  // live danger) join the boot data.
  // DESIGN CHANGE ON PURPOSE (2026-12-15): 54 -> 53, standoff.json leaves
  // the boot data (the standoff is played on the place's board, with no
  // odds table: Steve 2026-12-15).
  // DESIGN CHANGE ON PURPOSE (2026-12-15): 53 -> 54, place-lore.json (the
  // yield levels, set by simulation: scripts/place-lore-calibrate.js) joins
  // the boot data.
  // DESIGN CHANGE ON PURPOSE (2026-12-18): 55 -> 56, darkPulls.json (the
  // dark pulls through people, proposal part C) joins the boot data.
  // DESIGN CHANGE ON PURPOSE (2026-12-25): 56 -> 57, party-orders.json (how
  // much a blow must take before a helper told once to stand fast does so
  // again unasked) joins the boot data.
  T.ok('all required and optional JSON requests carry the late build stamp',requests.length===57&&requests.every(r=>new URL(r.url,'https://boot.test/').searchParams.get('v')===version),requests.length);
  T.ok('company favor rules load through the real versioned boot',JSON.stringify(data.favorRules)===JSON.stringify(JSON.parse(fs.readFileSync(path.join(K.ROOT,'src/data/favor-rules.json'),'utf8'))));
  T.ok('network misses bypass warm HTTP cache',requests.every(r=>r.options?.cache==='no-store'));
  T.ok('each boot data request has an exact generated offline key',requests.every(r=>plan.data.includes('./'+r.url.replace(version,encodeURIComponent(stamp)))));
  global.fetch=async()=>({ok:false,status:503,json:async()=>stale});
  let rejected=false;try{await G.init();}catch(e){rejected=/Data load failed:.*503/.test(e.message);}
  T.ok('failed required data cannot boot a misleading partial run',rejected);
 }finally{global.fetch=originalFetch;global.SCATTER_DATA=originalData;global.BUILD_VERSION=originalVersion;global.location=originalLocation;}
 T.done();
})().catch(e=>{console.error(e);process.exitCode=1;});
