import json,math,sys
D='D:/owtmp/w11/arms/outN'
L=lambda a,p,s: json.load(open(f'{D}/{a}-{p}-{s}.json',encoding='utf8'))
def ci(xs):
  n=len(xs); m=sum(xs)/n; sd=math.sqrt(sum((x-m)**2 for x in xs)/(n-1)) if n>1 else 0
  t=2.131 if n==16 else 2.0; return m, m-t*sd/math.sqrt(n), m+t*sd/math.sqrt(n)
for reg,seeds in [('Amazon',range(728101,728117)),('Sahel',range(728201,728217))]:
  for p in ['capable','playloop']:
    rd=[];lost=[0,0];dth=[0,0];won=[0,0];exp=0;harm=[0,0];vill=[0,0];det=[0,0];rawu=[0,0];known=[0,0];stash=[0,0];hungry=[0,0];days=[0,0]
    for s in seeds:
      o=L('O3',p,s); n=L('N',p,s)
      rd.append(n['residentDays']-o['residentDays'])
      for i,x in enumerate([o,n]):
        e=x['exposure']; g=e.get('grain',{})
        lost[i]+=bool(x['communityLost']); dth[i]+=e.get('bearerDeaths',0); won[i]+=bool(x['won']); hungry[i]+=x['hungry']; days[i]+=x['day']
        harm[i]+=sum(v.get('bearerHarmed',0) for v in g.values()); vill[i]+=sum(v.get('villageSickWithIt',0) for v in g.values())
        rawu[i]+=sum(v.get('bearerRawUnits',0) for v in g.values()); stash[i]+=sum(v.get('bearerStashUnits',0) for v in g.values()); det[i]+=e.get('playerDetox',0)
        mk=e.get('mKnown') or {}; known[i]+=sum(1 for v in mk.values() if v and (v['harm'] or v['level']>=2))
      if any(L(a,p,s)['exposure'].get('grain') for a in ['O3','N']): exp+=1
    m,lo,hi=ci(rd)
    print(f"{reg} {p}: exposure {exp}/16 | resident-days N-O {m:+.2f} [{lo:+.2f}, {hi:+.2f}] | lost {lost[0]}->{lost[1]} | bearer deaths {dth[0]}->{dth[1]} | wins {won[0]}->{won[1]} | hungry {hungry[0]}->{hungry[1]} | days {days[0]}->{days[1]}")
    print(f"   manioc: bearer raw units {rawu[0]}->{rawu[1]} (counter {stash[0]}->{stash[1]}) | bearer harmed {harm[0]}->{harm[1]} | villagers ill {vill[0]}->{vill[1]} | detoxes {det[0]}->{det[1]} | plants known (ill or L2) {known[0]}->{known[1]}")
