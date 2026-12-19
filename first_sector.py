import json,xml.etree.ElementTree as T,math,itertools
from pathlib import Path
LAT,LON=40.35533355,-3.547585
def local(a):return [round((float(a.get('lon'))-LON)*111320*math.cos(math.radians(LAT)),2),round((LAT-float(a.get('lat')))*111132,2)]
def parse(a):return {t.get('k'):t.get('v') for t in a.findall('tag')}
def central(p):
 x,z=p
 return -440<x<470 and -450<z<490
p=Path('sector.json');d=json.loads(p.read_text());osm=T.parse('plaza.osm').getroot()
pts={a.get('id'):local(a) for a in osm.findall('node')}
wn={x.get('id'):x for x in osm.findall('way')}
def points(i):return [pts[x.get('ref')] for x in wn[i].findall('nd') if x.get('ref') in pts]
fences=[];sidewalk=[];crossings=[];stands=[]
for a in osm.findall('way'):
 id=a.get('id')
 t=parse(a)
 if not (t.get('barrier') in ('fence','wall','guard_rail','kerb','retaining_wall') or t.get('footway') in ('sidewalk','crossing')):continue
 q=points(id)
 if len(q)<2 or not any(map(central,q)) or any(abs(x)>1700 or abs(z)>1700 for x,z in q):continue
 if t.get('barrier') in ('fence','wall','guard_rail','kerb','retaining_wall'):
  fences.append([q,t['barrier'],t.get('fence_type',''),t.get('height','')])
 elif t.get('footway')=='sidewalk' and t.get('bridge','no')=='no': sidewalk.append([q,t.get('surface',''),t.get('segregated','no')])
 elif t.get('crossing')!='unmarked' and t.get('crossing:markings') not in ('no','unmarked'): crossings.append(q)
benches=[];treeInfo=[]
for a in osm.findall('node'):
 id=a.get('id')
 if not central(pts[id]):continue
 t=parse(a)
 if t.get('amenity')=='bench':benches.append([pts[id],t.get('material',''),t.get('backrest','')])
 if t.get('natural')=='tree':treeInfo.append([pts[id],t.get('leaf_type',''),t.get('genus','')])
d['coreDetails']={'fences':fences,'sidewalks':sidewalk,'crossings':crossings,'benches':benches,'treeInfo':treeInfo,
  'beds':[[-40,-27,15,7],[-11,-32,14,6],[-17.5,-17.5,16,10],[-15,-4.5,19,6]],
  'hallBridge':points('1348692735'),'hallSteps':points('1348755679'),'hallFrontWalk':points('1348692736'),'hallRamp':points('1348755681'),
  'shortSteps':[points(i) for i in ('1347772831','1348755673','1348755677')],
  'roundabout':points('1102984370'),'fountain':points('1102984369'),'hallPark':points('658268330')}
d['poi']=[x for x in d['poi'] if x[0] not in ('AYUNTAMIENTO','SIAC','PASARELA AYTO')]
d['poi'] += [['AYUNTAMIENTO',[33.0,27.2]],['SIAC',[-31.5,35]],['PASARELA AYTO',[-49.6,61.8]]]
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
print({k:len(v) for k,v in d['coreDetails'].items()})
