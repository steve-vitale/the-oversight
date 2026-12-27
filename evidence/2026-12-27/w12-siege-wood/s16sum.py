import json,statistics as S,collections,sys,gzip
D,A,B,lo,hi,OUT=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]
L=lambda a,p,s,o=1: json.load(open(f'{D}/{a}/{p}-{s}-obs{o}.json',encoding='utf-8'))
P=lambda a,p,s: json.load(open(f'{D}/{a}/{p}-{s}-obs1.pkg.json',encoding='utf-8'))
won=lambda r: bool(r.get('won')); fell=lambda r: bool(r.get('over')) and not won(r)
end=lambda r: r['days'] if fell(r) else len(r['residentsByDay'])
res={'neutral':{}}
for a in (A,B):
  for p in ('capable','playloop'):
    res['neutral'][a+'/'+p]=open(f'{D}/{a}/{p}-{lo}-obs0.json','rb').read()==open(f'{D}/{a}/{p}-{lo}-obs1.json','rb').read()
print('neutral',res['neutral'])
def wood(q):
  ds=q['days']; m=collections.Counter()
  m['upkeepDays']=len(ds); m['coldNights']=sum(x['cold'] for x in ds); m['coldMuster']=sum(1 for x in ds if x['cold'] and x['cause']=='muster')
  m['coldOther']=m['coldNights']-m['coldMuster']; m['musterDays']=sum(x['must'] for x in ds); m['shutDays']=sum(1 for x in ds if x['must'] and not x['yard'])
  m['seenDays']=sum(1 for x in ds if x.get('siege')=='seen'); m['laidInMusterDays']=sum(1 for x in ds if x.get('siege')=='muster')
  m['cut']=sum(x['cut'] for x in ds); m['burned']=sum(x['burned'] for x in ds); m['mended']=round(sum(x.get('mended',0) for x in ds),1)
  firstShut=[];prev=False
  for x in ds:
    s=x['must'] and not x['yard']
    if s and not prev: firstShut.append(x['fuel0'])
    prev=s
  m['sieges']=len(firstShut); m['fuelAtShutSum']=sum(f or 0 for f in firstShut)
  return m,firstShut
for pol in ['capable','playloop']:
  diffs=[];sf=fs=0;M={A:collections.Counter(),B:collections.Counter()};per=[];lost=[]
  for s in range(lo,hi+1):
    a,b=L(A,pol,s),L(B,pol,s); T=min(end(a),end(b))
    d=sum(b['residentsByDay'][:T])-sum(a['residentsByDay'][:T]); diffs.append(d)
    sf+=(not fell(a)) and fell(b); fs+=fell(a) and not fell(b)
    if fell(b) and not fell(a): lost.append({'seed':s,'day':b.get('days'),'deathCauses':b.get('deathCauses'),'communityLost':b.get('communityLost'),'famineLost':b.get('famineLost')})
    row={'seed':s,'d':d}
    for arm,r in ((A,a),(B,b)):
      q=P(arm,pol,s); m=M[arm]; w,fsh=wood(q)
      m['won']+=won(r); m['fell']+=fell(r); m['residentDays']+=r.get('residentDays',0); m['humanDeaths']+=r.get('humanDeaths',0); m['warn']+=q['warn']
      m.update(w)
      for k,v in (r.get('deathCauses') or {}).items(): m['death_'+k]+=v
      row[arm]={'won':won(r),'fell':fell(r),'end':end(r),'rd':r.get('residentDays'),'coldMuster':w['coldMuster'],'seen':w['seenDays'],'fuelAtShut':fsh}
    per.append(row)
  m=S.mean(diffs); sd=S.stdev(diffs); h=2.131*sd/len(diffs)**0.5 if sd else 0
  res[pol]={'paired_mean':round(m,1),'ci95':[round(m-h,1),round(m+h,1)],'guard1_pass':not (m+h<0),'stand_fall':sf,'fall_stand':fs,'guard2_pass':(sf-fs)<2,'lostInB':lost,'A':dict(M[A]),'B':dict(M[B]),'perSeed':per}
  print(f"== {pol}: B-A {m:+.1f} [{m-h:+.1f}, {m+h:+.1f}] g1 {'pass' if not m+h<0 else 'FAIL'}; s->f {sf} f->s {fs} g2 {'pass' if sf-fs<2 else 'FAIL'}; lost {lost}")
  for arm in (A,B): print('  ',arm,dict(sorted(M[arm].items())))
  for r in per: print('   ',r['seed'],r['d'],{k:r[A][k] for k in ('won','fell','end','coldMuster','seen','fuelAtShut')},{k:r[B][k] for k in ('won','fell','end','coldMuster','seen','fuelAtShut')})
with gzip.open(OUT,'wt',encoding='utf-8') as f: json.dump(res,f)
