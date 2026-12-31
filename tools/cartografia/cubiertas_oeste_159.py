"""Visually reviewed PNOA roof family, and two-tone roof body samples.
Paired roof ridges inferred from aerial roof planes; slopes not measured.
DGC tier geometries and OSM original footprints remain unchanged.
"""
import json,sys,math,statistics
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
data=json.loads((ROOT/'src/places/alturas_oeste_data.js').read_text().split('const westCoreFit=')[1].strip().rstrip(';'))
b={r[3]:r for r in inv.load('sector')['b']}
pairs=[('1040740995','1111644067'),('1040740996','1111644066'),('1040740997','1111644065'),('1040740998','1111644064'),('1040741000','1111644063'),('1040741001','1111644062'),('1040741002','1111644061'),('1040741008','1111644055'),('1040741010','1106173008')]
def poly(q):
 g=ogr.Geometry(ogr.wkbPolygon);r=ogr.Geometry(ogr.wkbLinearRing)
 for a,b in q:r.AddPoint_2D(a,b)
 r.CloseRings();g.AddGeometry(r);return g if g.IsValid() else g.Buffer(0)
out={};audit=[]
for a,c in pairs:
 ids=[a,c];tops=[q for i in ids for f,q in data[i]['parts'] if f==2];g=poly(tops[0])
 for q in tops[1:]:g=g.Union(poly(q))
 hull=g.ConvexHull();q=[(a,b) for a,b,*_ in hull.GetGeometryRef(0).GetPoints()[:-1]]
 # Brute minimum-area box of the convex hull. Swap to the long axis.
 opt=[]
 for p,r in zip(q,q[1:]+q[:1]):
  a0,b0=r[0]-p[0],r[1]-p[1];L=math.hypot(a0,b0);u,v=a0/L,b0/L
  X=[x*u+z*v for x,z in q];Z=[-x*v+z*u for x,z in q]
  A=(max(X)-min(X))*(max(Z)-min(Z));opt.append((A,u,v,min(X),max(X),min(Z),max(Z)))
 A,u,v,l,r,t,b0=min(opt)
 if r-l<b0-t:u,v,l,r,t,b0=-v,u,t,b0,-r,-l
 # Both mapped halves must contact along a substantial real shared boundary.
 ref1,ref2=poly(b[ids[0]][0]),poly(b[ids[1]][0])
 party=ref1.Boundary().Intersection(ref2.Buffer(.16)).Length()
 area=g.GetArea();ff=area/A;rec=dict(ids=ids,area=round(area,3),rect=round(A,3),coverage=round(ff,6),sharedEdge=round(party,3),accepted=bool(ff>=.70 and party>=12))
 if rec['accepted']:
  w=b0-t;rise=min(2.40,w*.5*.38);end=w/2
  # The box is used only for the four sloping planes; clipping is to every
  # exact DGC fitted upper footprint. No overhang or expansion of footprint.
  row=['oeste-pareado-'+ids[0],'oesteGrafito',[u,v],[l-.0001,r+.0001,t-.0001,b0+.0001],0,rise,end,2,ids]
  for id in ids:out[id]=row
  rec.update(rise=round(rise,3),dimensions=[round(r-l,3),round(w,3)])
 audit.append(rec)
# These contiguous two-tone terracotta families were reviewed in roof cutouts.
# Retain a body only when actual warm pixels are sufficient and the top/lower
# median luminosity contrast is independently confirmed in the same house.
reds=['1153832604','1153832626','1153832653','1153832685','1153832706','1153832746','1153832747','1153832750','1153845710','1153845723','1153845812','1153845895','1153845901','1153845928','1153845950','1153845958','1154122113','1154122175','1154122179','1154122195','1154122223','1154122231','1154122232','1154122287','1154122320','1154122326']
im=Image.open(sys.argv[1]).convert('RGB');assert im.size==(820,1244)
L,B,R,T=[454887,4467713,455297,4468335];o,n,ex,nx,ez,nz=inv.relief['georef']
def samples(q):
 p=[((o+x*ex+z*ez-L)*2,(T-n-x*nx-z*nz)*2) for x,z in q]
 l=max(0,int(min(x for x,y in p)));r=min(im.width-1,math.ceil(max(x for x,y in p)));t=max(0,int(min(y for x,y in p)));b=min(im.height-1,math.ceil(max(y for x,y in p)))
 if r<=l or b<=t:return []
 mask=Image.new('L',(r-l+1,b-t+1));ImageDraw.Draw(mask).polygon([(x-l,y-t) for x,y in p],fill=255)
 mask=mask.filter(ImageFilter.MinFilter(5))
 return [im.getpixel((x,y)) for x in range(l,r+1) for y in range(t,b+1) if mask.getpixel((x-l,y-t))]
tones={};toneAudit=[]
for id in reds:
 v=data[id];eligible=[]
 for i,(f,q) in enumerate(v['parts']):
  px=samples(q);good=[(a,b,c) for a,b,c in px if 55<(a+b+c)/3<230 and a-b>9 and a-c>20]
  if len(good)>=12 and len(good)>=len(px)*.5:
   lum=statistics.median((a+b+c)/3 for a,b,c in good)
   eligible.append([i,f,len(good),round(lum,3)])
 upper=[v for v in eligible if v[1]==2 and v[3]<=125]
 lower=[v for v in eligible if v[1]==1 and v[3]>=135]
 if not upper or not lower or max(v[3] for v in lower)-min(v[3] for v in upper)<25:continue
 picked={str(i):'terracotta' for i,f,n,Lum in upper}
 picked.update({str(i):'arena' for i,f,n,Lum in lower})
 tones[id]=picked;toneAudit.append({'id':id,'eligible':eligible,'picked':picked})
# Other halves in this same visibly slate-roofed row remain flat where
# the stepped cadastral fit or box agreement is insufficient. Correct only
# the roof family tone where the neutral/dark pixel sample supports it.
slateIds=[str(i) for i in range(1040740995,1040741011) if i!=1040740999]+[str(i) for i in range(1111644055,1111644069)]+['1106172998','1106173008','1106173014']
slate={};slateAudit=[]
for id in slateIds:
 qs=[q for f,q in data[id]['parts'] if f==2] if id in data else [b[id][0]]
 px=[p for q in qs for p in samples(q)]
 valid=[p for p in px if 35<sum(p)/3<200 and not(p[1]-p[0]>8 and p[1]-p[2]>8)]
 dark=[p for p in valid if max(p)-min(p)<35 and sum(p)/3<150]
 confidence=len(dark)/max(1,len(valid))
 accepted=len(valid)>=80 and len(valid)>=len(px)*.65 and confidence>=.70
 if accepted:slate[id]=1
 slateAudit.append({'id':id,'count':len(valid),'confidence':round(confidence,3),'accepted':accepted,'fit':id in data,'hip':id in out})
(ROOT/'src/places/cubiertas_oeste_data.js').write_text('/* PNOA slate-paired roof geometry and conservative body-tone contrast. */\nconst westHipData='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\nconst westBodyTone='+json.dumps(tones,separators=(',',':'),sort_keys=True)+';\nconst westSlateTone='+json.dumps(slate,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/CUBIERTAS-OESTE-v159.json').write_text(json.dumps({'pairs':audit,'tone':toneAudit,'slate':slateAudit},indent=2)+'\n')
print('pairs accepted',len(out)//2,'body color houses',len(tones),'bodies',sum(len(q) for q in tones.values()),'slate',len(slate))
