"""Public OSM source for actual branches of Rivas Oeste. No photograph is bundled."""
import json,math,xml.etree.ElementTree as ET
from pathlib import Path
src=Path('../rivas08/plaza.osm')
root=ET.parse(src).getroot()
xy={n.get('id'):[round((float(n.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-float(n.get('lat')))*111132,2)] for n in root.findall('node')}
ways={w.get('id'):w for w in root.findall('way')}
ids={
 'loopIn':['28332093','594724171'],
 'loopOut':['28332074'],
 'westTie':['32195026','320826408'],
 'cityUp':['28332087','238171152','983827072'],
 'cityDown':['104397863'],
 'southLink':['48244105'],
 'eastOuter':['983827070','983935356','983935357'],
 'round':['983827068','984843905','984843906'],
 'service':['665035498','238171167','246343657']
}
def row(id):
 w=ways[id];t={e.get('k'):e.get('v') for e in w.findall('tag')};q=[xy[e.get('ref')] for e in w.findall('nd')];
 return [id,q,int(t.get('lanes','1')),t.get('oneway')=='yes']
P=Path('sector.json');d=json.loads(P.read_text())
d['oeste']={name:[row(id) for id in rows if id in ways] for name,rows in ids.items()}
for name,q in d['oeste'].items():print(name,[[a,n] for a,_,n,_ in q])
P.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
