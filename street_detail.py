import math,json,xml.etree.ElementTree as T
from pathlib import Path
LAT,LON=40.35533355,-3.547585
def local(a):return [round((float(a.get('lon'))-LON)*111320*math.cos(math.radians(LAT)),2),round((LAT-float(a.get('lat')))*111132,2)]
def parse(a):return {t.get('k'):t.get('v') for t in a.findall('tag')}
p=Path('sector.json');d=json.loads(p.read_text());l,t,r,b=d['bounds'];osm=T.parse('plaza.osm').getroot()
pts={a.get('id'):local(a) for a in osm.findall('node')}
cross=[]
for a in osm.findall('node'):
 tags=parse(a)
 if tags.get('highway')!='crossing' and tags.get('railway')!='crossing':continue
 if tags.get('crossing') in ('unmarked','informal','no') or tags.get('crossing:markings') in ('no','unmarked'):continue
 if tags.get('railway') in ('crossing','level_crossing') and tags.get('highway')!='crossing':continue
 x,z=pts[a.get('id')]
 if l<x<r and t<z<b:cross.append([x,z])
park=[]
for a in osm.findall('way'):
 tags=parse(a)
 if tags.get('amenity')!='parking' or tags.get('parking') not in ('surface','street_side',None) or tags.get('access') in ('private','no','customers'):continue
 q=[pts[t.get('ref')] for t in a.findall('nd') if t.get('ref') in pts]
 if len(q)<5 or q[0]!=q[-1]:continue
 if not any(l<x<r and t<z<b for x,z in q):continue
 if not all(abs(x)<2800 and abs(z)<3150 for x,z in q):continue
 park.append(q[:-1])
d['streetDetails']={'crossings':cross,'publicParking':park,'futuraStalls':[
 [[1818.3,1540],[1854,1525.7]],[[1827.5,1557.5],[1862.7,1543.4]],[[1840.1,1572.4],[1874,1559.7]],
 [[1930.4,1478.9],[1957.6,1540.0]],[[1944.8,1472.6],[1971.7,1533.4]],[[1960.5,1466.1],[1987.9,1527.1]],[[1976.0,1459.3],[1998.5,1510.0]]]}
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(len(cross),'mapped pedestrian crossing nodes with marking information or no contrary tag;',len(park),'public surface parking polygons')
