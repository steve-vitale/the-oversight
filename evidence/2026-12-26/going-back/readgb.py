# readgb.py <dir> <from> <to>: going back's panel by its committed terms. Written 2026-12-26 before any counted result was opened.
# Shared window as goals-eval.js pairWindow. 95% intervals, pairs resampled. Refuses an incomplete set.
import json,sys,random,collections
D='D:/owtmp/w14/gap/gb2/'+sys.argv[1]+'/';S=range(int(sys.argv[2]),int(sys.argv[3])+1)
def L(a,s):
    p=D+'%s-capable-%d'%(a,s);rows=lambda e:[json.loads(l) for l in open(p+e,encoding='utf8') if l.strip()]
    j=json.load(open(p+'.json',encoding='utf8'))[0];d=rows('.days')[-1];end=d.get('runEnd');end=end.get('reason','') if isinstance(end,dict) else str(end or '')
    won=bool(d['won']) or end.startswith('table-won');b=d['residentsByDay']
    return dict(j=j,b=b,won=won,end=len(b) if won or not d['over'] else 180,idle=rows('.idle'),gone=rows('.gone'),cnt=rows('.cnt') if __import__('os').path.exists(p+'.cnt') else [],fights=rows('.fights'))
P=[]
for s in S:
    try:P.append((s,L('base',s),L('use',s)))
    except FileNotFoundError as e:print('missing',s)
if len(P)<len(S) and '--partial' not in sys.argv:sys.exit('incomplete: %d of %d, not read'%(len(P),len(S)))
def rd(x,y,k):T=min(x['end'],y['end']);return sum((x,y)[k]['b'][:T])
one={'* resident-days, shared window':None,
 '* lost Havens':lambda r:int(bool(r['j']['stop']['villageLost'])),
 '* stalled rounds, capped at 10':lambda r:sum(min(10,x['stallRounds']) for x in r['idle']),
 'stalled rounds, uncapped':lambda r:sum(x['stallRounds'] for x in r['idle']),
 'fights with a stall':lambda r:sum(x['stallRounds']>0 for x in r['idle']),
 'fights':lambda r:len(r['gone']),'Tables won':lambda r:int(r['won']),
 'bearers dead in a fight':lambda r:sum(bool(x['bDead']) for x in r['gone']),
 'helpers down in fights':lambda r:sum(x['down'] for x in r['fights']),
 'went back':lambda r:sum(x['back'] for x in r['gone']),'of them too hurt':lambda r:sum(x['hurt'] for x in r['gone']),
 'fights bearer left alone':lambda r:sum(x['alone']>0 for x in r['gone']),
 'and died there':lambda r:sum(x['alone']>0 and bool(x['bDead']) for x in r['gone'])}
out={}
for k,f in one.items():
    v=[(rd(a,b,0),rd(a,b,1)) if f is None else (f(a),f(b)) for _,a,b in P];d=[y-x for x,y in v];r=random.Random(1)
    B=sorted(sum(r.choices(d,k=len(d)))/len(d) for _ in range(10000));lo,hi=B[250],B[9749];out[k]=(lo,hi)
    print('%-34s before %7d  after %7d  a run %+.2f [%+.2f, %+.2f]'%(k,sum(x for x,_ in v),sum(y for _,y in v),sum(d)/len(d),lo,hi))
for t in sorted({x['t'] for _,a,b in P for r in(a,b) for x in r['cnt']}):print('titan',t,['%d fights'%sum(x['t']==t for _,*q in P for x in q[i]['cnt']) for i in(0,1)])
print('first slain (day passed) by arm:',{k:[sum(1 for _,*q in P if (q[i]['j']['extra'].get('first') or {}).get(k)) for i in(0,1)] for k in sorted({k for _,a,b in P for r in(a,b) for k in (r['j']['extra'].get('first') or {}) if 'lain' in k or 'etwork' in k or 'inale' in k})})
a,b,c=[out[k] for k in list(one)[:3]]
t=[a[1]>=0,not b[0]>0,c[1]<0]
print('terms: resident-days not wholly below zero',t[0],'| lost Havens not clearly up',t[1],'| capped stalls clearly down',t[2]);print('MAY MERGE' if all(t) else 'no harm shown, main claim not shown: the lead decides' if t[0] and t[1] else 'DOES NOT MERGE')
