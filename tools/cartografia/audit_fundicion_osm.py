"""Audit the chosen Fundición circuit against public OSM extracts. ODbL 1.0."""
import collections,json,math,sys,xml.etree.ElementTree as ET
from pathlib import Path
assert sys.argv[1:], "Pasa dos extractos de OpenStreetMap .osm que cubran las cuatro vias documentadas en historial/TRAFICO-FUNDICION.md."
roots=[ET.parse(p).getroot() for p in sys.argv[1:]]
objects=lambda what:{n.get('id'):n for x in roots for n in x.findall(what)}
nodes,ways,relations=(objects(k) for k in ('node','way','relation'))
tags=lambda x:{v.get('k'):v.get('v') for v in x.findall('tag')}
loop=next(c for c in json.loads(Path('data/traffic.json').read_text()) if c['name']=='FUNDICIÓN')
lat,lon=40.35533355,-3.547585
local=lambda n:[round((float(n.get('lon'))-lon)*111320*math.cos(math.radians(lat)),2),round((lat-float(n.get('lat')))*111132,2)]
ids=loop['nodeIds']
assert ids[0]==ids[-1] and [local(nodes[i]) for i in ids]==loop['points']
G=collections.defaultdict(list)
for wid in loop['osmWays']:
 w=ways[wid]; t=tags(w); refs=[nd.get('ref') for nd in w.findall('nd')]
 assert t['highway']=='residential' and t.get('layer','0') in ('0','0.0','+0')
 assert all(t.get(k,'no')=='no' for k in ('bridge','tunnel','covered'))
 assert all(t.get(k) not in ('no','private','customers') for k in ('access','motor_vehicle','vehicle'))
 print(wid,t['name'],t.get('oneway','bidirectional'))
 for a,b in zip(refs,refs[1:]):
  if t.get('oneway') not in ('-1','reverse'):G[a,b].append(wid)
  if t.get('oneway') not in ('yes','true','1') and t.get('junction') not in ('circular','roundabout'):G[b,a].append(wid)
chosen=[]
for a,b in zip(ids,ids[1:]):
 assert len(G[a,b])==1,(a,b,G[a,b])
 chosen.append(G[a,b][0])
checked=0
for rel in relations.values():
 t=tags(rel)
 if not(t.get('type')=='restriction' and not t.get('except') and not t.get('restriction:conditional')):continue
 m=collections.defaultdict(list)
 for e in rel.findall('member'):m[e.get('role')].append((e.get('type'),e.get('ref')))
 if not all(len(m[k])==1 for k in ('from','via','to')) or m['via'][0][0]!='node':continue
 start,via,end=(m[k][0][1] for k in ('from','via','to'))
 rule=t.get('restriction:motor_vehicle',t.get('restriction',''))
 for i,at in enumerate(ids[:-1]):
  if at!=via or start!=chosen[(i-1)%len(chosen)]:continue
  checked+=1
  assert (not rule.startswith('only_') or chosen[i]==end) and (not rule.startswith('no_') or chosen[i]!=end),rel.get('id')
print(f'PASS {len(chosen)} directed OSM edges; {len(set(chosen))} residential ways on ground; {checked} applicable unconditional node turns; closed physical loop.')
