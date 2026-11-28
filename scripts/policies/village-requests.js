'use strict';
// The normal person card offers a handoff/report only within speaking
// distance. This layer uses that same readiness and paid action. It does
// not teleport to a giver, seek a hidden creek, or make food for the request.
// Explicit 0 preserves the previous controller for a same-Game comparison.
function answerNearbyRequest(G,ctx){
  if(process.env.COMPETENT_VILLAGE_REQUESTS==='0')return;
  if(G.over||G.inCombat()||G.pendingEncounter||G.state.activeContest)return;
  const q=G.state.scholar.activeQuest;
  if(!q||!G.villageQuestStatus||!G.completeVillageQuest)return;
  const status=G.villageQuestStatus(q.giver);
  if(!status?.ready)return;
  const result=G.completeVillageQuest(q.giver,q);
  if(result?.ok&&G.state.scholar.activeQuest!==q){
    const counts=ctx.villageRequests||(ctx.villageRequests={bring:0,visit:0});
    counts[q.type]++;
  }
}
module.exports={answerNearbyRequest};
