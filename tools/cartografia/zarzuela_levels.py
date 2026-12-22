from osgeo import ogr
import re, json, zipfile, xml.etree.ElementTree as T
from collections import Counter
import sys
C=json.load(open('data/citywide.json'))
e,n,ex,nx,ez,nz=C['georef'];det=ex*nz-ez*nx
def xy(a,b):
 u,v=a-e,b-n
 return [(u*nz-v*ez)/det,(v*ex-u*nx)/det]
def polygon(q):
 ring=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:ring.AddPoint_2D(x,z)
 ring.CloseRings()
 p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(ring)
 return p if p.IsValid() else p.Buffer(0)
gml='{http://www.opengis.net/gml/3.2}'; bu='{http://inspire.jrc.ec.europa.eu/schemas/bu-ext2d/2.0}'
parts=[]
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,item in T.iterparse(f,events=('end',)):
   if item.tag==bu+'BuildingPart':
    floors=item.findtext(bu+'numberOfFloorsAboveGround','0');pl=item.find('.//'+gml+'exterior/'+gml+'LinearRing/'+gml+'posList')
    if floors.isdigit() and 0<int(floors)<=5 and pl is not None:
     a=list(map(float,pl.text.split()))
     if a and 453866<min(a[::2])<454123 and 4468330<min(a[1::2])<4468565:
      q=[xy(x,z) for x,z in zip(a[::2],a[1::2])];p=polygon(q)
      if p.GetArea()>2:parts.append((p,int(floors)))
    item.clear()
   elif item.tag==gml+'featureMember':item.clear()
targets={f'1336850{s}' for s in [715,717,718,719,720,721,722,723,724,725,726,727]}
targets.update(f'941049{i}' for i in range(147,160));targets.update('1336850'+s for s in '679 680 681 688 691 694 697 699 703 705'.split())
upper={};
for q,h,k,i,p,n,*o in json.load(open('data/sector.json'))['b']:
 if i not in targets:continue
 a=polygon(q);co=Counter();hi=None
 for b,f in parts:
  if a.Intersects(b):
   overlap=a.Intersection(b)
   if overlap and not overlap.IsEmpty():
    co[f]+=overlap.GetArea()
    if f==3:hi=hi.Union(overlap) if hi else overlap.Clone()
 print(i,round(a.GetArea(),1),{k:round(v/a.GetArea(),2) for k,v in co.items()})
 if hi and .24<=co[2]/a.GetArea()<=.48 and .52<=co[3]/a.GetArea()<=.76:
  if hi.GetGeometryName()=='MULTIPOLYGON':hi=max(hi,key=lambda o:o.GetArea()).Clone()
  if hi.GetGeometryName()=='POLYGON' and hi.GetArea()/a.GetArea()>.50 and hi.GetGeometryCount()==1:
   upper[i]=[[round(x,3),round(z,3)] for x,z,*_ in hi.GetGeometryRef(0).GetPoints()[:-1]]
if len(sys.argv)>2:
 from pathlib import Path
 Path(sys.argv[2]).write_text('/* Third-storey outline: D.G. Catastro INSPIRE BU, clipped to OpenStreetMap shells. */\nconst zarzuelaThirdStoreys='+json.dumps(upper,separators=(',',':'))+';\n')
