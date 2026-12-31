import json,sys,math
from pathlib import Path
from osgeo import ogr
R=Path(sys.argv[1]);F=Path(sys.argv[2])
def poly(q,holes=()):
 p=ogr.Geometry(ogr.wkbPolygon)
 for ring in [q,*holes]:
  t=ogr.Geometry(ogr.wkbLinearRing)
  for x,z,*_ in ring:t.AddPoint_2D(x,z)
  t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def line(q):
 p=ogr.Geometry(ogr.wkbLineString)
 for x,z,*_ in q:p.AddPoint_2D(x,z)
 return p
def union(a):
 p=None
 for g in a:p=g if p is None else p.Union(g)
 return p
D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));P=json.load(open(R/'data/urban_plots.json'))
rows=D['b']+E['b']; out=[]
def dec(f,v):return json.JSONDecoder().raw_decode((R/f).read_text().split('const '+v+'=',1)[1])[0]
plants=[]
for i in [227,250,251,253,267]:
 a=dec(f'src/game/jardines{i}_data.js',f'jardines{i}Data');plants.extend((t[0],t[1],t[2]+.3)for rows2 in a.values()for t in rows2)
for d in [D,E]:plants.extend((t[0],t[1],2)for t in d['t'])
for rows2 in dec('src/game/oeste_verde_data.js','westGreenData').values():plants.extend((t[0],t[1],2.7)for t in rows2['crowns'])
for rows2 in dec('src/game/olivar_partija_data.js','olivarPartijaData').values():plants.extend((t[0],t[1],2.7)for t in rows2)
if (F.parent/'ref270/hedges-selected270.json').exists():
 for rr in json.load(open(F.parent/'ref270/hedges-selected270.json'))['records']:
  (aa,bb),(cc,dd)=rr['q'];N=max(2,math.ceil(rr['length']/.5));plants.extend((aa+(cc-aa)*i/N,bb+(dd-bb)*i/N,1.0)for i in range(N+1))
for a in json.load(open(F/'comercial284_full.json')):
 id=a['id'];prev=poly(a['old'][0]);parent=union(poly(q[0],q[1:]) for q in a['parent']);parts=[(n,poly(q[0],q[1:]))for n,q in a['fullParts']];u=union(p for n,p in parts);added=parent.Difference(prev);l,r,t,b=parent.GetEnvelope();
 nearby=lambda q:any(l-20<=x<=r+20 and t-20<=z<=b+20 for x,z,*_ in q)
 other=[(row[3],round(parent.Intersection(poly(row[0])).GetArea(),4))for row in rows if row[3]!=id and len(row[0])>=3 and nearby(row[0]) and parent.Intersects(poly(row[0]))];other=[x for x in other if x[1]>.10]
 road=[]
 for q,w,k,*_ in D['r']+E['r']:
  if len(q)<2 or not nearby(q):continue
  if k not in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway','footway','path','pedestrian','steps','track') and not k.endswith('_link'):continue
  z=added.Intersection(line(q).Buffer(w*.5+.35,4)).GetArea()
  if z>.12:road.append([k,round(z,3)])
 plots=[round(added.Intersection(poly(p[0],p[1:])).GetArea(),3) for p in P['plots'] if nearby(p[0]) and added.Intersects(poly(p[0],p[1:]))];plots=[x for x in plots if x>.12]
 plantHits=[]
 for x,z,rad in plants:
  if not(l-rad<x<r+rad and t-rad<z<b+rad):continue
  pp=ogr.Geometry(ogr.wkbPoint);pp.AddPoint_2D(x,z)
  if added.Distance(pp)<rad:plantHits.append([round(x,3),round(z,3),round(rad,2)])
 rec=dict(plantHits=plantHits,id=id,parent=parent.GetArea(),oldArea=prev.GetArea(),union=u.GetArea(),overlap=sum(p.GetArea()for _,p in parts)-u.GetArea(),missing=parent.SymDifference(u).GetArea(),added=added.GetArea(),removed=prev.Difference(parent).GetArea(),other=other,roads=road,plots=plots,levels=sorted(set(n for n,_ in parts)))
 print(rec,flush=True);out.append(rec)
(F/'guard284.json').write_text(json.dumps(out,separators=(',',':')))
