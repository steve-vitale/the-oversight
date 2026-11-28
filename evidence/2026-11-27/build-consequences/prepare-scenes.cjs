'use strict';
const fs=require('fs'),path=require('path'),z=require('zlib');
function capture(file){const c=JSON.parse(fs.readFileSync(file));return JSON.parse(z.gunzipSync(Buffer.from(c.gzipBase64,'base64')));}
const garden=capture(path.join(__dirname,'run-a-0013.capture.json'));
fs.writeFileSync(path.join(__dirname,'prepared-garden.json'),JSON.stringify({scope:'Unedited committed natural day-eight snapshot after Long Table and before Drink/Cultivate. Green Thumb and the planted Chickweed were earned in Run A. Replaying the snapshot is a prepared regression, not a second natural attainment.',key:garden.key,raw:garden.rawCommitted})+'\n');
const prior=capture(path.join(__dirname,'../tile-outcomes/run-a-0011.capture.json')),state=JSON.parse(prior.rawCommitted),s=state.scholar;
state.run.map.px=6;state.run.map.py=4;s.mx=4;s.my=4;s.insideHaven=false;s.animal=null;s.health=100;s.kcal=2000;s.hydration=100;s.dayTicks=32;
state.run.map.tiles[4][6].detail=Array.from({length:9},()=>Array(9).fill('grass'));
state.worldMonsters=(state.worldMonsters||[]).filter(m=>!(m.tx===6&&m.ty===4));
const thief={id:'lockpick_raccoon',tx:6,ty:4,mx:5,my:4};state.worldMonsters.push(thief);s.monster=thief;
if(s.equipped.melee?.itemId!=='machete')throw Error('The starting Machete must come from the actual pre-loss snapshot');
fs.writeFileSync(path.join(__dirname,'prepared-thief.json'),JSON.stringify({scope:'Prepared native encounter UI regression. Derives from committed natural day six before the loss. Moves to a visited forest, flattens its detail, puts a native raccoon adjacent, removes the animal, and sets health100/food2000/hydration100/tick32. Retains the actual owned Machete and food. No forced RNG, replaced action, granted counter knowledge or forced ending.',key:prior.key,raw:JSON.stringify(state)})+'\n');
console.log('Wrote declared garden and thief regression scenes.');
