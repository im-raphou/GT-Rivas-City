import urllib.request,urllib.parse,sys
from pathlib import Path
from PIL import Image
f=Path(__file__).parent/'ortos';f.mkdir(exist_ok=True)
for name in sys.argv[1:]:
 p=f/(name+'.jpg')
 if p.exists():continue
 e,n=map(int,name.split('-'));q=dict(SERVICE='WMS',VERSION='1.1.1',REQUEST='GetMap',LAYERS='OI.OrthoimageCoverage',STYLES='',SRS='EPSG:25830',BBOX=f'{e-30},{n-30},{e+630},{n+630}',WIDTH=1320,HEIGHT=1320,FORMAT='image/jpeg');url='https://www.ign.es/wms-inspire/pnoa-ma?'+urllib.parse.urlencode(q);r=urllib.request.Request(url,headers={'User-Agent':'GT-Rivas-City public PNOA reference'});t=p.with_suffix('.tmp')
 with urllib.request.urlopen(r,timeout=60)as resp:t.write_bytes(resp.read())
 with Image.open(t)as im:assert im.size==(1320,1320);im.verify()
 t.replace(p);print(name,p.stat().st_size,flush=True)
