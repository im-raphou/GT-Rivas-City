"""Indicative plain-text public commercial plaques, not surveyed sign
positions or copied logos. Exact OSM business/building associations from 312."""
from pathlib import Path
import math,json,sys
R,F=map(Path,sys.argv[1:]);s=json.load(open(R/'data/sector.json'));e=json.load(open(R/'data/expansion.json'))
records=json.load(open(R/'inventario/COMERCIOS-EXPANSION-v312.json'));build={r[3]:r for r in e['b']}
roads=[]
for q,w,k,name,*_ in s['r']+e['r']:
 if name and k in ('primary','secondary','tertiary','residential','service','unclassified','living_street','pedestrian'):
  for a,b in zip(q,q[1:]):roads.append((name,a,b,w))
def nearest(x,z,a,b):
 dx,dz=b[0]-a[0],b[1]-a[1];L=dx*dx+dz*dz
 t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/L))if L else 0
 X,Z=a[0]+t*dx,a[1]+t*dz;return math.hypot(X-x,Z-z),(X,Z)
prefs={'35630094':('COVIBAR 2',8.4,1.30,'#314236','#e7e1d3','Paseo de las Provincias'),
 '1062194596':('MERCADONA',10,1.28,'#17643e','#d3d5d1','Calle de Lolo Rico'),
 '941060471':('AHORRAMÁS',8.7,1.30,'#8e2923','#e9d277','Calle de Gabriela Mistral')}
out=[]
for r in records:
 if r['id']not in prefs:continue
 name,W,H,fg,bg,street=prefs[r['id']];q,h,*_=build[r['id']];orient=1 if sum(x*v-u*z for (x,z),(u,v)in zip(q,q[1:]+q[:1]))>0 else -1
 possible=[]
 for i,(a,b)in enumerate(zip(q,q[1:]+q[:1])):
  dx,dz=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dz)
  if L<W+1:continue
  x,z=(a[0]+b[0])/2,(a[1]+b[1])/2;nx,nz=dz/L*orient,-dx/L*orient
  ways=[]
  for n,A,B,w in roads:
   if n!=street:continue
   dd,(X,Z)=nearest(x,z,A,B);align=((X-x)*nx+(Z-z)*nz)/max(.001,dd)
   if dd<=55 and dd>=1.2 and align>.65:ways.append((dd,align,n))
  if ways:
   dd,align,n=min(ways);possible.append((dd-align*3,i,L,dd,align))
 if not possible:print('no supported public-facing edge',r['id']);continue
 _,i,L,dd,align=min(possible)
 out.append({'id':r['id'],'name':name,'street':street,'edge':i,'t':.5,'width':W,'height':H,'relativeHeight':.72,'fg':fg,'bg':bg,'roadDistance':round(dd,3),'roadAlignment':round(align,3),'reference':r['reference']})
print(out)
(F/'signs313.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
