"""Baja los GTFS de Kochi (CC BY 4.0) y los datos de 国土数値情報."""
import json,gzip,urllib.request as u,os
from concurrent.futures import ThreadPoolExecutor as T
r=open('datos/files.json','rb').read(); r=gzip.decompress(r) if r[:2]==b'\x1f\x8b' else r
b=[x for x in json.loads(r)['body'] if x['feed_pref_id']==39]
json.dump(b,open('datos/kochi.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
K='https://nlftp.mlit.go.jp/ksj/gml/data/'
J=[(f"datos/gtfs/{x['organization_id']}__{x['feed_id']}.zip",x['file_url']) for x in b]+[('datos/P04.zip',K+'P04/P04-20/P04-20_39_GML.zip'),('datos/P29.zip',K+'P29/P29-23/P29-23_39_GML.zip'),('datos/N03.zip',K+'N03/N03-2024/N03-20240101_39_GML.zip'),('datos/m500.zip',K+'m500r6/m500r6-24/500m_mesh_2024_39_GML.zip')]
def g(j):
    f,x=j
    if os.path.exists(f): return f,'ya'
    try:
        z=u.urlopen(u.Request(x,headers={'User-Agent':'Mozilla/5.0'}),timeout=50).read(); assert z[:2]==b'PK',z[:40]; open(f,'wb').write(z); return f,len(z)
    except Exception as e: return f,'MAL '+str(e)[:80]+' '+x
with T(8) as p: R=list(p.map(g,J))
print(sum(not str(r[1]).startswith('MAL') for r in R),'de',len(R)); [print(r) for r in R if str(r[1]).startswith('MAL') or 'gtfs' not in r[0]]
