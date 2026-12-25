import json,glob,re,collections
R={}
for f in sorted(glob.glob('night/*.jsonl')):
    m=re.match(r'night.(\w)-(\d+)-(\d+)',f);L=[json.loads(l) for l in open(f,encoding='utf8') if l.strip()]
    if not L:continue
    A=[x for x in L if 'res' in x];no=[x for x in L if x.get('none')];N=[x['night'] for x in L if 'night' in x]
    done=any(x.get('done') for x in L)
    R[m.groups()]=dict(n=len(A),done=done,first=A[0]['res'],res=[a['res'] for a in A],down=sum(a['down'] for a in A),d1=A[0]['down'],r1=A[0]['rounds'],rounds=sum(a['rounds'] for a in A),max=max(a['rounds'] for a in A),lost=A[-1]['res']=='lost',none=[x.get('no') for x in no],nights=len(N),days=sum(x['days'] for x in N),hp=A[-1]['hp'],why=[w[3] for a in A for w in a['why']],start=[[z[0] for z in a['start']] for a in A],mus=[x['muster'] for x in N],h1=A[0]['helpers'],nf=sum(x['fights'] for x in N))
P=sorted({k[1:] for k in R if ('a',)+k[1:] in R and ('b',)+k[1:] in R})
print('pairs',len(P))
for p in P:
    for w in'ba':
        r=R[(w,)+p];print(w,*p,'DONE' if r['done'] else 'no  ',r['res'],'fell',r['down'],'max',r['max'],'muster',r['mus'],r['none'][:1])
for w in'ba':
    X=[R[(w,)+p] for p in P];s=lambda k:sum(x[k] for x in X)
    print(w,'finished',s('done'),'by attempt',dict(collections.Counter(x['n'] for x in X if x['done'])),'first',dict(collections.Counter(x['first'] for x in X)),'fell first',s('d1'),'fell all',s('down'),'rounds first',s('r1'),'all',s('rounds'),'longest',max(x['max'] for x in X),'bearer lost',s('lost'),'stopped',sum(bool(x['none']) for x in X))
    print('  how they left',collections.Counter(q for x in X for q in x['why']).most_common(8))
