import os,sys,time
from playwright.sync_api import sync_playwright
l=sys.argv[1]; w,h=int(sys.argv[2]),int(sys.argv[3]); os.makedirs('salida',exist_ok=True); o='salida/od_'; U=os.environ.get('URL','http://127.0.0.1:8170/')
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':w,'height':h}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:300])); pg.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None)
    t=time.time(); pg.goto(f'{U}?lang={l}'); pg.wait_for_function('window.app',timeout=30000); print('carga',round(time.time()-t,1)); pg.wait_for_timeout(1500); n=f'{o}{l}{w}_'
    pg.screenshot(path=n+'1.png')
    t=time.time(); pg.locator('.lista button').nth(1).click(); pg.wait_for_selector('.dia',timeout=20000); print('viaje',round(time.time()-t,1)); pg.wait_for_timeout(1300); pg.screenshot(path=n+'2.png')
    t=time.time(); pg.click('.corta'); pg.wait_for_selector('.corta.pon',timeout=40000); print('corte',round(time.time()-t,1)); pg.wait_for_timeout(1700); pg.screenshot(path=n+'3.png'); print(pg.inner_text('#cuenta'))
    pg.click('.corta'); pg.wait_for_selector('.corta:not(.pon)'); pg.click('.vuelve')
    print('desborde',pg.evaluate('document.documentElement.scrollWidth-innerWidth'),'errores',err); b.close()
