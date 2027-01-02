"""Captura cada estado en varios anchos e idiomas. python pruebas/estados.py <carpeta> [parte 0-2]"""
import os,sys
K=int(sys.argv[2]) if len(sys.argv)>2 else None
from playwright.sync_api import sync_playwright
o=sys.argv[1]; os.makedirs(o,exist_ok=True); U=os.environ.get('URL','http://127.0.0.1:8170/')
with sync_playwright() as p:
    b=p.chromium.launch()
    for l,w,h in (A:=(('ja',1440,900),('en',1440,900),('ja',390,844),('en',390,844),('en',320,640),('ja',900,700),('ja',844,390),('ja',1920,1080)))[K::3] if K is not None else A:
        c=b.new_context(viewport={'width':w,'height':h},has_touch=w<861,is_mobile=w<861); pg=c.new_page(); err=[]; n=f'{o}/{l}{w}_'
        pg.on('pageerror',lambda e:err.append(str(e)[:300])); pg.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None)
        pg.goto(f'{U}?lang={l}'); pg.wait_for_function('window.app',timeout=30000); pg.wait_for_timeout(1500); pg.screenshot(path=n+'1inicio.png')
        pg.locator('.lista button').nth(0).click(); pg.wait_for_selector('.dia',timeout=30000); pg.wait_for_timeout(1300); pg.screenshot(path=n+'2viaje.png')
        pg.locator('.corta').click(); pg.wait_for_selector('.zonas',timeout=40000); pg.wait_for_timeout(1700); pg.screenshot(path=n+'3corte.png'); print(l,w,pg.inner_text('#cuenta').replace('\n',' '))
        pg.locator('.corta').click(); pg.wait_for_selector('.corta:not(.pon):not([disabled])'); pg.evaluate("app.ve({v:'lugar',i:app.b.est.map((e,i)=>[e,i,app.d.mesh[i][3]]).filter(x=>x[0]===4).sort((a,b)=>b[2]-a[2])[0][1]})"); pg.wait_for_selector('.dia',timeout=40000); pg.wait_for_timeout(1300); pg.screenshot(path=n+'4lugar.png')
        pg.evaluate('app.metodo()'); pg.wait_for_timeout(300); pg.screenshot(path=n+'5metodo.png')
        print(l,w,'desborde',pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'errores',err); c.close()
    b.close()
