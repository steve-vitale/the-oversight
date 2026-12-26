"""readoutM.py [outdir]: the millet and sorghum 16 (Sahel), M against O2. Exposure first, then by grain, then the guards."""
import json, os, sys, math, statistics as st
OUT = sys.argv[1] if len(sys.argv) > 1 else 'outM'
SEEDS = list(range(727101, 727117)); T = 2.131  # t, 15 df
L = lambda a, p, s: json.load(open(os.path.join(OUT, f'{a}-{p}-{s}.json'), encoding='utf8'))
def ci(d):
    m = st.mean(d); h = T * st.stdev(d) / math.sqrt(len(d)); return m, m - h, m + h
def rd(a, b):
    ra, rb = a['residentsByDay'] or [], b['residentsByDay'] or []; n = min(len(ra), len(rb)); return sum(ra[:n]), sum(rb[:n])
lost = lambda r: 1 if (r.get('communityLost') or r.get('famineLost') or (r.get('runEnd') or '').startswith('village-lost')) else 0
G = ('Pearl millet', 'Sorghum')
K = ('villageMealsRaw', 'villageMealsCooked', 'villageRawUnits', 'villageCookedUnits', 'villageSickWithIt', 'bearerRawUnits', 'bearerCookedUnits', 'bearerHarmed', 'bearerCommunalHarmed')
ate = lambda r: any((r['exposure']['grain'].get(g) or {}).get(k, 0) > 0 for g in G for k in ('villageRawUnits', 'villageCookedUnits', 'bearerRawUnits', 'bearerCookedUnits'))
for pol in ('capable', 'playloop'):
    rows = [(L('O2', pol, s), L('M', pol, s)) for s in SEEDS]
    print(f'\n## {pol}: M (f64a3774b4) against O (f68a0f3f3b), both with the bot e46042fc01, Sahel, 16 seeds')
    print(f'regions: O {set(a["start"]["region"] for a, b in rows)}, M {set(b["start"]["region"] for a, b in rows)}; probe errors O {sum(a["exposure"]["errors"] for a, b in rows)} M {sum(b["exposure"]["errors"] for a, b in rows)}')
    exp = [i for i, (a, b) in enumerate(rows) if ate(a) or ate(b)]
    print(f'exposure: pairs where someone ate either grain {len(exp)}/16 (O runs {sum(ate(a) for a, b in rows)}, M runs {sum(ate(b) for a, b in rows)})')
    for g in G:
        for arm, idx in (('O', 0), ('M', 1)):
            t = {k: sum((r[idx]['exposure']['grain'].get(g) or {}).get(k, 0) for r in rows) for k in K}
            print(f'  {g} {arm}: ' + ', '.join(f'{k} {v}' for k, v in t.items()))
    for name, sub in (('all 16', range(16)), ('exposed', exp)):
        sub = list(sub)
        if len(sub) < 2: print(f'  {name}: too few pairs'); continue
        d = [rd(*rows[i])[1] - rd(*rows[i])[0] for i in sub]
        m, lo, hi = ci(d)
        dl = [lost(rows[i][1]) - lost(rows[i][0]) for i in sub]
        db = [rows[i][1]['exposure']['bearerDeaths'] - rows[i][0]['exposure']['bearerDeaths'] for i in sub]
        f = lambda x: f'{ci(x)[0]:+.2f} [{ci(x)[1]:+.2f}, {ci(x)[2]:+.2f}]'
        verdict = 'FAILS' if hi < 0 else 'holds'
        print(f'  {name} ({len(sub)} pairs): resident-days {m:+.2f} [{lo:+.2f}, {hi:+.2f}] {verdict}; lost Havens {f(dl)} {"FAILS" if ci(dl)[1] > 0 else "holds"}; bearer deaths {f(db)} {"FAILS" if ci(db)[1] > 0 else "holds"}')
    for arm, idx in (('O', 0), ('M', 1)):
        rr = [r[idx] for r in rows]; R = sum(r['residentDays'] for r in rr)
        print(f'  {arm}: wins {sum(1 for r in rr if r["won"])}; hunger per resident-day {sum(r["hungry"] for r in rr) / R:.4f}; resident kcal per head per day {sum(r["exposure"]["intake"]["npc"] for r in rr) / R:.0f}; human deaths {sum(r["humanDeaths"] or 0 for r in rr)}; lost {sum(lost(r) for r in rr)}')
