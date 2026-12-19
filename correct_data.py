import json,math,xml.etree.ElementTree as T
from pathlib import Path
p=Path('sector.json');d=json.loads(p.read_text());r=T.parse('plaza.osm')
def pp(a):return [round((float(a.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-float(a.get('lat')))*111132,2)]
m={a.get('id'):pp(a) for a in r.findall('node')}
w={e.get('id'):e for e in r.findall('way')}
def q(i):return [m[x.get('ref')] for x in w[i].findall('nd')]
a=q('320826408');b=q('33720291');c=q('512312886');e=q('33720292')
d['interchange']['overA3']={'q':a+b[1:]+c[1:]+e[1:3],'width':13.6,'span':[b[0],c[-1]],'osm':['33720291','512312886']}
d['interchange']['retaining']=q('1353125219')
h=q('669596554')
bridge_ways={'33720291','512312886'}
d['r']=[a for a in d['r'] if tuple(map(tuple,a[0])) not in {tuple(map(tuple,q(i))) for i in bridge_ways}]
for id,e in w.items():
 t={x.get('k'):x.get('v') for x in e.findall('tag')}
 if t.get('highway') not in ('motorway','motorway_link','trunk','trunk_link'):continue
 a=q(id)
 if len(a)>1 and any(-675<x<200 and -55<z<580 for x,z in a):
  if not any(o[0]==a for o in d['r']):d['r'].append([a,10.5 if t.get('highway') in ('motorway','trunk') else 4.7,t['highway'],t.get('name','')])
d['lorca']={'entrance':m['12476136802'],'opening':[m['12476136802'],[20.94,-7.44],[13.95,-7.34]],'patio':h[:-1] if h[0]==h[-1] else h}
d['poi']=[x for x in d['poi'] if x[0] not in ('McDONALD’S','BAMBÚ / B-27','PASO A-3')]+[["McDONALD’S",[-226,140]],["BAMBÚ / B-27",[-12.79,-55.43]],["PASO A-3",[-364,209]]]
for i in d['b']:
 if i[3]=='658258907':i[1]=4.0;i[2]='mcd';i[4:]=['mcd',1,'flat']
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
