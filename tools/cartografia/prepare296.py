import json,math
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import statistics
f=Path(__file__).parent;R=Path('tmp/rivas-v295-masonry/GT-Rivas-City');D=json.load(open(R/'data/relief.json'));e,n,ex,nx,ez,nz=D['georef'];a=json.loads((f/'direct296_mds.json').read_text());out=[]
# Two adjoining-family flat roof houses with source floor parts and visible
# terrace/roof geometry. Tejo tile roof has distinct slopes, defer that case.
for r in a:
 if r['street']!='Calle de Juan Antonio Bardem':continue
 fr=r['frame'];E,N=map(int,fr.split('-'));im=Image.open(f/'ortos'/f'{fr}.jpg').convert('RGB');px=lambda x,z:((e+x*ex+z*ez-E+30)*2,(N+630-(n+x*nx+z*nz))*2)
 q=[px(x,z)for x,z in r['q']];bb=(math.floor(min(x for x,y in q)),math.floor(min(y for x,y in q)),math.ceil(max(x for x,y in q))+1,math.ceil(max(y for x,y in q))+1);c=im.crop(bb);m=Image.new('L',c.size,0);d=ImageDraw.Draw(m);d.polygon([(x-bb[0],y-bb[1])for x,y in q],fill=255);m=m.filter(ImageFilter.MinFilter(3));vals=[x for x,v in zip(c.getdata(),m.getdata())if v and sum(x)/3>45];assert len(vals)>20
 r['roofRGB']=[round(statistics.median(x[i]for x in vals))for i in range(3)];r['roofSamples']=len(vals);r['mode']='direct';print(r['id'],r['roofRGB'],r['roofSamples']);out.append(r)
(f/'structures296_candidate.json').write_text(json.dumps({'records':out,'deferred':['445287690'],'source':'Catastro INSPIRE parent+parts; PNOA visible flat roofs; historical MDSn zero, representative metric heights.'},ensure_ascii=False))
