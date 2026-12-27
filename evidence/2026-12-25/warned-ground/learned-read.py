import json,random
random.seed(7)
import sys; R=sys.argv[1]+'/k-%s.jsonl' # folder of k-<build>-<mode>.jsonl; the packed file has them one after another with a build field
def rd(n):
  d={}
  for l in open(R%n):
    x=json.loads(l); k=(x['seed'],x['id'])
    if k in d: print('dup',n,k)
    d[k]=x
  return d
M=[('down',lambda x:x['down']),('ran',lambda x:x['ran']),('hLost',lambda x:x['hLost']),('bLost',lambda x:x['bLost']),('bDead',lambda x:int(x['bDead'])),('rounds',lambda x:x['rounds']),('won',lambda x:int(x['res']=='won')),('foe',lambda x:x['foe'] or 0)]
D={n:rd(n) for n in['pbase-play','pwg-play','pwr-play','pwr-none','pwr-all']}
def tot(n,f):
  r=[v for k,v in sorted(D[n].items()) if k[1]==f]
  res={}
  for x in r: res[x['res']]=res.get(x['res'],0)+1
  print(f'{n:11}{f:15} n{len(r)}',' '.join(f'{m} {sum(g(x) for x in r)}' for m,g in M),res,'helpers',sum(x['n'] for x in r),'knew none',sum(x['knew'] is None for x in r))
def dif(a,b,f):
  ks=[k for k in D[a] if k[1]==f and k in D[b]]
  o=[]
  for m,g in M:
    d=[g(D[b][k])-g(D[a][k]) for k in ks]; X=sorted(sum(random.choices(d,k=len(d)))/len(d) for _ in range(5000))
    o.append(f'{m} {sum(d)/len(d):+.2f} [{X[125]:.2f}, {X[4874]:.2f}]')
  print(f'{a} -> {b} {f}:',' | '.join(o))
for f in['herald','finale_crew','finale_opening']:
  for n in['pbase-play','pwg-play','pwr-play']: tot(n,f)
  if f=='herald': tot('pwr-none',f);tot('pwr-all',f)
  dif('pbase-play','pwr-play',f);dif('pwg-play','pwr-play',f)
dif('pwr-none','pwr-play','herald');dif('pwr-play','pwr-all','herald')
