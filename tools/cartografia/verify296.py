import json,sys,math,collections
from pathlib import Path
from osgeo import ogr
R,F=map(Path,sys.argv[1:]);D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));rows=D['b']+E['b'];r=json.load(open(F/'structures296_candidate.json'));target={x['id']:x for x in r['records']}
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);l=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:l.AddPoint_2D(x,z)
 l.CloseRings();p.AddGeometry(l);return p

def line(q):
 a=ogr.Geometry(ogr.wkbLineString)
 for x,z in q:a.AddPoint_2D(x,z)
 return a
road=[]
for q,w,k,*_ in D['r']+E['r']:
 if k in ('motorway','trunk','primary','secondary','tertiary','unclassified','residential','service','living_street','cycleway')or k.endswith('_link'):road.append(line(q).Buffer(max(.4,w*.5-.25),4))
for id,x in target.items():
 p=poly(x['q']);old=poly(x['old']);assert p.IsValid();n=p.Difference(old);c=sum(q.Intersection(n).GetArea()for q in road if q.Intersects(n));others=[];l,right,t,b=p.GetEnvelope()
 for q,h,k,j,*_ in rows:
  if j==id or len(q)<3:continue
  q=target[j]['q']if j in target else q
  if max(v[0]for v in q)<l or min(v[0]for v in q)>right or max(v[1]for v in q)<t or min(v[1]for v in q)>b:continue
  a=poly(q)
  if not a.IsValid():a=a.Buffer(0)
  if p.Intersects(a):
   A=p.Intersection(a).GetArea()
   if A>.75 or (j in target and A>.025):others.append([j,A])
 print(id,'road new area',c,'other',others);assert c<.1 and not others;x['cmSnap']['newRoadOverlap']=c;x['cmSnap']['otherFootprints']=others
(F/'structures296_candidate.json').write_text(json.dumps(r,ensure_ascii=False,separators=(',',':')))
