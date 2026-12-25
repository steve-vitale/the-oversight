// Which wave 4 and 5 bodies one press can send off: node talk.js, from the tree's root.
const R=process.cwd(),K=require(R+'/scripts/godpath/lib.js'),F=require(R+'/scripts/lib/fight-fixture.js');
(async()=>{const G=await K.load({seed:7});G.say=()=>{};const o=[];
for(const m of G.data.monsters.filter(x=>x.wave>=4))for(const alone of[false,true]){const t=m.campaignOnly||G.isTitan(m.id);if(!t&&alone)continue;let mf=null;try{mf=t?F.meetTitan(G,m.id,{known:true,late:true,alone}):F.meet(G,m.id,{known:true,late:true,party:3});}catch(e){o.push([m.id,alone,'x '+e.message.slice(0,60)]);continue;}if(!mf){o.push([m.id,alone,'no fight']);continue;}
G.state.scholar.abilities=[];for(const a of['peacemaker','intimidating_presence'])K.giveAbility(G,a,{force:true});
const c=G.fightChoices().choices.filter(c=>/walk_in|stare_down/.test(c.id)).map(c=>c.id.split(':')[2]+' | '+c.promise);
let ended=0,n=0;const st=JSON.stringify(G.tbfight.fighters.map(x=>[x.fled,x.alive]));
o.push([m.id,t?(alone?'titan, alone':'titan, with a march'):'',mf.fearless||(m.fearless?1:0)?'fearless':'',mf.hp,c.join(' ; ')||'neither offered']);G.tbfight=null;}
for(const x of o)console.log(x.join(' | '));process.exit(0)})();
