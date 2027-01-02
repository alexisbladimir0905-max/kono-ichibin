"""Recorrido completo: municipio, lugar, reproducción, método, CSV, teclado, idioma."""
import os,sys
from playwright.sync_api import sync_playwright
os.makedirs('salida',exist_ok=True); o='salida/ou_'; U=os.environ.get('URL','http://127.0.0.1:8170/'); r=[]
def v(n,x): r.append(bool(x)); print('BIEN' if x else 'MAL',n)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:300])); pg.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None)
    pg.goto(U+'?lang=en'); pg.wait_for_function('window.app',timeout=30000)
    pg.select_option('#cuerpo select','39306'); pg.wait_for_timeout(1300); v('Umaji filtra',0<pg.locator('.lista button').count()<20); pg.screenshot(path=o+'1.png')
    pg.click('#play'); pg.wait_for_timeout(1500); a=pg.inner_text('#hora'); v('el reloj avanza',a!='7:15'); pg.click('#play')
    i=pg.evaluate("app.b.est.map((e,i)=>[e,i,app.d.mesh[i][3],app.d.mesh[i][4]]).filter(x=>x[0]===4&&x[3]==='39306').sort((a,b)=>b[2]-a[2])[0][1]")
    q=pg.evaluate("i=>app.mapa.a(app.mapa.mesh[i])",i); pg.mouse.move(q[0],q[1]); pg.wait_for_timeout(150); v('globo',pg.is_visible('#globo')); pg.mouse.click(q[0],q[1]); pg.wait_for_selector('.dia',timeout=15000); pg.wait_for_timeout(1300); pg.screenshot(path=o+'2.png'); v('agenda del lugar',pg.locator('.dia .uno').count()>=1)
    pg.locator('#ej [data-t]').first.click(); pg.wait_for_selector('.corta'); pg.wait_for_timeout(1200); pg.click('.corta'); pg.wait_for_selector('.zonas'); pg.wait_for_timeout(1500); pg.screenshot(path=o+'3.png'); v('zonas perdidas',pg.locator('.zonas li').count()>=1)
    pg.keyboard.press('Escape'); pg.wait_for_selector('.lema'); pg.locator('.lista button').nth(0).click(); pg.wait_for_selector('.corta:not([disabled])'); 
    if pg.locator('.corta.pon').count()==0: pg.click('.corta'); pg.wait_for_selector('.corta.pon')
    pg.keyboard.press('Escape'); pg.wait_for_selector('#cuenta button'); print(pg.inner_text('#cuenta')); pg.click('#cuenta button'); v('todo vuelve',pg.evaluate('app.mapa.apagada.size===0&&app.corte.size===0'))
    with pg.expect_download() as f: pg.click('#csv')
    t=open(f.value.path(),encoding='utf-8-sig').read(); v('csv',t.count('\n')>=1); print(t[:230])
    pg.click('#como'); pg.wait_for_timeout(300); pg.screenshot(path=o+'4.png'); v('método',pg.is_visible('#metodo')); pg.keyboard.press('Escape')
    pg.click('#idioma'); v('japonés','馬路村' in pg.inner_text('.lema')); v('sin errores',not err); print(err); b.close()
sys.exit(0 if all(r) else 1)
