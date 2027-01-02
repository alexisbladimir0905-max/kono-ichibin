"""Letra propia, recortada a los caracteres que usa la página. python letra.py <carpeta con Regular.ttf, Bold.ttf y OFL.txt>"""
import sys,glob,os,shutil
from fontTools import subset
o=sys.argv[1]; T=''.join(open(f,encoding='utf8').read() for f in glob.glob('site/js/*.js')+glob.glob('site/data/*.json')+['site/index.html']); U={ord(c) for c in T if ord(c)>31}|set(range(32,127))|set(range(0x3041,0x30ff))|{0x3000,0x2192}
os.makedirs('site/letra',exist_ok=True)
for n,w in(('Regular',400),('Bold',700)):
    p=subset.Options(); p.flavor='woff2'; p.layout_features=['*']; f=subset.load_font(f'{o}/{n}.ttf',p); s=subset.Subsetter(p); s.populate(unicodes=U); s.subset(f); subset.save_font(f,f'site/letra/bizud-{w}.woff2',p); print(w,len(U),os.path.getsize(f'site/letra/bizud-{w}.woff2')//1024,'KB')
shutil.copy(f'{o}/OFL.txt','site/letra/OFL.txt')
