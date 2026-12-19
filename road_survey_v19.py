"""A-3 carriageways + mapped ramp and OSM lane count within the playable sector."""
import xml.etree.ElementTree as ET,math,json
from pathlib import Path
src=Path('../rivas08/plaza.osm')
def p(n):
 return [round((float(n.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-float(n.get('lat')))*111132,2)]
nodes={};roads=[]
for _,elem in ET.iterparse(src,events=['end']):
 if elem.tag=='node':nodes[elem.get('id')]=p(elem);elem.clear()
 elif elem.tag=='way':
  tags={t.get('k'):t.get('v') for t in elem.findall('tag')}
  if tags.get('highway') in ('motorway','motorway_link'):
   q=[nodes[a.get('ref')] for a in elem.findall('nd') if a.get('ref') in nodes]
   if len(q)>1 and any(-570<x<2420 and -1410<z<2580 for x,z in q):
    c=tags.get('lanes','1' if tags['highway']=='motorway_link' else '2')
    roads.append([elem.get('id'),q,int(c) if c.isdigit() else 2,tags['highway']=='motorway_link',tags.get('ref','A-3')])
  elem.clear()
d=json.loads(Path('sector.json').read_text())
d['motorways']=roads
Path('sector.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print(len(roads),'OSM A3 carriageway segments')
