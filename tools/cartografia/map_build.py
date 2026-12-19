import xml.etree.ElementTree as ET, json, math
from pathlib import Path
src=Path('plaza.osm')
r=ET.parse(src).getroot()
LAT,LON=40.35533355,-3.547585
def tags(n):return {t.get('k'):t.get('v') for t in n.findall('tag')}
def p(lat,lon): return [round((float(lon)-LON)*111320*math.cos(math.radians(LAT)),2),round((LAT-float(lat))*111132,2)]
nodes={n.get('id'):p(n.get('lat'),n.get('lon')) for n in r.findall('node')}
ways={w.get('id'):w for w in r.findall('way')}
def refs(w):return [n.get('ref') for n in w.findall('nd')]
def pts(rr):return [nodes[n] for n in rr if n in nodes]
def rings(parts):
 parts=list(parts)
 while parts:
  line=parts.pop()
  while line[0]!=line[-1]:
   for i,x in enumerate(parts):
    if x[0]==line[-1] or x[-1]==line[-1]:
     if x[-1]==line[-1]: x=x[::-1]
     line+=x[1:];parts.pop(i);break
   else:break
  if len(line)>3 and line[0]==line[-1]:yield line[:-1]
def area(q):return abs(sum(x*q[(i+1)%len(q)][1]-z*q[(i+1)%len(q)][0] for i,(x,z) in enumerate(q)))*0.5
def near(q): return q and min(x for x,z in q)<2370 and max(x for x,z in q)>-440 and min(z for x,z in q)<2520 and max(z for x,z in q)>-1450 and all(abs(x)<2800 and abs(z)<3150 for x,z in q)
def height(t):
 try: return max(3.0,min(40.,float(t['height'].split()[0])))
 except: pass
 try:return max(3.2,min(36.,float(t['building:levels'])*3.1+0.5))
 except:return 9.0 if t.get('amenity') in ('townhall','library') else 6.2 if t.get('building') in ('house','residential','semidetached_house') else 7.5
B=[]; R=[]; P=[]; square=[]; poi=[]; used=set()
def building(q,t,i):
 if near(q) and len(q)>2 and area(q)>8:
  name=t.get('name','')
  special='hall' if i=='266311885' else 'culture' if i=='9314566' else ''
  B.append([q,height(t),special,i])
for rel in r.findall('relation'):
 t=tags(rel)
 if not ('building'in t and t['building']!='no' and t.get('type')=='multipolygon'):continue
 outer=[m.get('ref') for m in rel.findall('member') if m.get('type')=='way' and m.get('role') in ('outer','') and m.get('ref') in ways]
 chunks=[refs(ways[i]) for i in outer if len(refs(ways[i]))>1]
 n0=len(B)
 for q in rings(chunks): building(pts(q),t,rel.get('id'))
 if len(B)>n0:used.update(outer)
width={'primary':9,'secondary':8.5,'tertiary':8,'residential':6,'unclassified':6,'living_street':4.5,'service':3.7,'pedestrian':3.8,'footway':1.7,'path':1.3,'cycleway':2.1,'steps':1.4,'secondary_link':5,'tertiary_link':5,'primary_link':5}
def centroid(q):return [round(sum(p[i] for p in q)/len(q),2) for i in (0,1)]
for wid,w in ways.items():
 t=tags(w); q=pts(refs(w))
 if len(q)<2 or not near(q):continue
 closed=q[0]==q[-1]; polygon=q[:-1] if closed else q
 if wid=='658268334': square=polygon; continue
 if wid=='669596551': poi.append(['RIVAS CENTRO',centroid(polygon)])
 if wid=='266311885': poi.append(['AYUNTAMIENTO',centroid(polygon)])
 if wid not in used and closed and t.get('building','no')!='no' and not str(t.get('layer','0')).startswith('-'):building(polygon,t,wid)
 elif closed and (t.get('landuse') in ('grass','recreation_ground','village_green','forest') or t.get('leisure') in ('park','garden','pitch','playground') or t.get('natural') in ('wood','scrub')):
  if area(polygon)>16: P.append(polygon)
 elif t.get('highway') in width and t.get('tunnel')!='yes' and t.get('area')!='yes':
  ty=t['highway']; R.append([q,width[ty],ty,t.get('name','')])
for q,h,kind,_ in B:
 if kind=='culture':poi.append(['FEDERICO GARCÍA LORCA',centroid(q)]);break
T=[nodes[n.get('id')] for n in r.findall('node') if tags(n).get('natural')=='tree' and near([nodes[n.get('id')]])]
assert square and len(B)>100 and len(R)>100 and len(poi)==3
street={}
for label,key,val in [('bench','amenity','bench'),('lamp','highway','street_lamp')]:
 street[label]=[nodes[n.get('id')] for n in r.findall('node') if tags(n).get(key)==val and near([nodes[n.get('id')]])]
out=dict(street=street,b=B,r=R,p=P,s=square,t=T,poi=poi,origin=[LON,LAT],bounds=[-440,-1450,2370,2520])
Path('sector.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print(f'{len(B)} building outlines, {len(R)} mapped ways, {len(P)} green polygons, {len(T)} actual tree nodes')
print('plaza',centroid(square),poi)
