'use strict';
// Actual DOM-free renderer, with the real data definitions. No Game substitute
// or gameplay fixture: the browser calls these same presentation functions.
const vm=require('vm'),K=require('./lib'),T=K.reporter('regional visual coverage'),plants=K.readJSON('src/data/plants.json'),monsters=K.readJSON('src/data/monsters.json'),source=K.readSrc('src/js/sprites.js'),context={console,Math:Object.create(Math)};
context.Math.random=()=>{throw Error('Rendering must not consume gameplay RNG');};context.globalThis=context;vm.createContext(context);vm.runInContext(source,context);context.Scattering.Game={data:{plants}};const S=context.Scattering.Sprites,before=JSON.stringify(plants),regional=S.regionalPlantIds?.()||[];
T.ok('eighty missing regional species and two generic-chain collisions have explicit art',regional.length===82&&regional.includes('cowpea')&&regional.includes('peanut'));
T.ok('every actual plant has a three-stage visual chain',plants.every(p=>S.chainFor(p.id)?.length===3));
T.ok('regional species resolve to their own identified asset',regional.every(id=>S.chainFor(id)[2]===id&&S.plantSprite(id,2,'plant')===S.get(id)));
T.ok('unidentified regional plants do not reveal their specific asset',regional.every(id=>S.plantSprite(id,0,'plant')!==S.get(id)));
T.ok('examined regional categories do not reveal species or hazard tags',regional.every(id=>{const c=S.chainFor(id);return c[1]!==id&&!['toxic','safe','poison'].includes(c[1])&&S.plantSprite(id,1,'plant')===S.get(c[1]);}));
T.ok('no safety flag is used as a visual identity',plants.every(p=>!S.chainFor(p.id).some(n=>['toxic','safe','poison'].includes(n))));
T.ok('regional species have distinct authored SVG bodies',new Set(regional.map(id=>S.get(id))).size===regional.length);
T.ok('every monster has distinct calm and aggro assets',monsters.every(m=>{const a=S.monsterSprite(m.id,false),b=S.monsterSprite(m.id,true);return a&&b&&a!==b;}));
T.ok('every generated or literal asset is exposed to SVG validation',S.ids?.().length>300&&regional.every(id=>S.ids().includes(id)));
T.ok('rendering does not modify gameplay data or expanded taxonomies',before===JSON.stringify(plants));
const legacy=K.readJSON('evidence/2026-10-17/regional-visual-legacy.json'),hash=x=>require('crypto').createHash('sha256').update(x).digest('hex');
// Redrawn on purpose since the record, each pinned to its new drawing: words
// too small to read at 36px (bbcf0b95bd, 2026-12-24; test-fight-sprite-words).
const redrawn={
  chorus_line_aggro:'c965c55859f9521c7644ae860384071baf4d4ea08bd4c756262d3c6f93ba6cc6',
  eulogy_aggro:'27bb86ee4ba51730dc59987d2ca75be9dcd424350a831236b89f315d65f7721d',
  finale_aggro:'5a280603cd844742c91692383e2c76f175304830b115d8b3a714cdd5eaddee78',
  finale_crew_aggro:'9fafba1e2ceac49c0945f66c9f596cce054e3df30a9393f29e138415a0c57c99',
  finale_opening_aggro:'46f0ff56f694690f4ea8944670d69988902fffed2ac3892590bcf5f2206988bf',
  network_heart_aggro:'8933448d32c4fe4a679211b2dc9ee5d46c150dc42ea57db3d856a9ec28fbbb8b',
  nielsen_aggro:'e964b252f924dce8b0a833e3fdd3ba1001027b037e6582e15400681bb96a1196',
  spoiler_aggro:'f74db476109eab9b11e25248ae5fc5d2521047ac69add5e3fb1c98ffcea80132',
  timeslot_calm:'cbe8349b94d8e32f092e7d393b2f140d4b919ed1ccd5a57600d3a4d9de7c678c',
  timeslot_aggro:'a3732109e6f6022b6916b1b9fcbe266715ad269ca67f06783cf4a5edf2d4849a',
};
T.ok('all 372 recorded assets, including taro, keep their exact SVG, or the one they were redrawn to',Object.keys(legacy.sprites).length===372&&Object.entries(legacy.sprites).every(([id,h])=>S.get(id)&&hash(S.get(id))===(redrawn[id]||h)));
T.ok('the redrawn list names only recorded assets that really changed',Object.entries(redrawn).every(([id,h])=>legacy.sprites[id]&&legacy.sprites[id]!==h));
T.done();
