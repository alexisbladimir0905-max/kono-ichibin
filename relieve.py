"""Relieve de Kochi con las teselas de elevación del 国土地理院 -> site/data/relieve.webp"""
import math,io,json,numpy as np,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageFilter
Z=11;n=2**Z;X=lambda lo:(lo+180)/360*n;Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
W,E,S,N=132.35,134.45,32.62,33.95
x0,x1,y0,y1=int(X(W)),int(X(E)),int(Y(N)),int(Y(S))
def g(p):
    for z in('dem_png','demgm_png'):
        try: return p,np.array(Image.open(io.BytesIO(u.urlopen(u.Request(f'https://cyberjapandata.gsi.go.jp/xyz/{z}/{Z if z=="dem_png" else 8}/{p[0]}/{p[1]}.png',headers={'User-Agent':'Mozilla/5.0'}),timeout=20).read())).convert('RGB')).astype(np.int64)
        except Exception as e: r=str(e)
        break
    return p,None
A=np.full(((y1-y0+1)*256,(x1-x0+1)*256),np.nan)
with T(8) as p:
    R=list(p.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]))
for (x,y),a in R:
    if a is None: continue
    v=a[...,0]*65536+a[...,1]*256+a[...,2]; h=np.where(v<2**23,v*.01,(v-2**24)*.01); h[v==2**23]=np.nan; A[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=h
print('teselas',len(R),'vacías',sum(a is None for _,a in R),np.nanmax(A))
mar=np.isnan(A); H=np.where(mar,0,A); m=156543*math.cos(math.radians(33.3))/n
gy,gx=np.gradient(H,m); s=np.clip((.55*-gx*2.2+.55*gy*2.2+.75)/np.sqrt(1+(gx*2.2)**2+(gy*2.2)**2),0,1)
al=np.clip(H/1700,0,1); O=np.zeros(A.shape+(4,),np.uint8)
v=np.clip(s*1.05-al*.08,0,1); O[...,0]=196+v*56;O[...,1]=203+v*50;O[...,2]=201+v*50;O[...,3]=np.where(mar,0,255)
gh,gw=mar.shape; yy=np.minimum(np.arange(gh),np.arange(gh)[::-1])/330; xx=np.minimum(np.arange(gw),np.arange(gw)[::-1])/330
O[...,3]=(O[...,3]*np.clip(yy,0,1)[:,None]*np.clip(xx,0,1)[None,:]).astype(np.uint8)
im=Image.fromarray(O); f=lambda x:x/n*360-180; g2=lambda y:math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n))))
im=im.resize((im.width*3//4,im.height*3//4),Image.LANCZOS); im.save('site/data/relieve.webp',quality=82); json.dump({'o':f(x0),'e':f(x1+1),'n':g2(y0),'s':g2(y1+1),'w':im.width,'h':im.height},open('site/data/relieve.json','w')); print(im.size)
