"""Small OSM-derived data set for local pavement and intersection detail."""
from pathlib import Path
import math,json,sys,xml.etree.ElementTree as ET
p=Path('sector.json');d=json.loads(p.read_text())
o=ET.parse(sys.argv[1] if len(sys.argv)>1 else 'plaza.osm')
x1,z1,x2,z2=-440,-450,470,490
def tag(a):return {t.get('k'):t.get('v') for t in a.findall('tag')}
def point(a):
 x=(float(a.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355))
 z=(40.35533355-float(a.get('lat')))*111132
 return [round(x,2),round(z,2)]
def close(a):x,z=a;return x1-12<x<x2+12 and z1-12<z<z2+12
nodes={n.get('id'):point(n) for n in o.findall('node')}
poles=[]
for n in o.findall('node'):
 pt=nodes[n.get('id')]
 if not close(pt):continue
 t=tag(n);what=t.get('highway')
 if what in ('stop','give_way') and t.get('traffic_sign:direction')!='backward':poles.append([pt,what])
roads=[]; parking=[]
known={'residential','tertiary','secondary','unclassified','living_street','service','primary','secondary_link','primary_link','tertiary_link'}
match={tuple(tuple(a) for a in v[0]):v[1] for v in d['r']}
for w in o.findall('way'):
 q=[nodes[a.get('ref')] for a in w.findall('nd') if a.get('ref') in nodes]
 if len(q)<2 or not any(close(a) for a in q):continue
 t=tag(w)
 if t.get('amenity')=='parking' and q[0]==q[-1] and t.get('parking') not in ('underground','rooftop','multi-storey'):
  parking.append([q[:-1],t.get('surface','')])
 kind=t.get('highway')
 if kind not in known or t.get('tunnel','no')!='no' or t.get('bridge','no')!='no' or t.get('layer','0') not in ('0',''):continue
 rev=t.get('oneway')=='-1'
 rd='yes' if rev or t.get('oneway')=='yes' or t.get('junction')=='roundabout' else 'no'
 exact=(t.get('width') or '').replace(',','.')
 try: W=max(2.2,min(22,float(exact)))
 except ValueError:
  W=match.get(tuple(tuple(a) for a in q), {'primary':13,'secondary':10,'tertiary':8,'residential':6,'living_street':4,'service':3.7}.get(kind,4.4))
 if not any(math.hypot(a[0]-b[0],a[1]-b[1])>2 for a,b in zip(q,q[1:])):continue
 if rev:q=q[::-1]
 lanes=t.get('lanes','')
 lanes=int(lanes) if lanes.isdigit() else 0
 roads.append([q,round(W,2),kind,rd=='yes',lanes,t.get('surface',''),t.get('junction','')=='roundabout',t.get('name','')])
d['coreRoadSurvey']={'roads':roads,'parking':parking,'signs':poles,'extent':[x1,z1,x2,z2]}
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(len(roads),'OSM streets;',sum(a[4]>0 for a in roads),'with mapped lanes;',len(parking),'parking surfaces;',len(poles),'mapped signs')
