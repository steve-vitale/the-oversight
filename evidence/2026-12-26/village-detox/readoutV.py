import json,math,sys
# readoutV.py: the village-detox 16 (Sahel named cohort), by its terms.
# A = O3 (lead/next 76a0f69ae8), B = N (the branch); bots alike on both arms.
D=sys.argv[1] if len(sys.argv)>1 else 'D:/owtmp/w11/arms/outV'
L=lambda a,p,s: json.load(open(f'{D}/{a}-{p}-{s}.json',encoding='utf8'))
def ci(xs):
  n=len(xs); m=sum(xs)/n; sd=math.sqrt(sum((x-m)**2 for x in xs)/(n-1)) if n>1 else 0
  t=2.131 if n==16 else 2.0; return m, m-t*sd/math.sqrt(n), m+t*sd/math.sqrt(n)
seeds=range(726301,726317)
for p in ['capable','playloop']:
  rd=[];hd=[];lost=[0,0];dth=[0,0];won=[0,0];hungry=[0,0];days=[0,0]
  mv=[0,0];mb=[0,0];iv=[0,0];ib=[0,0];vu=[[0,0],[0,0]];harm=[0,0];vill=[0,0]
  vd={'calls':0,'nightsWithRoots':0,'nightsCookKnew':0,'started':0,'finished':0};ce={'detoxUnits':0,'fermenting':0,'spoiledDetoxUnits':0};pdx=[0,0];err=[0,0]
  for s in seeds:
    o=L('O3',p,s); n=L('N',p,s)
    rd.append(n['residentDays']-o['residentDays']); hd.append(n['hungry']-o['hungry'])
    for i,x in enumerate([o,n]):
      e=x['exposure']; g=e.get('grain',{})
      lost[i]+=bool(x['communityLost']); dth[i]+=e.get('bearerDeaths',0); won[i]+=bool(x['won']); hungry[i]+=x['hungry']; days[i]+=x['day']
      mk=e.get('mKcal',{}); mv[i]+=mk.get('village',0); mb[i]+=mk.get('bearer',0)
      it=e.get('intake',{}); iv[i]+=it.get('npc',0); ib[i]+=it.get('player',0)
      vu[i][0]+=sum(v.get('villageRawUnits',0) for v in g.values()); vu[i][1]+=sum(v.get('villageCookedUnits',0) for v in g.values())
      harm[i]+=sum(v.get('bearerHarmed',0) for v in g.values()); vill[i]+=sum(v.get('villageSickWithIt',0) for v in g.values())
      pdx[i]+=e.get('playerDetox',0); err[i]+=e.get('errors',0)
    for k in vd: vd[k]+=n['exposure'].get('vdetox',{}).get(k,0)
    for k in ce: ce[k]+=n['exposure'].get('counterEnd',{}).get(k,0)
  m,lo,hi=ci(rd); hm,hlo,hhi=ci(hd)
  sh=lambda a,b: (100.0*a/b) if b else 0.0
  print(f"Sahel {p}: resident-days B-A {m:+.2f} [{lo:+.2f}, {hi:+.2f}] | hungry B-A {hm:+.2f} [{hlo:+.2f}, {hhi:+.2f}] ({hungry[0]}->{hungry[1]}) | lost {lost[0]}->{lost[1]} | bearer deaths {dth[0]}->{dth[1]} | wins {won[0]}->{won[1]} | days {days[0]}->{days[1]}")
  print(f"   staple share (manioc kcal / eaten kcal): village {sh(mv[0],iv[0]):.2f}% -> {sh(mv[1],iv[1]):.2f}% | bearer {sh(mb[0],ib[0]):.2f}% -> {sh(mb[1],ib[1]):.2f}% | village manioc units raw/cooked {vu[0]} -> {vu[1]}")
  print(f"   detox (B): nights with roots {vd['nightsWithRoots']}, cook knew {vd['nightsCookKnew']}, started {vd['started']}, finished {vd['finished']} | counter at the end: waiting {ce['detoxUnits']} (fermenting {ce['fermenting']}), spoiled {ce['spoiledDetoxUnits']} | bearer detoxes {pdx[0]}->{pdx[1]} | bearer harmed by manioc {harm[0]}->{harm[1]} | villagers ill with it {vill[0]}->{vill[1]} | probe errors {err[0]}/{err[1]}")
