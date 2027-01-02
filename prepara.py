"""GTFS de Kochi + población + hospitales -> site/data/kochi.json. Fecha analizada: python prepara.py 2027-01-13"""
import zipfile,json,re,csv,io,glob,math,sys,datetime,collections
F=datetime.date.fromisoformat(sys.argv[1] if len(sys.argv)>1 else '2027-01-13'); fd=F.strftime('%Y%m%d'); dia=F.strftime('%A').lower()
meta={f"{x['organization_id']}__{x['feed_id']}":x for x in json.load(open('datos/kochi.json',encoding='utf8'))}
KX=111320*math.cos(math.radians(33.5)); KY=110950
def d(a,b): return math.hypot((a[0]-b[0])*KX,(a[1]-b[1])*KY)
def mn(s): h,m,_=s.split(':'); return int(h)*60+int(m)
BA=dict(zip('あいうえおかきくけこがぎぐげごさしすせそざじずぜぞたちつてとだぢづでどなにぬねのはひふへほばびぶべぼぱぴぷぺぽまみむめもやゆよらりるれろわをんゔ',
 'a i u e o ka ki ku ke ko ga gi gu ge go sa shi su se so za ji zu ze zo ta chi tsu te to da ji zu de do na ni nu ne no ha hi fu he ho ba bi bu be bo pa pi pu pe po ma mi mu me mo ya yu yo ra ri ru re ro wa o n vu'.split()))
def roma(s):
    s=''.join(chr(ord(c)-96) if 'ァ'<=c<='ヶ' else c for c in s); o='';dob=False
    for c in s:
        if c=='っ': dob=True; continue
        if c in 'ゃゅょ' and o: v={'ゃ':'a','ゅ':'u','ょ':'o'}[c]; o=(o[:-1]+v if o.endswith(('shi','chi','ji')) else o[:-1]+'y'+v); continue
        if c in 'ぁぃぅぇぉ' and o: o=o[:-1]+{'ぁ':'a','ぃ':'i','ぅ':'u','ぇ':'e','ぉ':'o'}[c]; continue
        if c=='ー': continue
        x=BA.get(c,c)
        if dob and x: x=('t' if x[0]=='c' else x[0])+x; dob=False
        o+=x
    o=re.sub('ou','o',o); o=re.sub('oo','o',o); o=re.sub('uu','u',o)
    return ' '.join(w[:1].upper()+w[1:] for w in re.split(r'[\s　・]+',o) if w)
ROM={}
SUF=[('バスセンター','basusenta',' Bus Center'),('センター前','sentamae',' Center'),('センター','senta',' Center'),('広場','hiroba',' Plaza'),('駅前','ekimae',' Station'),('駅','eki',' Station'),('病院前','byoinmae',' Hospital'),('病院','byoin',' Hospital'),('役場前','yakubamae',' Office'),('役場','yakuba',' Office'),('営業所','eigyosho',' Depot'),('小学校前','shogakkomae',' School'),('中学校前','chugakkomae',' School'),('学校前','gakkomae',' School'),('神社前','jinjamae',' Shrine'),('空港','kuko',' Airport'),('大橋','ohashi',' Bridge')]
def ing(j,r):
    for a,b,c in SUF:
        if j.endswith(a) and re.sub('[ -]','',r).lower().endswith(b) and len(re.sub('[ -]','',r))>len(b):
            k=len(b); s=r
            while k: k-=s[-1] not in ' -'; s=s[:-1]
            return s.strip(' -')+c
    return r
stops=[];trips=[];lineas=[];formas=[];fk={};feeds=[];fuera=[]
for g in sorted(glob.glob('datos/gtfs/*.zip')):
    y=zipfile.ZipFile(g); N={n.split('/')[-1]:n for n in y.namelist()}; k=re.split(r'[\\/]',g)[-1][:-4]; M=meta[k]
    R=lambda f:list(csv.DictReader(io.TextIOWrapper(y.open(N[f]),'utf-8-sig'))) if f in N else []
    act={c['service_id'] for c in R('calendar.txt') if c['start_date']<=fd<=c['end_date'] and c[dia]=='1'}
    for c in R('calendar_dates.txt'):
        if c['date']==fd: (act.add if c['exception_type']=='1' else act.discard)(c['service_id'])
    T=[t for t in R('trips.txt') if t['service_id'] in act]
    if not T: fuera.append((M['organization_name'],M['feed_name'])); continue
    fi=len(feeds); feeds.append({'e':next((q['translation'] for q in R('translations.txt') if q['table_name']=='agency' and q['field_name']=='agency_name' and (q.get('language') or '')=='en'),''),'o':M['organization_name'],'n':M['feed_name'],'l':M['feed_license_id'],'u':M['feed_page_url']})
    S={s['stop_id']:s for s in R('stops.txt') if s.get('stop_lat')}; RT={r['route_id']:r for r in R('routes.txt')}
    ST=collections.defaultdict(list)
    for s in R('stop_times.txt'): ST[s['trip_id']].append(s)
    SH=collections.defaultdict(list)
    for s in R('shapes.txt'): SH[s['shape_id']].append((int(s['shape_pt_sequence']),float(s['shape_pt_lon']),float(s['shape_pt_lat'])))
    idx={}; TR={}
    for q in R('translations.txt'):
        if q['table_name']=='stops' and q['field_name']=='stop_name': TR.setdefault(q.get('record_id') or q.get('field_value'),{})[(q.get('language') or '').lower()]=q['translation']
    def par(i):
        if i not in idx: idx[i]=len(stops); stops.append((float(S[i]['stop_lon']),float(S[i]['stop_lat']),S[i]['stop_name'])); w=TR.get(i) or TR.get(S[i]['stop_name']) or {}; ROM[idx[i]]=w.get('ja-latn') or (roma(w['ja-hrkt']) if w.get('ja-hrkt') else w.get('en') or '')
        return idx[i]
    lk={}
    for t in T:
        q=[s for s in sorted(ST[t['trip_id']],key=lambda s:int(s['stop_sequence'])) if s.get('departure_time') or s.get('arrival_time')]
        if len(q)<2: continue
        r=RT[t['route_id']]
        if t['route_id'] not in lk: lk[t['route_id']]=len(lineas); lineas.append({'f':fi,'n':(r.get('route_long_name') or r.get('route_short_name') or '').strip(),'s':(r.get('route_short_name') or '').strip(),'t':int(r.get('route_type') or 3)})
        si=t.get('shape_id') or ''; z=(fi,si)
        if si and si in SH and z not in fk: fk[z]=len(formas); formas.append([(a,b) for _,a,b in sorted(SH[si])])
        trips.append({'l':lk[t['route_id']],'h':(t.get('trip_headsign') or '').strip(),'g':fk.get(z,-1),
          'q':[(par(s['stop_id']),mn(s.get('arrival_time') or s['departure_time']),mn(s.get('departure_time') or s['arrival_time']),(1 if s.get('pickup_type') in('1',) else 0)|(2 if s.get('drop_off_type') in('1',) else 0)) for s in q],'k':(fi,t.get('service_id'),t['block_id']) if t.get('block_id') else None,'b':1 if any(s.get('pickup_type')=='2' for s in q) else 0})
# paradas iguales de distintas empresas: mismo nombre a menos de 150 m, o cualquiera a menos de 50 m
lim=lambda n:re.sub(r'[\s　（(].*$','',n); padre=list(range(len(stops)))
def raiz(i):
    while padre[i]!=i: padre[i]=padre[padre[i]]; i=padre[i]
    return i
C=collections.defaultdict(list)
for i,s in enumerate(stops): C[(int(s[0]*KX//200),int(s[1]*KY//200))].append(i)
for (a,b),L in list(C.items()):
    v=[j for x in(-1,0,1) for w in(-1,0,1) for j in C.get((a+x,b+w),())]
    for i in L:
        for j in v:
            if j>i:
                e=d(stops[i],stops[j])
                if e<50 or (e<150 and lim(stops[i][2])==lim(stops[j][2])): padre[raiz(i)]=raiz(j)
gr=collections.defaultdict(list)
for i in range(len(stops)): gr[raiz(i)].append(i)
P=[];de={}
for L in gr.values():
    n=collections.Counter(lim(stops[i][2]) for i in L).most_common(1)[0][0]
    for i in L: de[i]=len(P)
    P.append([round(sum(stops[i][0] for i in L)/len(L),5),round(sum(stops[i][1] for i in L)/len(L),5),n,next((ing(lim(stops[i][2]),re.sub(r'[\s　]*[（(].*$','',ROM[i])) for i in L if lim(stops[i][2])==n and ROM[i]),'')])
for t in trips: t['q']=[(de[i],a,b,c) for i,a,b,c in t['q']]
# el mismo vehículo sigue como otro viaje: el pasajero no baja
BK=collections.defaultdict(list); sig=[]
for i,t in enumerate(trips):
    if t['k']: BK[(t['k'][0],t['k'][2])].append(i)
for L in BK.values():
    L.sort(key=lambda i:trips[i]['q'][0][2])
    for a,b in zip(L,L[1:]):
        x,y=trips[a]['q'][-1],trips[b]['q'][0]
        if x[0]==y[0] and 0<=y[2]-x[1]<=30: sig.append([a,b])
print('viajes que siguen en el mismo bus',len(sig))
def simp(p,e=12):
    if len(p)<3: return p
    a,b=p[0],p[-1]; ax,ay,bx,by=a[0]*KX,a[1]*KY,b[0]*KX,b[1]*KY; L=math.hypot(bx-ax,by-ay) or 1; m,k=0,0
    for i in range(1,len(p)-1):
        x,y=p[i][0]*KX,p[i][1]*KY; h=abs((bx-ax)*(ay-y)-(ax-x)*(by-ay))/L if L>1 else math.hypot(x-ax,y-ay)
        if h>m: m,k=h,i
    return simp(p[:k+1],e)[:-1]+simp(p[k:],e) if m>e else [a,b]
sys.setrecursionlimit(20000); formas=[[ (round(x,5),round(y,5)) for x,y in simp(f)] for f in formas]
# hospitales (病院) y población
H=[f for f in json.loads(zipfile.ZipFile('datos/P04.zip').read('P04-20_39_GML/P04-20_39.geojson'))['features'] if f['properties']['P04_001']==1]
hosp=[[*[round(c,5) for c in f['geometry']['coordinates']],f['properties']['P04_002'],int(f['properties'].get('P04_008') or 0)] for f in H]
x=zipfile.ZipFile('datos/m500.zip').read('500m_mesh_2024_39_GML/500m_mesh_2024_39.xml').decode('utf8'); mesh=[]
for b in re.findall(r'<ksj:estimatedPopulationMesh500m .*?</ksj:estimatedPopulationMesh500m>',x,re.S):
    G=lambda n:float((re.search(f'<ksj:{n}>([^<]*)<',b) or [0,0])[1] or 0); c=re.search(r'<ksj:meshCode>(\d+)',b)[1]; to=G('totalPopulationIn2025')
    if to<=0: continue
    la=int(c[:2])/1.5+int(c[4])/12+int(c[6])/120; lo=100+int(c[2:4])+int(c[5])/8+int(c[7])/80; h=int(c[8])-1; la+=(h//2)/240+1/480; lo+=(h%2)/160+1/320
    mesh.append([round(lo,5),round(la,5),round(to,1),round(G('over75YearsOldPopulationInOf2025'),1),re.search(r'administrativeAreaCode[^>]*>(\d+)',b)[1]])
N=json.loads(zipfile.ZipFile('datos/N03.zip').read('N03-20240101_39.geojson'))['features']; muni={};bord=[]
for f in N:
    p=f['properties']; muni[p['N03_007']]=(p.get('N03_004') or '')+(p.get('N03_005') or '')
    for r in f['geometry']['coordinates'][:1]:
        s=simp([tuple(c[:2]) for c in r[:len(r)//2]]+[],60)[:-1]+simp([tuple(c[:2]) for c in r[len(r)//2:]],60)
        if len(s)>5: bord.append([p['N03_007'],[(round(a,4),round(b,4)) for a,b in s]])
EST=[]
for f in json.loads(zipfile.ZipFile('datos/N02.zip').read('UTF-8/N02-24_Station.geojson'))['features']:
    p=f['properties']; c=f['geometry']['coordinates']; q=c[len(c)//2]
    if 132.4<q[0]<134.35 and 32.6<q[1]<33.95 and p['N02_004'] in('四国旅客鉄道','土佐くろしお鉄道','阿佐海岸鉄道'): EST.append([round(q[0],5),round(q[1],5),p['N02_005']])
print('estaciones',len(EST))
D={'sig':sig,'est':EST,'fecha':str(F),'feeds':feeds,'lineas':lineas,'paradas':P,'viajes':[[t['l'],t['h'],t['g'],[v for q in t['q'] for v in q],t['b']] for t in trips],'formas':formas,'hosp':hosp,'mesh':mesh,'muni':muni,'bordes':bord}
json.dump(D,open('site/data/kochi.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
print('redes',len(feeds),'sin servicio ese día',fuera); print('líneas',len(lineas),'viajes',len(trips),'paradas',len(stops),'->',len(P),'hospitales',len(hosp),'cuadros',len(mesh),'pob',round(sum(m[2] for m in mesh)),'75+',round(sum(m[3] for m in mesh)),'bordes',len(bord),sum(len(b[1]) for b in bord))
