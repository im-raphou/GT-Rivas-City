"""Upper-floor coverage of the proposed courtyard surrounds. No addresses."""
import json,sys,zipfile,math
from pathlib import Path
from collections import defaultdict
from xml.etree import ElementTree as ET
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  g=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:g.AddPoint_2D(a,b)
  g.CloseRings();p.AddGeometry(g)
 return p if p.IsValid() else p.Buffer(0)
a=json.load(open(sys.argv[2]));ids=set(a)
p={i:poly(v['outline'],v['holes']) for i,v in a.items()}
def cells(g):
 l,r,t,b=g.GetEnvelope();return [(x,z) for x in range(math.floor(l/45),math.floor(r/45)+1) for z in range(math.floor(t/45),math.floor(b/45)+1)]
grid=defaultdict(set)
for i,g in p.items():
 for c in cells(g):grid[c].add(i)
by=defaultdict(dict)
with zipfile.ZipFile(sys.argv[1]) as z:
 with z.open(next(n for n in z.namelist() if 'buildingpart.gml' in n.lower())) as f:
  for _,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='BuildingPart':
    nf=o.findtext('.//{*}numberOfFloorsAboveGround','0');pl=o.find('.//{*}exterior/{*}LinearRing/{*}posList')
    if nf.isdigit() and 0<int(nf)<=16 and pl is not None and pl.text:
     vv=list(map(float,pl.text.split()));ps=list(zip(vv[::2],vv[1::2]))
     if len(ps)>=4:
      q=[inv.local(e,n) for e,n in ps];lo=min(x for x,z in q);hi=max(x for x,z in q);bo=min(z for x,z in q);to=max(z for x,z in q)
      ii={i for x in range(math.floor(lo/45),math.floor(hi/45)+1) for z in range(math.floor(bo/45),math.floor(to/45)+1) for i in grid.get((x,z),())}
      if ii:
       holes=[]
       for hh in o.findall('.//{*}interior/{*}LinearRing/{*}posList'):
        v=list(map(float,hh.text.split()));holes.append([inv.local(e,n) for e,n in zip(v[::2],v[1::2])])
       g=poly(q,holes)
       for i in ii:
        if not p[i].Intersects(g):continue
        sec=p[i].Intersection(g)
        if sec.GetArea()>.12:
         n=int(nf);by[i][n]=sec if n not in by[i] else by[i][n].Union(sec)
    o.clear()
   elif k=='featureMember':o.clear()
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def rings(g):return [[[round(x,5),round(z,5)] for x,z,*_ in g.GetGeometryRef(j).GetPoints()[:-1]] for j in range(g.GetGeometryCount())]
def merge(gs):
 out=None
 for g in gs:out=g.Clone() if out is None else out.Union(g)
 return out
def lineLen(g):
 if g.GetGeometryName() in ('LINESTRING','LINEARRING','MULTILINESTRING'):return g.Length()
 if g.GetGeometryName()=='GEOMETRYCOLLECTION':return sum(lineLen(g.GetGeometryRef(j)) for j in range(g.GetGeometryCount()))
 return 0
# Conservative photo-based rooftop tones, NOT material or colour surveys.
tones={'7444173':'arena','7444174':'claro','9300567':'arena','9300568':'claro','14718629':'grafito','14562202':'grafito','14562313':'grafito','16481260':'grafito'}
# For building with no OSM height and insufficient part coverage, dominant
# upper level guides an estimated simplified height; label it approximate.
fallback={'9300567':6,'7444174':7,'14718629':3,'14562202':6}
frames={f['id']:f for f in json.load(open(sys.argv[3]))}
# Broad visible communal garden/paving and pools from photo only. No
# inferred entrances or access. Aggregate surface colours at ground-level.
# Coordinates in the 4 px/m candidate reference frames.
detailPx={
 '9300568':{'water':[[[216,182],[278,197],[273,221],[208,206]]],
             'plant':[[[178,274],[257,287],[252,322],[171,309]]]},
 '7444173':{'water':[[[277,219],[311,216],[316,299],[280,301]]],
             'garden':[[[203,221],[255,217],[264,334],[211,332]]]},
 '9300567':{'garden':[[[207,208],[278,215],[280,289],[203,285]]]},
 '14562313':{'water':[[[160,206],[187,209],[179,263],[155,257]]]},
}
rejectParts=set(sys.argv[4:])
out={};audit={}
for i,v in a.items():
 g=p[i];byN=by[i];rank=sorted([(round(p1.GetArea()/g.GetArea(),5),n) for n,p1 in byN.items()],reverse=True)
 u=merge(byN.values());coverage=u.GetArea()/g.GetArea() if u else 0
 overlap=sum(x.GetArea() for x in byN.values())/g.GetArea()-coverage
 specific=[];reason='';maxN=int(v['floors'] or fallback.get(i,rank[0][1] if rank else 3))
 sig=[n for n,s in byN.items() if s.GetArea()>=max(12,g.GetArea()*.035)]
 if i not in rejectParts and coverage>=.955 and overlap<=.003 and len(sig)>=2 and (not v['floors'] or abs(max(sig)-int(v['floors']))<=2):
  try:
   used=None;clean={}
   for n,chunk in sorted(byN.items(),reverse=True):
    if used is not None:chunk=chunk.Difference(used)
    keep=[x for x in members(chunk) if x.GetArea()>=.8]
    if not keep:continue
    chunk=merge(keep);clean[n]=chunk;used=chunk if used is None else used.Union(chunk)
   if used is None or used.GetArea()/g.GetArea()<.945:raise ValueError('fragments')
   for gap in members(g.Difference(used)):
    if gap.GetArea()<1e-8:continue
    _,_,n=max((lineLen(gap.Boundary().Intersection(t.Boundary())),-gap.Distance(t),n) for n,t in clean.items())
    clean[n]=clean[n].Union(gap)
   allParts=[]
   for n,t in sorted(clean.items()):
    for f in members(t):
     f=f.SimplifyPreserveTopology(.00055)
     for x in members(f):
      if x.GetArea()<.003:continue
      rr=rings(x);vv=poly(rr[0],rr[1:])
      if not vv.IsValid() or abs(vv.GetArea()-x.GetArea())>.018:raise ValueError('invalid serialized')
      for z in members(vv):
       if z.GetArea()>=.003:allParts.append((n,rings(z),z.Clone()))
   if len(allParts)>45 or sum(len(r) for _,rr,_ in allParts for r in rr)>1100:raise ValueError('complexity')
   u=merge([a[2] for a in allParts]);err=g.SymmetricDifference(u).GetArea();shared=sum(a[2].GetArea() for a in allParts)-u.GetArea()
   if err>max(.07,g.GetArea()*.00004) or shared>.025:raise ValueError('serialized gap')
   specific=[[n,rr] for n,rr,_ in allParts]
   reason='DGC multi-level fitted'
  except Exception as e:reason='DGC rejected: '+str(e)
 if not specific:
  specific=[[maxN,[v['outline'],*v['holes']]]]
  reason=('single OSM floor height' if v['floors'] else 'single estimated height guided by DGC dominant levels')+(' (partition excluded by runtime)' if i in rejectParts else '')
 # Detail polygons must be entirely inside one real hole, with safety inset.
 detail={}
 f=frames[i];L,B,R,T=f['bbox']
 holes=[poly(q) for q in v['holes']]
 for kind,qlist in detailPx.get(i,{}).items():
  rr=[]
  for q in qlist:
   x=poly([inv.local(L+u/4,T-z/4) for u,z in q])
   if not any(h.Buffer(-.12,4).Contains(x) for h in holes):print('detail outside courtyard',i,kind);continue
   rr.append(rings(x)[0])
  if rr:detail[kind]=rr
 out[i]={'group':v['sector'],'parts':specific,'tone':tones[i],'holes':v['holes'],'detail':detail}
 audit[i]={'sector':v['sector'],'source':'OSM relation with photo review','outerIoU':v['iou'],'dgcOuterIoU':v.get('dgc_iou'),'holeArea':v['area'],'holeCount':len(v['holes']),'coverage':round(coverage,6),'overlap':round(overlap,6),'levels':rank,'floorPolicy':reason,'renderLevels':sorted(set(n for n,rr in specific)),'parts':len(specific),'detail':detail,'center':v['center']}
 print(i,reason,'coverage',round(coverage,3),'parts',len(specific),'levels',audit[i]['renderLevels'],'detail',list(detail))
(ROOT/'src/places/patios_dgc_data.js').write_text('/* Verified residential courtyard geometry. OSM/DGC and IGN photo review. */\nconst courtyardSurveyData='+json.dumps(out,separators=(',',':'),sort_keys=True)+';\n')
(ROOT/'inventario/PATIOS-RESIDENCIALES-v153.json').write_text(json.dumps(audit,indent=2,ensure_ascii=False)+'\n')
