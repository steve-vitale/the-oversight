// Hunt observer (agent tool, read-only): strikes and kills per species, hunted kcal apex vs prey, carcasses by how.
module.exports = function (G) {
  const C = { strikes: {}, kills: {}, kcal: { apex: 0, prey: 0 }, apexKills: 0, carcass: {} };
  let landed = 0; const lk = G.landKill; G.landKill = function () { landed++; return lk.apply(this, arguments); };
  const ha = G.huntAnimal;
  G.huntAnimal = function () {
    const a = this.state.scholar.animal; const id = a && a.id; const l0 = landed;
    const r = ha.apply(this, arguments);
    if (id && r !== null) {
      C.strikes[id] = (C.strikes[id] || 0) + 1;
      if (landed > l0) {
        const def = (this.data.animals || []).find(x => x.id === id) || {};
        const apex = !!(this.isRegionPredator && this.isRegionPredator(id));
        C.kills[id] = (C.kills[id] || 0) + 1;
        C.kcal[apex ? 'apex' : 'prey'] += def.calories || 0; if (apex) C.apexKills++;
      }
    }
    return r;
  };
  const fc = G.foodCarcass;
  G.foodCarcass = function (animal, kcal, day, how) {
    try { const apex = !!(animal && this.isRegionPredator && this.isRegionPredator(animal.id)); const k = (apex ? 'apex:' : 'prey:') + (how || '?'); C.carcass[k] = C.carcass[k] || { n: 0, kcal: 0 }; C.carcass[k].n++; C.carcass[k].kcal += kcal || 0; } catch (e) { console.error('[hko] carcass', e); }
    return fc.apply(this, arguments);
  };
  // The run's ending, by kind (lead 2026-12-27): the harness's over-other hides Table walks, lone deaths,
  // a failed mantle and the road's end; Havens lost is G.villageLost only.
  let mantleFailed = false; const cw = console.warn;
  console.warn = function () { try { if (/the mantle could not pass/.test(String(arguments[0]))) mantleFailed = true; } catch (e) { cw('[hko] warn', e); } return cw.apply(this, arguments); };
  const ending = () => {
    const st = G.state || {}, re = st.runEnd || null, road = st.road || null;
    let T = null; try { T = typeof G.tableState === 'function' ? G.tableState() : null; } catch (e) { cw('[hko] table', e); }
    let reason = null; try { reason = G.runEndReason ? G.runEndReason() : null; } catch (e) { cw('[hko] reason', e); }
    let kind;
    if (!G.over) kind = 'day-cap';
    else if (G.villageLost) kind = 'village-lost' + (re && re.why ? ':' + re.why : '');
    else if (G.loneDeath || (re && re.reason === 'lone-death')) kind = 'lone-death';
    else if (mantleFailed) kind = 'mantle-failed';
    else if (T && T.result === 'won') kind = 'table-won';
    else if (T && T.result === 'downgraded') kind = 'table-downgraded';
    else if (T && T.result === 'rockbottom') kind = 'table-rockbottom';
    else if (road && road.endReason && !road.active) kind = 'road:' + road.endReason;
    else kind = 'other:' + (reason || '?');
    return { kind, reason, over: !!G.over, won: !!G.won, villageLost: !!G.villageLost, loneDeath: !!G.loneDeath, mantleFailed, tableResult: T ? T.result || null : null, roadEnd: road ? road.endReason || null : null, day: (st.scholar || {}).day || null };
  };
  return { out: () => Object.assign({}, C, { ending: ending() }) };
};
