"""Lo del 1-ene-2027: enlaces propios, botón atrás, zoom, leyenda, cifra por municipio y botón a la vista en el celular."""
import os,sys
from playwright.sync_api import sync_playwright
U=os.environ.get('URL','http://127.0.0.1:8170/'); r=[]
def v(n,x): r.append(bool(x)); print('BIEN' if x else 'MAL',n)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:300])); pg.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None)
    listo=lambda:pg.wait_for_function('window.app',timeout=30000)
    pg.goto(U+'?lang=ja'); listo(); pg.wait_for_timeout(500); t=pg.inner_text('.lema'); v('4,200 y 110','約4,200人' in t and '110便' in t); v('2,260','2,260便' in pg.inner_text('#cuerpo'))
    v('6 primeras como en el PDF',pg.evaluate("app.filas().slice(0,6).map(x=>{const c=app.cab(x.t);return Math.floor(c.h/60)+':'+String(c.h%60).padStart(2,'0')+' '+Math.round(x.v/10)*10}).join()")=='12:25 410,7:18 370,8:38 330,6:20 280,7:04 220,7:00 170')
    v('suma por municipio = total',pg.evaluate("(()=>{let s=0;const M=new Set(app.b.peso.flatMap(p=>p[3].map(i=>app.d.mesh[i][4])));for(const m of M){const I=new Set(app.b.peso.flatMap(p=>p[3]).filter(i=>app.d.mesh[i][4]===m));for(const i of I)s+=app.d.mesh[i][3]}return Math.abs(s-app.b.suma[4])<1})()"))
    pg.click('.primera'); pg.wait_for_selector('.dia'); h=pg.evaluate('location.hash'); v('dirección del viaje',h.startswith('#bin=')); pg.go_back(); pg.wait_for_selector('.lema'); v('atrás vuelve a la lista',pg.is_visible('.tabla')); pg.go_forward(); pg.wait_for_selector('.dia'); v('adelante',pg.is_visible('.corta'))
    pg.reload(); listo(); pg.wait_for_selector('.dia'); v('recargar conserva el viaje','12:25' in pg.inner_text('.gran')); pg.goto('about:blank'); pg.goto(U+'#bin=999999'); listo(); v('dirección mala no rompe',pg.is_visible('.lema'))
    k=pg.evaluate('app.mapa.v.k'); pg.click('#zoom button'); v('acercar',pg.evaluate('app.mapa.v.k')>k); pg.click('#zoom [data-z="0"]'); pg.wait_for_timeout(1100); v('todo',abs(pg.evaluate('app.mapa.v.k')-k)<1)
    pg.goto(U+'?lang=ja'); listo(); pg.focus('.primera'); pg.keyboard.press('Enter'); pg.wait_for_selector('.dia'); v('foco en el panel',pg.evaluate("document.activeElement.id")=='cuerpo'); pg.focus('.corta'); pg.keyboard.press('Enter'); pg.wait_for_selector('.zonas'); v('foco sigue en el botón',pg.evaluate("document.activeElement.matches('.corta')"))
    pg.goto(U+'?lang=ja'); listo(); pg.click('.primera'); pg.wait_for_selector('.dia'); pg.evaluate("document.querySelector('.corta').click();app.ve({v:'viaje',t:app.b.peso[5][0]})"); pg.wait_for_function("()=>!app.turno"); v('cambiar de viaje mientras calcula','410人' in pg.inner_text('#cuenta'))
    for l in('ja','en'):
      for w,h in((390,844),(375,667),(320,640),(844,390),(768,1024)):
        pg.set_viewport_size({'width':w,'height':h}); pg.goto(U+f'?lang={l}'); listo(); pg.click('.primera'); pg.wait_for_selector('.dia'); pg.wait_for_timeout(1000); q=pg.locator('.corta').bounding_box(); ok=q['y']+q['height']<=h
        pg.click('#clave button'); ok2=pg.is_visible('#clave li:last-child') and pg.evaluate("(()=>{const r=document.querySelector('#clave').getBoundingClientRect();return r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"); v(f'{l} {w}x{h} botón a la vista y leyenda entera',ok and ok2 and pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    v("sin errores",not err); print(err); b.close()
sys.exit(0 if all(r) else 1)
