import json,math,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np

F=Path(__file__).parent;D=F.parent/'rivas-v319/GT-Rivas-City/data';a=json.load(open(D/'sector.json'));g=json.load(open(D/'citywide.json'))['georef'];
refs={'493290094':('Petroprix','Calle Cincel','https://www.rivasciudad.es/equipamiento/gasolinera-petroprix/'),'671043543':('Q8','Calle Carretilla','https://www.rivasciudad.es/equipamiento/gasolinera-proteo-energia/'),'658255545':('CAB','Avenida de la Técnica','https://www.rivasciudad.es/equipamiento/gasolinera-cab/'),'1341556299':('Carrefour','Avenida de la Técnica','https://www.rivasciudad.es/equipamiento/gasolinera-carrefour-rivas/'),'669493811':('Moeve','Calle Fundición','https://www.rivasciudad.es/equipamiento/gasolinera-estacion-de-servicio-cepsa/'),'1504082468':('Enilive','Avenida de Pablo Iglesias',''),'669656224':('Ballenoil','Avenida Aurelio Álvarez','https://www.ballenoil.es/gasolineras/madrid/rivas-vaciamadrid/ballenoil-rivas-vaciamadrid-avenida-aurelio-alvarez-1/')}
rows=[];board=Image.new('RGB',(960,300*4),(18,28,25));draw=ImageDraw.Draw(board)
for i,r in enumerate(a['b']):
 if r[3] not in refs:continue
 id=r[3];name,street,url=refs[id];q=r[0];cross=[(a[0]*b[1]-b[0]*a[1]) for a,b in zip(q,q[1:]+q[:1])];area=sum(cross)/2;x=sum((a[0]+b[0])*c for a,b,c in zip(q,q[1:]+q[:1],cross))/(6*area);z=sum((a[1]+b[1])*c for a,b,c in zip(q,q[1:]+q[:1],cross))/(6*area);E,N=g[0]+g[2]*x+g[4]*z,g[1]+g[3]*x+g[5]*z;ef,nf=math.floor(E/600)*600,math.floor(N/600)*600
 path=F/'ortos'/f'{ef}-{nf}.jpg'; im=Image.open(path).convert('RGB');pix=lambda x,z:((g[0]+g[2]*x+g[4]*z-(ef-30))*2,(nf+630-(g[1]+g[3]*x+g[5]*z))*2)
 pts=[pix(*v)for v in q];l,t,r2,b=map(int,(min(a for a,_ in pts),min(b for _,b in pts),max(a for a,_ in pts),max(b for _,b in pts)));mask=Image.new("L",im.size);ImageDraw.Draw(mask).polygon(pts,fill=255);mask=mask.filter(ImageFilter.MinFilter(5));sample=np.asarray(im)[np.asarray(mask)>0].tolist()
 rgb=np.median(sample,axis=0).astype(int).tolist() if sample else None;sigma=np.std(sample,axis=0).round(1).tolist() if sample else []
 crop=im.crop((l-24,t-24,r2+24,b+24)); dr=ImageDraw.Draw(crop);outline=[(px-l+24,py-t+24)for px,py in pts];dr.line(outline+[outline[0]],fill=(255,220,15),width=1);crop.thumbnail((460,260));k=len(rows);bx=k%2*480;by=k//2*300;board.paste(crop,(bx,by+31));draw.text((bx+5,by+4),f'{name} {id} RGB{rgb} {len(sample)}',fill='white');rows.append({'id':id,'name':name,'street':street,'sourceURL':url,'q':q,'sourceHeight':r[1],'roofMedian':rgb,'sigma':sigma,'pixels':len(sample),'frame':path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'center':[x,z],'sourceArea':round(abs(area),3)})
board.save(F/'ortho-review320.jpg',quality=92);(F/'candidates320.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));print([(r['name'],r['roofMedian'],r['sigma'],r['pixels'])for r in rows])
