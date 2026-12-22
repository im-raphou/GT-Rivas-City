"""One dominant tile-roof tone group from IGN PNOA, excluding fitted masses.
Input is the same 756x1760 reference JPG as clarin_149. No raster is bundled."""
import json,sys,math
from pathlib import Path
from PIL import Image,ImageDraw
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
def px(p):x,z=p;return ((E+x*ex+z*ez-452840)*4,(4468341-N-x*nx-z*nz)*4)
im=Image.open(sys.argv[1]).convert('RGB');assert im.size==(756,1760)
prior=json.loads((ROOT/'src/places/alturas_sur_data.js').read_text().split('const residentialSouthData=')[1].strip().rstrip(';'))
# Only the apartment footprints fully inside the orthophoto frame; the
# sample is eroded 5 pixels (1.25m) to exclude edge/vegetation/ground.
report=[];selected={}
for q,h,kind,id,profile,floors,*_ in inv.load('expansion')['b']:
 p=list(map(px,q))
 if not p or min(x for x,y in p)<0 or min(y for x,y in p)<0 or max(x for x,y in p)>756 or max(y for x,y in p)>1760:continue
 if profile!='apartments' or inv.area(q)<80 or id in prior:continue
 ring=ogr.Geometry(ogr.wkbLinearRing)
 for x,y in p:ring.AddPoint_2D(x,y)
 ring.CloseRings();g=ogr.Geometry(ogr.wkbPolygon);g.AddGeometry(ring);g=g.Buffer(-5,4)
 if g.IsEmpty():continue
 mask=Image.new('L',im.size);d=ImageDraw.Draw(mask)
 polys=[g] if g.GetGeometryName()=='POLYGON' else [g.GetGeometryRef(i) for i in range(g.GetGeometryCount())]
 for poly in polys:
  for i in range(poly.GetGeometryCount()):
   d.polygon([(x,y) for x,y,*_ in poly.GetGeometryRef(i).GetPoints()],fill=0 if i else 255)
 l,t,r,b=mask.getbbox(); vals=[im.getpixel((x,y)) for x in range(l,r,3) for y in range(t,b,3) if mask.getpixel((x,y))]
 valid=[(r,g,b) for r,g,b in vals if 42<(r+g+b)/3<235 and r>g-12 and r>b-23]
 conf=sum(r-b>25 and r-g>10 for r,g,b in valid)/(len(valid) or 1)
 accepted=len(valid)>=40 and len(valid)>=.85*len(vals) and conf>=.82
 report.append({'id':id,'area':round(inv.area(q),2),'totalPixels':len(vals),'validPixels':len(valid),'tileRatio':round(conf,4),'accepted':accepted})
 if accepted:selected[id]='teja'
(ROOT/'src/places/clarin_cubiertas_data.js').write_text('/* PNOA dominant roof tone; shape and height unchanged. */\nconst clarinRoofToneData='+json.dumps(selected,sort_keys=True,separators=(',',':'))+';\n')
(ROOT/'inventario/CLARIN-CUBIERTAS-v149.json').write_text(json.dumps(report,indent=2)+'\n')
print(report,selected)
