"""Public OSM residential multipolygon geometry only.
Raw API XML stays outside the distributed project. Validate enclosure,
old outline agreement, and no competing building. Retain the old collider.
"""
import json,sys,math
from pathlib import Path
from collections import defaultdict
from xml.etree import ElementTree as ET
from osgeo import ogr,osr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
src=osr.SpatialReference();src.ImportFromEPSG(4326);src.SetAxisMappingStrategy(0)
dst=osr.SpatialReference();dst.ImportFromEPSG(25830);dst.SetAxisMappingStrategy(0)
transform=osr.CoordinateTransformation(src,dst)
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  g=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:g.AddPoint_2D(a,b)
  g.CloseRings();p.AddGeometry(g)
 return p
def cell(g):
 l,r,t,b=g.GetEnvelope()
 return [(x,z) for x in range(math.floor(l/60),math.floor(r/60)+1) for z in range(math.floor(t/60),math.floor(b/60)+1)]
base=inv.load('expansion')['b'];allrows=inv.load('sector')['b']+base
game={r[3]:r for r in base}
massgrid=defaultdict(list);buildings=[]
for q,h,k,i,profile,floors,*_ in allrows:
 if len(q)<3:continue
 p=poly(q)
 if not p.IsValid():continue
 j=len(buildings);buildings.append((p,i,profile))
 for c in cell(p):massgrid[c].append(j)
def rings(g):
 return [[[round(x,3),round(z,3)] for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]] for i in range(g.GetGeometryCount())]
out={};rejected={}
def merge_chains(chains):
 # join split relation members only on an identical endpoint node
 result=[];todo=list(chains)
 while todo:
  q=list(todo.pop(0))
  while q[0]!=q[-1]:
   for i,w in enumerate(todo):
    if q[-1]==w[0]:q+=w[1:];todo.pop(i);break
    if q[-1]==w[-1]:q+=w[-2::-1];todo.pop(i);break
   else:raise ValueError('open member')
  result.append(q)
 return result
for file in sorted(Path(sys.argv[1]).glob('*-full.xml')):
 i=file.name.split('-')[0];g=ET.parse(file).getroot()
 rel=next((x for x in g.findall('relation') if x.get('id')==i),None)
 if rel is None or i not in game:continue
 tags={x.get('k'):x.get('v') for x in rel.findall('tag')}
 if tags.get('building') not in ['apartments','residential','house','terrace'] or tags.get('amenity'):continue
 way={x.get('id'):[n.get('ref') for n in x.findall('nd')] for x in g.findall('way')}
 node={x.get('id'):[float(x.get('lon')),float(x.get('lat'))] for x in g.findall('node')}
 def ring(points):return [[round(n,3) for n in inv.local(*transform.TransformPoint(*node[ref])[:2])] for ref in points[:-1]]
 try:
  ext=merge_chains([way[x.get('ref')] for x in rel.findall('member') if x.get('role')=='outer' and x.get('type')=='way'])
  interiors=merge_chains([way[x.get('ref')] for x in rel.findall('member') if x.get('role')=='inner' and x.get('type')=='way'])
  if len(ext)!=1:raise ValueError('multi outer')
  q,h,k,_,profile,floors,*_=game[i]
  p=poly(q);q0=poly(ring(ext[0]))
  if not p.IsValid() or not q0.IsValid():raise ValueError('invalid outer')
  iou=p.Intersection(q0).GetArea()/p.Union(q0).GetArea()
  if iou<.955:raise ValueError('outer mismatch %.3f'%iou)
  holes=[]
  for w in interiors:
   r=poly(ring(w))
   if not r.IsValid() or not p.Contains(r) or r.GetArea()<12 or r.Buffer(-.55,4).GetArea()<4:continue
   overlaps=[]
   for j in {k for c in cell(r) for k in massgrid.get(c,())}:
    b,id,pr=buildings[j]
    if id==i or not b.Intersects(r):continue
    a=b.Intersection(r).GetArea()
    if a>max(1.0,r.GetArea()*.018):overlaps.append((id,a))
   if not overlaps:holes.append(rings(r)[0])
  if not holes:raise ValueError('no eligible enclosed inner')
  ph=poly(q,holes)
  if not ph.IsValid():raise ValueError('invalid final')
  area=p.GetArea()-ph.GetArea()
  if area<12 or area/p.GetArea()>.65:raise ValueError('hole area')
  out[i]={'id':i,'iou':round(iou,6),'area':round(area,3),'outline':rings(p)[0],'holes':holes,'height':h,'floors':floors,'sector':inv.sector(*inv.center(q)),'center':inv.center(q),'profile':profile,'source':'OSM'}
 except (ValueError,KeyError) as e:rejected[i]=str(e)
Path(sys.argv[2]).write_text(json.dumps(out,indent=2))
print('Accepted topology before photo review',len(out),'rejected',rejected)
for i,o in out.items():print(i,o['sector'],o['area'],len(o['holes']),o['floors'])
