import json,math,xml.etree.ElementTree as ET
from pathlib import Path
src=Path('../rivas08/plaza.osm')
def p(n):
 return [round((float(n.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-float(n.get('lat')))*111132,2)]
ids={'1488822152':'spiral','194707932':'pond','1488822153':'bank','194707914':'bridge'}
nodes={};features={}
for _,e in ET.iterparse(src,events=['end']):
 if e.tag=='node':nodes[e.get('id')]=p(e);e.clear()
 elif e.tag=='way':
  k=ids.get(e.get('id'))
  if k:
   q=[nodes[a.get('ref')] for a in e.findall('nd') if a.get('ref') in nodes]
   if len(q)>1:features[k]=q[:-1] if q[0]==q[-1] else q
  e.clear()
d=json.loads(Path('sector.json').read_text())
d['bella']=features
Path('sector.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print({k:len(q) for k,q in features.items()})
