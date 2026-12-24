'use strict';
const fs=require('fs'),path=require('path'),K=require('./lib'),T=K.reporter('coalition-scale');
(async()=>{
 const G=await K.load({seed:7});K.newRun(G);
 const links=G.hierarchyState();links.length=0;
 for(const v of G.state.otherVillages){G.genVillageRoster(v);v.opinion=30;links.push({primary:'haven',subordinate:v.id,status:'active',trust:90,arrears:0,theirSpeaker:{id:v.roster.find(r=>r.age>=18).id,name:'Speaker'}});}
 G.state.titans={omens:{herald:{stage:2}},musters:{},slain:{},cast:null};
 // titanghost B1: a located titan is a PLACED titan — place the Herald
 // before the call (the combat monster is still spawned at the site below).
 G.spawnWorldMonster('herald',7,4,{titan:true});
 const muster=G.soundTitanCall('herald'),site=G.titanPlacementTile(3);
 G.map.px=site.x;G.map.py=site.y;G.state.scholar.insideHaven=false;G.genDetail(site.x,site.y);
 G.state.scholar.mx=4;G.state.scholar.my=4;
 G.spawnWorldMonster({id:'herald'},site.x,site.y,{titan:true});
 const origin={mx:G.state.scholar.mx,my:G.state.scholar.my,bearer:G.villagerId};
 G.startCombat('herald');
 const f=G.tbfight,m=f.fighters.find(x=>x.kind==='monster'),p=G.tbFighter('p'),C=globalThis.Scattering.combat;
 T.ok('a real coalition enters the declared dense battlefield',G.tbGridSize()===24&&f.fighters.filter(x=>x.kind==='ally').length===muster.allies.length);
 T.ok('the titan owns a real ten-by-ten body, not an enlarged decorative sprite',G.fighterSize(m)===10&&G.fighterTiles(m).length===100);
 T.ok('the huge body fits the arena without terrain or fighter overlap',G.tbCanOccupy(m,m.mx,m.my));
 T.ok('player remains outside the monster body',!G.targetCovers({tiles:G.fighterTiles(m)},p.mx,p.my));
 T.ok('NPC reach uses the visible far edge of the titan',C.distanceToBody(m.mx+10,m.my+9,m)===1);
 T.ok('targeting accepts the far corner of the actual body',G.targetCovers({tiles:G.fighterTiles(m)},m.mx+9,m.my+9));
 T.ok('the far corner also blocks an actual player move',!G.tbCanOccupy(p,m.mx+9,m.my+9));
 const side=[[m.mx+10,m.my+9],[m.mx+9,m.my+10],[m.mx-1,m.my+9],[m.mx+9,m.my-1]].find(([x,y])=>G.tbCanOccupy(p,x,y));
 if(!side)throw Error('Prepared arena has no legal far-edge witness');
 p.mx=side[0];p.my=side[1];
 const line=G.tbPatternCells(m,{type:'line',length:3},p.mx,p.my);
 T.ok('a real line starts at the near body edge and reaches a far-side target',line.some(c=>c.cx===p.mx&&c.cy===p.my));
 const burst=G.tbPatternCells(m,{type:'burst',radius:1},p.mx,p.my);
 T.ok('the titan burst surrounds its whole body including the far edge',burst.some(c=>c.cx===p.mx&&c.cy===p.my)&&burst.some(c=>c.cx===m.mx&&c.cy===m.my-1));
 T.ok('large attack footprints are bounded and deduplicated',burst.every(c=>c.cx>=0&&c.cy>=0&&c.cx<24&&c.cy<24)&&new Set(burst.map(c=>c.cx+','+c.cy)).size===burst.length);
 T.ok('extended arena single attacks do not vanish past the old map edge',G.tbPatternCells(m,{type:'single'},22,22).some(c=>c.cx===22&&c.cy===22));
 T.ok('ordinary pattern default retains its nine-cell bound',C.patternCells({type:'single'},4,4,22,22).length===0);
 T.ok('invalid saved body sizes cannot create an unbounded footprint',G.fighterSize({battleSize:Infinity,mdef:{size:1}})===1&&G.fighterSize({battleSize:100000,mdef:{size:1}})===1);
 T.ok('the huge attacker can see an enemy next to its far edge',C.nearestEnemy([m,p],m).d===1);
 const source=fs.readFileSync(process.env.SCALE_APP_SOURCE||path.join(K.ROOT,'src/js/app.js'),'utf8').replace(/\r\n/g,'\n');
 const body=source.match(/  function combatActionsHTML\([^\n]*\) \{[\s\S]*?\n  \}\n/);
 // combatActionsHTML calls the module-level combatBarHTML (2026-12-18: the
 // ability actions are listed once, on the combat bar); extract both.
 const barBody=source.match(/  function combatBarHTML\(\) \{[\s\S]*?\n  \}\n/);
 const actions=new Function('Game','esc','monsterSpriteHtml',(barBody?barBody[0]:'')+body[0]+';return combatActionsHTML;')(G,String,()=> '');
 T.ok('actual action renderer enables Strike beside the huge body far from its anchor',!actions({}).match(/id="c-strike"[^>]*disabled/));
 T.ok('the real Strike caller accepts that body-edge target',G.tbPlayerStrike(m.key)===true&&p.acted);
 const stepBody=source.match(/  function moveStepHook\([^\n]*\) \{[\s\S]*?\n  \}\n/);
 const step=new Function('Game','MoveAnim','moveSig',stepBody[0]+';return moveStepHook;')(G,{clearHold(){}},()=> 'prepared-input');
 p.mx=8;p.my=22;p.moveLeft=3;p.acted=false;G.state.scholar.mx=8;G.state.scholar.my=22;
 T.ok('actual dpad handler crosses the old column-eight boundary inside the arena',step({dx:1,dy:0}).moved&&p.mx===9&&p.my===22&&p.moveLeft===2);
 T.ok('each human still occupies one battlefield cell',f.fighters.filter(x=>x.kind==='ally'||x.kind==='player').every(x=>G.fighterSize(x)===1));
 T.ok('all recruited people retain separate legal positions',new Set(f.fighters.filter(x=>x.kind==='ally'||x.kind==='player').map(x=>x.mx+','+x.my)).size===muster.allies.length+1);
 const hp=m.hp;p.mx=22;p.my=22;G.state.scholar.mx=22;G.state.scholar.my=22;m.hp-=7;
 const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)||null,setItem:(k,v)=>saves.set(k,v),removeItem:k=>saves.delete(k),key:i=>[...saves.keys()][i]||null,get length(){return saves.size;}};
 G.save();const key=G.state.runKey;
 T.ok('actual save and Continue restore the large battlefield',G.load(key)&&G.tbGridSize()===24);
 const restored=G.tbfight,rm=restored&&restored.fighters.find(x=>x.kind==='monster');
 T.ok('Continue retains the body, wounds, and player location',rm&&G.fighterSize(rm)===10&&rm.hp===hp-7&&G.tbFighter('p').mx===22&&G.tbFighter('p').my===22);
 T.ok('Continue retains the battlefield origin for safe return',restored.coalitionArena?.origin?.bearer===origin.bearer);
 const corpse=G.registerDeath({kind:'monster',monsterId:'herald',name:'Prepared battlefield corpse',mx:22,my:22,cause:'prepared mapping fixture',items:[{itemId:'proof-loot',units:1}]});
 G.tbEnd('fled');
 const sc=G.state.scholar,legal=G.villagerId===origin.bearer&&sc.mx>=0&&sc.my>=0&&sc.mx<=8&&sc.my<=8&&!G.cellProps(G.genDetail(site.x,site.y)[sc.my][sc.mx]).blocks&&!G.tbfight;
 T.ok('leaving the expanded field returns the same bearer to legal world coordinates',legal);
 // Changed 2026-12-23 (blind study 1 item I): it used to be the exact square you
 // set out from, which can be right beside the thing you just fled.
 const it=G.worldMonsters().find(m=>m.id==='herald'&&m.tx===site.x&&m.ty===site.y),far=(x,y)=>Math.max(Math.abs(x-it.mx),Math.abs(y-it.my));
 T.ok('and farther from what you fled than where you set out, or out of its sight',!!it&&(far(sc.mx,sc.my)>far(origin.mx,origin.my)||!G.canSee(it.mx,it.my,sc.mx,sc.my)),it&&{it:[it.mx,it.my],you:[sc.mx,sc.my],origin});
 T.ok('battlefield corpse and its actual loot return to a reachable world square',corpse.mx>=0&&corpse.mx<=8&&corpse.my>=0&&corpse.my<=8&&!G.cellProps(G.genDetail(G.map.px,G.map.py)[corpse.my][corpse.mx]).blocks&&corpse.items[0].itemId==='proof-loot'&&corpse.items[0].units===1);
 T.done();
})().catch(e=>{console.error(e.stack);process.exitCode=1;});
