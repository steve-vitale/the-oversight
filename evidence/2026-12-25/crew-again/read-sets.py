# Both sets, before (b) and after (a): python read-sets.py night nightnw
import json,re,sys,glob,random,collections
P=['716201','716205','716209','716210'];S=[str(s) for s in range(716301,716309)]
def load(d):
    R={}
    for w in 'ba':
        for p in P:
            for s in S:
                L=[json.loads(l) for l in open(f'{d}/{w}-{p}-{s}.jsonl',encoding='utf8') if l.strip()]
                A=[x for x in L if 'res' in x]; assert A,(d,w,p,s)
                R[w,p,s]=dict(att=len(A),done=any(x.get('done') for x in L),lost=A[-1]['res']=='lost',down=sum(a['down'] for a in A),down1=A[0]['down'],rounds=sum(a['rounds'] for a in A),rounds1=A[0]['rounds'],longest=max(a['rounds'] for a in A),help=sum(a['helpers'] for a in A),open=sum(a['res'] is None for a in A),ends=collections.Counter(a['res'] for a in A),why=collections.Counter(re.sub(r':\d+\) <.*','',re.sub(r'^.*?(\w+\.js:\d+).*',r'\1',w[3])) for a in A for w in a['why']),short=any(x.get('none') for x in L),nights=sum(1 for x in L if 'night' in x),first=A[0]['res'],bh=A[0]['b0']-A[0]['hp'],early=sum(a['res'] in('routed',) for a in A))
    return R
M=[('attempts','att'),('helpers brought, all attempts','help'),('rounds','rounds'),('rounds, first attempt','rounds1'),('helpers fallen','down'),('helpers fallen, first attempt','down1'),('crew finished','done'),('bearer killed','lost'),('march too small to go on','short'),('fights that never ended','open')]
rnd=random.Random(1)
for d in sys.argv[1:]:
    R=load(d);print('\n==',d)
    for n,k in M:
        D={p:[R['a',p,s][k]-R['b',p,s][k] for s in S] for p in P};B=[]
        for _ in range(4000):
            x=[]
            for p in rnd.choices(P,k=4):x+=rnd.choices(D[p],k=8)
            B.append(sum(x)/32)
        B.sort();t=lambda w,p=None:sum(R[w,q,s][k] for q in ([p] if p else P) for s in S)
        print(f"{n:32}{t('b'):6}{t('a'):6}  a run {(t('a')-t('b'))/32:+.2f} [{B[100]:+.2f},{B[3899]:+.2f}]  by party",[(t('b',p),t('a',p)) for p in P])
    for w in 'ba':
        X=[R[w,p,s] for p in P for s in S];s_=lambda k:sum(x[k] for x in X)
        print(w,'fallen an attempt %.2f, per 100 rounds %.1f; '%(s_('down')/s_('att'),100*s_('down')/s_('rounds')),'finished in',dict(sorted(collections.Counter(x['att'] for x in X if x['done']).items())),'longest',max(x['longest'] for x in X),'ends',dict(sum((x['ends'] for x in X),collections.Counter())),'left by',dict(sum((x['why'] for x in X),collections.Counter())))
