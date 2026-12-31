"""Visually confirmed flat roof family of eight public exterior structures.
Use the mapped polygon, not aerial pixels. The surface and central upper
volume are representative geometry only, not a measured height or access."""
import json,re,sys,math,collections
from pathlib import Path
from osgeo import ogr
from PIL import Image,ImageDraw
R=Path(sys.argv[1]).resolve();OUT=Path(sys.argv[2]).resolve();assert R!=OUT
sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
D,E=inv.d,inv.e;rows=D['b']+E['b'];cnt=collections.Counter(r[3]for r in rows);by={r[3]:r for r in rows}
existing=set()
for p in (R/'src/places').glob('*.js'):
 if p.name!='tonos_cubiertas_221_data.js':existing.update(re.findall(r'["\']([0-9]{6,})["\']',p.read_text()))
existing.update(D.get('roofTiers',{}));existing.update(D.get('coreFacade',{}))
e,n,ex,nx,ez,nz=inv.relief['georef'];det=ex*nz-ez*nx
L,T=456222,4464488
def pix(p):
 x,z=p;return ((e+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2)
def local(p):
 u,v=p;dx=L+u/2-e;dn=T-v/2-n;return [(dx*nz-ez*dn)/det,(ex*dn-dx*nx)/det]
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);a=ogr.Geometry(ogr.wkbLinearRing)
 for v in q:a.AddPoint_2D(*v)
 a.CloseRings();p.AddGeometry(a);return p
def serial(g):
 out=[]
 if g.IsEmpty():return out
 if g.GetGeometryName()=='POLYGON':
  if g.GetArea()>.009:out.append([[[round(x,4),round(z,4)] for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())])
 else:
  for i in range(g.GetGeometryCount()):out.extend(serial(g.GetGeometryRef(i)))
 return out
def minbox(q):
 a=[]
 for p,r in zip(q,q[1:]+q[:1]):
  u,v=r[0]-p[0],r[1]-p[1];m=math.hypot(u,v)
  if m<.1:continue
  u,v=u/m,v/m;s=[x*u+z*v for x,z in q];t=[-x*v+z*u for x,z in q]
  a.append(((max(s)-min(s))*(max(t)-min(t)),u,v,min(s),max(s),min(t),max(t)))
 return min(a)
# Aperture-free roof diagram derived from visual review of the eight identical
# pale roof plates around the Lago Constanza / Miralrio courtyard. The
# visible top volume's centre (not a door or entry) was read relative to
# the roof centre; pixels below are in 2x review crop anchored at (640,100).
# This makes the common parallax displacement explicit, not applied to
# the ground footprint. Each approximate offset is only 0.3–1.5 m.
review={
 '584412437':[(178,244),(180,249)],
 '584412438':[(304,182),(309,190)],
 '584413031':[(440,134),(441,139)],
 '584412435':[(250,382),(253,392)],
 '584413035':[(493,282),(495,290)],
 '584412430':[(305,532),(305,538)],
 '584412432':[(443,482),(442,487)],
 '584412434':[(564,416),(560,420)]
}
im=Image.open(sys.argv[3]).convert('RGB');assert im.size==(1200,1200);draw=ImageDraw.Draw(im)
geoms=[]
for q,h,k,id,*_ in rows:
 if len(q)<3:continue
 g=poly(q)
 if g.IsValid():geoms.append((id,g))
out={};audit=[]
for id,(observed,upper) in review.items():
 assert id not in existing and cnt[id]==1
 q,h,k,_,profile,f,*_=by[id];assert not k and profile=='apartments' and 290<=poly(q).GetArea()<=350
 g=poly(q);assert g.IsValid();assert not any(i!=id and a.Intersects(g) and a.Intersection(g).GetArea()>1 for i,a in geoms)
 inner=g.Buffer(-.22,3);assert inner.GetGeometryName()=='POLYGON' and inner.GetArea()/g.GetArea()>.78
 rim=g.Difference(inner);assert rim.IsValid()
 A,u,v,a,b,c,d=minbox(q);cx,cz=g.Centroid().GetPoint()[:2]
 # Actual top-volume displacement from the *roof centre*, not the ground location.
 pu,pv=pix((cx,cz));offset=[(upper[j]-observed[j])/2 for j in (0,1)]
 px,pz=local((pu+offset[0],pv+offset[1]));assert math.dist((px,pz),(cx,cz))<2.8
 # The repeated top volume is approx 4 x 3.2m on 2px/m ortho; the vertical
 # extrusion (1.5m) and rim (0.28m) are labelled illustrative.
 rect=[[px+u*s-v*t,pz+v*s+u*t]for s,t in [(-2,-1.6),(2,-1.6),(2,1.6),(-2,1.6)]]
 patch=poly(rect);assert g.Buffer(-2).Contains(patch)
 rec={'family':'lagos-constanza-miralrio-242','roof':'pale','rim':serial(rim),'patches':serial(patch),'patchHeight':1.5,'patchTone':'pale','rimHeight':.28,'source':'sector'if id in {r[3]for r in D['b']} else'expansion'}
 out[id]=rec
 audit.append({'id':id,'source':rec['source'],'family':rec['family'],'footprintArea':round(g.GetArea(),3),'patchArea':round(patch.GetArea(),3),'baseHeightUnchanged':h,'polygons':len(rec['rim']),'observedPixelRoofCenter':[640+observed[0]/2,100+observed[1]/2],'observedPixelUpperCenter':[640+upper[0]/2,100+upper[1]/2],'relativeOffsetM':round(math.dist((px,pz),(cx,cz)),3),'heightInterpretation':'representative, not measured'})
 draw.line([pix(x)for x in q+[q[0]]],fill='#00ffcb',width=2)
 # Mark observed roof-top centre and outline schematic generated on mapped footprint.
 x,y=[640+upper[0]/2,100+upper[1]/2];draw.ellipse((x-3,y-3,x+3,y+3),outline='#ffdd00',width=2)
# One separately confirmed plain flat roof from earlier pilot; no equipment
# or dark patches are extrapolated. The image was visually checked.
pilot=json.load(open(sys.argv[4]));assert list(pilot['roofs'])==['445796660'];id='445796660'
assert id not in existing and cnt[id]==1
g=poly(by[id][0]);assert g.IsValid() and not any(i!=id and a.Intersects(g) and a.Intersection(g).GetArea()>1 for i,a in geoms)
rec=pilot['roofs'][id];assert not rec['patches'];out[id]=rec;audit.extend(pilot['audit'])
draw.line([pix(x)for x in by[id][0]+[by[id][0][0]]],fill='#00ffcb',width=2)
def load(p,key):
 s=(R/p).read_text();i=s.index('const '+key+'=')+len('const '+key+'=');return s[:i],json.JSONDecoder().raw_decode(s[i:])[0]
p='src/places/azoteas_modernas_data.js';start,old=load(p,'modernRoof205Data');assert not set(old)&set(out);old.update(out);(OUT/p).write_text(start+json.dumps(old,sort_keys=True,separators=(',',':'))+';\n')
p='src/places/tonos_cubiertas_221_data.js';start,palette=load(p,'roofPalette221Data');removed=sorted(set(palette)&set(out))
for id in removed:del palette[id]
(OUT/p).write_text(start+json.dumps(palette,sort_keys=True,separators=(',',':'))+';\nconst roofPalette221Audit=[];\n')
(OUT/'inventario/AZOTEAS-LAGOS-v242.json').write_text(json.dumps({'roofs':out,'audit':audit,'removedPalette':removed,'frame':[456222,4463888,456822,4464488],'source':'IGN PNOA, 2 px/m'},indent=2))
im.save(sys.argv[5],quality=92);print('new',len(out),'palette replaced',len(removed))
