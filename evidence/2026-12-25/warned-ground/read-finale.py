import json,glob,random,re,collections
R={}
bad=0
for f in glob.glob('rows/p*.json'):
    m=re.match(r'rows.(pbase|pwr)-(finale_\w+)-(\d+)-(\d+).json',f)
    try: r=json.load(open(f))
    except Exception: bad+=1;continue
    if 'err' in r or r.get('none'): bad+=1;print(f,r);continue
    R[(m[2],m[1],m[3],m[4])]=r
print('rows',len(R),'bad',bad)
rnd=random.Random(1)
M={'won':lambda r:r['res']=='won','routed/other':lambda r:r['res'] not in('won','lost'),'bearer dead':lambda r:r['bDead'],'fallen':lambda r:r['down'],'ran':lambda r:r['ran'],'helper hp':lambda r:r['hLost'],'bearer hp':lambda r:r['bLost'],'rounds':lambda r:r['rounds'],'foe left':lambda r:r['foe']}
for ID in('finale_crew','finale_opening'):
    P=sorted({k[2] for k in R if k[0]==ID});S=sorted({k[3] for k in R if k[0]==ID})
    print('\n',ID,P,collections.Counter((k[1],r['res']) for k,r in R.items() if k[0]==ID))
    for n,f in M.items():
        d={p:[f(R[(ID,'pwr',p,s)])-f(R[(ID,'pbase',p,s)]) for s in S if (ID,'pwr',p,s) in R and (ID,'pbase',p,s) in R] for p in P}
        B=[]
        for _ in range(4000):
            x=[]
            for p in rnd.choices(P,k=len(P)): x+=rnd.choices(d[p],k=len(d[p]))
            B.append(sum(x)/len(x))
        B.sort(); tot=lambda a:sum(f(r) for k,r in R.items() if k[0]==ID and k[1]==a)
        al=[x for p in P for x in d[p]]
        print(f"{n:13} {tot('pbase'):9.0f} {tot('pwr'):9.0f}  {sum(al)/len(al):+.2f} [{B[100]:.2f}, {B[3899]:.2f}]", ' by party', [(sum(f(R[(ID,a,p,s)]) for s in S if (ID,a,p,s) in R)) if n!='rounds' else '' for p in P for a in('pbase','pwr')])
