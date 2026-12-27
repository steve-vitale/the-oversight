import json,glob,random,re
R={}
for f in glob.glob('rows/*.json'):
    m=re.match(r'rows.(before|after)-(\w+)-(\d)-(\d+).json',f)
    try:r=json.load(open(f))
    except Exception:print('bad',f);continue
    if 'err' in r:print(f,r['err'][:100]);continue
    R[(m[1],m[2],m[3],m[4])]=r
print(len(R)); rnd=random.Random(1); S=sorted({k[3] for k in R})
def line(cells,name,f):
    d={s:[f(R[('after',)+c+(s,)])-f(R[('before',)+c+(s,)]) for c in cells] for s in S}
    B=sorted(sum(sum(d[s]) for s in rnd.choices(S,k=len(S)))/len(S)/len(cells) for _ in range(4000))
    t=lambda a:sum(f(R[(a,)+c+(s,)]) for c in cells for s in S)
    print(f"  {name:14}{t('before'):8.0f}{t('after'):8.0f}  {(t('after')-t('before'))/len(S)/len(cells):+.2f} [{B[100]:.2f}, {B[3899]:.2f}]")
M=[('rounds',lambda r:r['rounds']),('won',lambda r:r['res'] in('won','routed')),('bearer dead',lambda r:r['bDead']),('fallen',lambda r:r['down']),('bearer hp',lambda r:r['bLost']),('helper hp',lambda r:r['hLost']),('turns stood',lambda r:r['stood']),('asked to stand',lambda r:r['asks']),('strikes',lambda r:r['struck'])]
C=[(k,n) for k in('nip','slow','mix') for n in '13']
for cells,t in [(C,'ALL SIX')]+[([c],' '.join(c)) for c in C]:
    print(t)
    for n,f in M: line(cells,n,f)
