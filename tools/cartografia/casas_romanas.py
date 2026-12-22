"""Fit floor bands only to identified OSM roofs along Casas Romanas.
Run from project root with GDAL Python: ... casas_romanas.py <BU-28123.zip>.
"""
from osgeo import ogr
import json,sys,zipfile,xml.etree.ElementTree as ET
from pathlib import Path
from collections import Counter
import math
E,N,ex,nx,ez,nz=json.loads(Path('data/citywide.json').read_text())['georef']
det=ex*nz-ez*nx
targets={str(i) for i in [1341648000+n for n in (728,729,730,731,733,734,739,740,744,745,746,747,749,750,751,752,753,754,755,756)]}
def polygon(q):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:r.AddPoint_2D(x,z)
 r.CloseRings()
 p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r)
 return p if p.IsValid() else p.Buffer(0)
def xy(e,n):
 e-=E;n-=N
 return [(e*nz-n*ez)/det,(n*ex-e*nx)/det]
def coords(p):
 if p.GetGeometryName()!='POLYGON' or p.GetGeometryCount()!=1:return None
 return [[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(0).GetPoints()[:-1]]
parts=[]
gml='{http://www.opengis.net/gml/3.2}';bu='{http://inspire.jrc.ec.europa.eu/schemas/bu-ext2d/2.0}'
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   if o.tag==bu+'BuildingPart':
    count=o.findtext(bu+'numberOfFloorsAboveGround','0');pl=o.find('.//'+gml+'exterior/'+gml+'LinearRing/'+gml+'posList')
    if count.isdigit() and 0<int(count)<=3 and pl is not None:
     a=list(map(float,pl.text.split()));x=a[::2];y=a[1::2]
     if x and 454070<min(x)<454205 and 4468403<min(y)<4468515:
      p=polygon([xy(e,n) for e,n in zip(x,y)])
      if p.GetArea()>2:parts.append((p,int(count)))
    o.clear()
   elif o.tag==gml+'featureMember':o.clear()
def support(p,clips):
 c=Counter()
 for sec,f in clips:
  ix=p.Intersection(sec)
  if ix and not ix.IsEmpty():c[f]+=ix.GetArea()
 return c
out={}; audit={}
for q,h,k,i,kind,n,*_ in json.loads(Path('data/sector.json').read_text())['b']:
 if i not in targets or kind!='house' or k:continue
 base=polygon(q);area=base.GetArea(); by_floor={}
 for p,f in parts:
  if not p.Intersects(base):continue
  sec=p.Intersection(base)
  if sec is not None and not sec.IsEmpty() and sec.GetArea()>.4:by_floor[f]=sec if f not in by_floor else by_floor[f].Union(sec)
 used=None;clips=[]
 for f,p in sorted(by_floor.items(),reverse=True):
  pp=p if used is None else p.Difference(used)
  if pp is not None and pp.GetArea()>.1:clips.append((pp,f))
  used=p if used is None else used.Union(p)
 c=support(base,clips)
 if not c or sum(c.values())<.92*area:continue
 f,largest=c.most_common(1)[0]; score=largest/area;run=[[q,f]]
 if score<.93:
  u,v=max(zip(q,q[1:]+q[:1]),key=lambda k:math.dist(*k))
  L=math.dist(u,v);ax=(v[0]-u[0])/L;az=(v[1]-u[1])/L
  for ax,az in [(ax,az),(-az,ax)]:
   aa=[(x-u[0])*ax+(z-u[1])*az for x,z in q];bb=[-(x-u[0])*az+(z-u[1])*ax for x,z in q]
   lo,hi,b0,b1=min(aa)-.03,max(aa)+.03,min(bb)-.2,max(bb)+.2
   for j in range(3,30):
    m=lo+(hi-lo)*j/32
    cut=polygon([[u[0]+x*ax-z*az,u[1]+x*az+z*ax] for x,z in [(lo,b0),(m,b0),(m,b1),(lo,b1)]])
    pop=base.Intersection(cut);poz=base.Difference(cut);a,b=coords(pop),coords(poz)
    if a is None or b is None or min(pop.GetArea(),poz.GetArea())<max(5,area*.12):continue
    sf,sg=support(pop,clips),support(poz,clips)
    if not sf or not sg:continue
    (f1,a1),(f2,a2)=sf.most_common(1)[0],sg.most_common(1)[0]
    new=(a1+a2)/area
    if f1==f2 or a1/pop.GetArea()<.65 or a2/poz.GetArea()<.65 or new<max(score+.001,largest/area+.075):continue
    score=new;run=[[a,f1],[b,f2]]
 if score<.80:continue
 suffix=i[-3:]
 roof={ '745':0x937763,'746':0x9b806f,'755':0xb4a794,'756':0xa69b8a,'730':0xa7a19a }.get(suffix,0xb4ada1 if f==1 else 0xaaa79c)
 wall=0xc4b49f if f==1 else 0xc2aa91
 out[i]={'tiers':run,'wall':wall,'roof':roof}
 audit[i]={'area':round(area,2),'cadastralCoverage':round(sum(c.values())/area,4),'fit':round(score,4),'modeledFloors':[a[1] for a in run]}
assert len(out)==17,(len(out),targets-out.keys())
Path('src/places/casas_romanas_data.js').write_text('/* Derived floor bands clipped to the original OSM footprints: IGN PNOA / DGC BU 28123. */\nconst casasRomanasSurvey='+json.dumps(out,separators=(',',':'))+';\n')
Path('pruebas/CASAS-ROMANAS-CATASTRO-v075.json').write_text(json.dumps(audit,indent=2)+'\n')
print(len(out),'footprints; stepped',[(i,x['modeledFloors']) for i,x in audit.items() if len(x['modeledFloors'])>1])
