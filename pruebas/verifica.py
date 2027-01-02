"""Segunda opinión: otra forma de calcular lo mismo (Dijkstra por horas, sin compartir código con nucleo.js)."""
import json,math,heapq,random,bisect,collections,sys
d=json.load(open('site/data/kochi.json',encoding='utf8')); b=json.load(open('site/data/base.json',encoding='utf8')); P=d['paradas']
KX=111320*math.cos(math.radians(33.5)); KY=110950
m=lambda a,c:math.hypot((a[0]-c[0])*KX,(a[1]-c[1])*KY); pie=lambda x:math.ceil(x*1.3/60)
V=[[(q[i],q[i+1],q[i+2],q[i+3]) for i in range(0,len(q),4)] for _,_,_,q,_ in d['viajes']]
S=collections.defaultdict(list)
for t,v in enumerate(V):
    for k,(s,a,z,f) in enumerate(v): S[s].append((z,t,k))
for L in S.values(): L.sort()
cer=lambda p,r:[(i,m(p,q)) for i,q in enumerate(P) if abs(p[1]-q[1])<.012 and m(p,q)<=r]
H=[cer(h,400) for h in d['hosp']]; hs={i for L in H for i,_ in L}; W={}
def vec(s):
    if s not in W: W[s]=[(i,max(3,pie(x))) for i,x in cer(P[s],300) if i!=s]
    return W[s]
SIG=dict(map(tuple,d['sig']))
def llega(ini,fuera,tope):
    """hora más temprana en cada parada, saliendo con ini={parada:hora}; pares (parada -> hora), solo llegadas en bus"""
    B=dict(ini); bus={}; q=[(t,s) for s,t in ini.items()]; heapq.heapify(q); usado={}
    while q:
        t,s=heapq.heappop(q)
        if t>B.get(s,9e9) or t>tope: continue
        L=S[s]
        for z,v,k in L[bisect.bisect_left(L,(t,-1,-1)):]:
            if v in fuera or V[v][k][3]&1 or usado.get(v,99)<=k: continue
            usado[v]=k; tr=list(V[v][k+1:]); u=v
            while u in SIG and SIG[u] not in fuera: u=SIG[u]; tr+=V[u][1:]
            for s2,a,_,f in tr:
                if f&2 or a>tope: continue
                if a<bus.get(s2,9e9): bus[s2]=a
                for n,x in [(s2,a+3)]+[(i,a+w) for i,w in vec(s2)]:
                    if x<B.get(n,9e9):
                        B[n]=x; heapq.heappush(q,(x,n))
    return bus
def puede(i,fuera=frozenset()):
    c=cer(d['mesh'][i],600); casa={s:pie(x) for s,x in c}; I=llega({s:360+w for s,w in casa.items()},fuera,690)
    for L in H:
        A=min((I[s]+pie(x) for s,x in L if s in I),default=9e9)
        if A>690: continue
        A=max(A,510); R=llega({s:A+90+pie(x) for s,x in L},fuera,1080)
        if any(R.get(s,9e9)+w<=1080 for s,w in casa.items()): return True
    return False
random.seed(int(sys.argv[1])); mal=0; n=0
E={k:[i for i,e in enumerate(b['est']) if e==k] for k in(2,3,4)}
for i in random.sample(E[4],8):
    u=b['dia'][str(i)][2]; ok=puede(i) and all(not puede(i,{t}) for t in u); n+=1; mal+=not ok
    if not ok: print('MAL 4',i,u,puede(i),[puede(i,{t}) for t in u])
for i in random.sample(E[2],4):
    ok=puede(i) and all(puede(i,{t}) for t in b['dia'][str(i)][1]); n+=1; mal+=not ok
    if not ok: print('MAL 2',i)
for i in random.sample(E[3],min(5,len(E[3]))):
    ok=not puede(i); n+=1; mal+=not ok
    if not ok: print('MAL 3',i)
print('comprobados',n,'distintos',mal)
