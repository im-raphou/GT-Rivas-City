"""Conservative row-family and floor selection at north Covibar.
IGN PNOA EPSG25830 453380,4468630,453860,4469570, 3px/m.
Classify visual roof tones, do not export photographic pixels or textures.
DGC INSPIRE BuildingPart floor evidence; no identifiers of people or properties.
"""
import json,csv,math,sys,re,zipfile,statistics
from collections import Counter,defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
from PIL import Image,ImageDraw
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
E,N,ex,nx,ez,nz=inv.relief['georef']
def geo(p):x,z=p;return (E+x*ex+z*ez,N+x*nx+z*nz)
def pixel(p):e,n=geo(p);return ((e-453380)*3,(4469570-n)*3)
def review(p):return tuple(v*.7 for v in pixel(p))
def polygon(q):
 r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:r.AddPoint_2D(x,z)
 r.CloseRings()
 p=ogr.Geometry(ogr.wkbPolygon);p.AddGeometry(r)
 return p if p.IsValid() else p.Buffer(0)
def pt(x,y):p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,y);return p
def cells(g):
 lo,hi,b,t=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(lo/35),math.floor(hi/35)+1) for z in range(math.floor(b/35),math.floor(t/35)+1)]
# Visual perimeters of the repeating rows, in the 1008x987 north review frame.
# Exclude communal pools/grounds and the large multi-unit buildings.
groups=[
 ('noroeste', [[-10,150],[230,-20],[337,-8],[345,65],[0,315]]),
 ('oeste',[[26,315],[322,86],[418,192],[201,427],[100,408]]),
 ('suroeste',[[108,412],[420,197],[484,258],[484,298],[195,510]]),
 ('norte',[[354,54],[466,-10],[624,-10],[715,66],[716,109],[515,239],[457,189]]),
 ('este',[[551,266],[780,86],[829,115],[843,161],[904,173],[932,212],[719,420],[645,421],[615,390],[568,332]]),
 ('teja oeste',[[710,576],[756,550],[905,742],[876,790]]),
 ('teja este',[[788,529],[904,407],[1015,367],[1015,814],[939,829],[872,707]])
]
regions=[(k,polygon(q)) for k,q in groups]
img=Image.open(sys.argv[2]).convert('RGB');assert img.size==(1440,2820)
candidates=[];a=img.crop((0,0,1440,1410)).resize((1008,987)).convert('RGBA');ov=Image.new('RGBA',a.size);draw=ImageDraw.Draw(ov)
# Preserve earlier detailed IDs. Current lowTierFit also includes 0.136.
existing=set()
for js in (ROOT/'src/places').glob('*.js'):
 if js.name=='covibar_norte_data.js':continue
 source=js.read_text()
 if js.name=='expanded_buildings.js':
  source=re.sub(r'const covibar(?:Sand|Slate)136=new Set\(\[.*?\]\);','',source)
 existing.update(re.findall(r"['\"]([0-9]{6,})['\"]",source))
# Existing color groups must remain untouched. Existing special mass/roofs
# are excluded outright rather than mixing a new renderer with them.
existing.update(re.findall(r"['\"]([0-9]{6,})['\"]",(ROOT/'src/places/expanded_buildings.js').read_text()))
counts=Counter(r[3] for r in inv.load('sector')['b']+inv.load('expansion')['b'])
def palette_sample(q):
 P=[pixel(p) for p in q];g=polygon(P).Buffer(-1.5,4)
 if g.IsEmpty() or g.GetGeometryName()!='POLYGON':return None
 lo,hi,bo,to=g.GetEnvelope(); lo=max(0,math.ceil(lo));hi=min(img.width-1,math.floor(hi));bo=max(0,math.ceil(bo));to=min(1410,math.floor(to))
 vals=[];total=0
 for y in range(bo,to+1,2):
  for x in range(lo,hi+1,2):
   if not g.Contains(pt(x,y)):continue
   total+=1;r,gg,b=img.getpixel((x,y))
   lum=(r+gg+b)/3
   if lum<42 or lum>225 or gg>r+13 or b>r+22 or (gg-r>5 and b-r>12):continue
   vals.append((lum,r-b,r-gg,gg-b))
 if total<25 or len(vals)<max(18,total*.50):return None
 M=[statistics.median(v[i] for v in vals) for i in range(4)]
 lum,rb,rg,gb=M
 # Clear warm tile roofs have both positive red-green and red-blue.
 # Mixed sections stay unclassified unless palette evidence is strong.
 tile=sum(v[1]>26 and v[2]>10 for v in vals)/len(vals)
 dark=sum(v[0]<122 and abs(v[1])<26 and abs(v[2])<19 for v in vals)/len(vals)
 light=sum(v[0]>=122 and abs(v[1])<35 and abs(v[2])<20 for v in vals)/len(vals)
 if tile>=.57 and rb>26 and rg>10:mode='teja'
 elif dark>=.59 and lum<120 and abs(rb)<26:mode='grafito'
 elif light>=.66 and lum>=127 and abs(rb)<35:mode='claro'
 else:return None
 return mode,round(len(vals)/total,3),round({'teja':tile,'grafito':dark,'claro':light}[mode],3),round(lum,1)
for row in inv.load('expansion')['b']:
 q,h,k,i,profile,floors,*_=row
 if profile not in ('house','apartments') or counts[i]!=1 or i in existing or not 38<=inv.area(q)<=240 or len(q)>18:continue
 c=review(inv.center(q)); match=next((k for k,g in regions if g.Contains(pt(*c))),None)
 if not match:continue
 p=polygon(q);sample=palette_sample(q)
 method='estadistico'
 if not sample or (match.startswith('teja') and sample[0]!='teja') or (not match.startswith('teja') and sample[0]=='teja'):
  # Manual fallback after reviewing the entire row overlay (pink outline):
  # north/west rows have coal-grey roofs despite solar panels/shadow and
  # mix of pale details. The east row has pale grey roofs. Skip any cropped
  # footprint and ambiguous terracotta edge, rather than extrapolate.
  P=[review(p) for p in q]
  if match.startswith('teja') or not all(2<x<1006 and 2<y<985 for x,y in P):continue
  sample=('claro' if match=='este' else 'grafito',None,None,None)
  method='fila visual'
 mode,ratio,confidence,lum=sample
 candidates.append((row,match,p,sample,method))
print('visual candidates',len(candidates),Counter((m,s[0],method) for _,m,_,s,method in candidates),flush=True)
# Index only relevant BuildingParts from the original source archive.
parts=[];grid=defaultdict(list)
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0');pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=24 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split()));ps=list(zip(vv[::2],vv[1::2]))
     if len(ps)>=4 and any(453365<=e<=453875 and 4469080<=n<=4469585 for e,n in ps):
      p=polygon([inv.local(e,n) for e,n in ps])
      if p.GetArea()>.20:
       j=len(parts);parts.append((p,int(nf)))
       for cell in cells(p):grid[cell].append(j)
    o.clear()
   elif k=='featureMember':o.clear()
out={};audit=[];rejected=[];debug=[]
for row,group,p,sample,method in candidates:
 q,h,k,i,profile,floors,*_=row;area=p.GetArea(); by={}
 mode,ratio,confidence,lum=sample
 for j in {j for cell in cells(p) for j in grid.get(cell,())}:
  part,n=parts[j]
  if not p.Intersects(part):continue
  sec=p.Intersection(part)
  if sec is not None and sec.GetArea()>.12:by[n]=sec if n not in by else by[n].Union(sec)
 byArea=sorted(((s.GetArea()/area,n) for n,s in by.items()),reverse=True)
 score,n=byArea[0] if byArea else (0,0)
 other=byArea[1][0] if len(byArea)>1 else 0
 totalUnion=None
 for g in by.values():totalUnion=g if totalUnion is None else totalUnion.Union(g)
 coverage=totalUnion.GetArea()/area if totalUnion is not None else 0
 overlap=sum(v[0] for v in byArea)-coverage
 debug.append((i,group,profile,round(area,1),round(coverage,3),round(overlap,3),[(n,round(s,3)) for s,n in byArea]))
 # Preserve original game outline and collider. Accept explicit source
 # partitions only when the union covers >=95%, levels are residential
 # (<=3), overlap is <=0.3%, and the geometry survives exact serialization.
 # The small unsurveyed remainder is joined to the adjacent source part
 # with largest common boundary; the result is a model, not an actual floor plan.
 def members(g):
  if g is None or g.IsEmpty():return
  if g.GetGeometryName()=='POLYGON':yield g
  elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
   for j in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(j))
 def serial(g):
  return [[[round(x,5),round(z,5)] for x,z,*_ in g.GetGeometryRef(j).GetPoints()[:-1]] for j in range(g.GetGeometryCount())]
 def unpack(rings):
  g=ogr.Geometry(ogr.wkbPolygon)
  for q in rings:
   r=ogr.Geometry(ogr.wkbLinearRing)
   for x,z in q:r.AddPoint_2D(x,z)
   r.CloseRings();g.AddGeometry(r)
  return g
 fit=[]
 if coverage>=.95 and overlap<.003 and all(1<=n<=3 for n in by) and (not floors or max(by)==int(floors)):
  # Mutually exclusive polygons are maintained in floor order. Tiny
  # pieces (<0.55m²) join the remainder, rather than become floating slivers.
  used=None; clean={}
  for n,g in sorted(by.items(),reverse=True):
   if used is not None:g=g.Difference(used)
   keep=[u for u in members(g) if u.GetArea()>=.55]
   if not keep:continue
   g=keep[0].Clone()
   for u in keep[1:]:g=g.Union(u)
   clean[n]=g;used=g if used is None else used.Union(g)
  if used is not None and used.GetArea()/area>=.945:
   gaps=p.Difference(used)
   for gap in members(gaps):
    if gap.GetArea()<1e-8:continue
    def edgeLen(g):
     if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
     if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(edgeLen(g.GetGeometryRef(j)) for j in range(g.GetGeometryCount()))
     return 0
    scores=[(edgeLen(gap.Boundary().Intersection(g.Boundary())),-gap.Distance(g),n) for n,g in clean.items()]
    winner=max(scores)[-1];clean[winner]=clean[winner].Union(gap)
   allParts=[]
   for n,g in sorted(clean.items()):
    for q in members(g):
     q=q.SimplifyPreserveTopology(.00035)
     if q.GetArea()<.002:continue
     if q.GetGeometryName()!='POLYGON':allParts=[];break
     rings=serial(q);v=unpack(rings)
     if not v.IsValid():
      repaired=v.Buffer(0)
      if repaired.GetGeometryName()!='POLYGON':allParts=[];break
      rings=serial(repaired);v=unpack(rings)
     if v.GetGeometryName()!='POLYGON' or not v.IsValid() or abs(v.GetArea()-q.GetArea())>.015:allParts=[];break
     allParts.append((n,rings,v))
   if allParts:
    u=allParts[0][2].Clone()
    for _,_,g in allParts[1:]:u=u.Union(g)
    err=p.SymmetricDifference(u).GetArea();shared=sum(g.GetArea() for _,_,g in allParts)-u.GetArea()
    if err<.08 and shared<.025 and len(allParts)<=12:fit=[[n,r] for n,r,_ in allParts]
 out[i]={'tone':mode,'group':group,'parts':fit}
 audit.append((i,group,mode,profile,int(bool(floors)),round(float(h),2),'/'.join(map(str,sorted({n for n,_ in fit}))) if fit else '',round(coverage,4),round(overlap,4),ratio,confidence,lum,round(area,2),len(fit),method))
 if not fit:rejected.append((i,group,round(coverage,3),n,round(other,3),profile))
 color={'grafito':(45,180,255,255),'claro':(255,230,30,255),'teja':(255,95,20,255)}[mode]
 P=[review(p) for p in row[0]];draw.line(P+[P[0]],fill=color,width=3 if fit else 1)
Image.alpha_composite(a,ov).convert('RGB').save(sys.argv[3])
(ROOT/'src/places/covibar_norte_data.js').write_text('/* PNOA visual roof tone + dominant DGC floor count. */\nconst covibarNorthData='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
with (ROOT/'inventario/COVIBAR-NORTE-v139.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,delimiter=';');w.writerow(['OSM','Grupo','Tono','Perfil anterior','Plantas OSM explicitas','Altura anterior','Plantas DGC aplicadas','Cobertura union DGC','Solape entre niveles','Pixeles filtrados ratio','Dominio tonal','Lum mediana','Superficie','Partes modeladas','Metodo tonal']);w.writerows(sorted(audit))
print('accepted tones',len(out),'partitioned',sum(bool(v['parts']) for v in out.values()),'volumes',sum(len(v['parts']) for v in out.values()),Counter((g,m,n) for _,g,m,_,_,_,n,*_ in audit),'tone-only',len(rejected), 'source parts',len(parts))
print('rejected reasons',Counter((n,round(s,1)) for _,_,s,n,_,_ in rejected).most_common(20))
