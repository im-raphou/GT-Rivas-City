import json,math,xml.etree.ElementTree as T
from pathlib import Path
p=Path('sector.json');d=json.loads(p.read_text());r=T.parse('plaza.osm')
m={a.get('id'):[round((float(a.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-float(a.get('lat')))*111132,2)] for a in r.findall('node')}
w={e.get('id'):e for e in r.findall('way')}
def coordinates(i):return [m[x.get('ref')] for x in w[i].findall('nd')]
def joined(ids):
 q=[]
 for i in ids:
  s=coordinates(i)
  if q:
   if q[-1]==s[-1]:s.reverse()
   assert q[-1]==s[0]
   s=s[1:]
  q.extend(s)
 return q
north=joined(['1103543885','1559317280','106462819','1559317279','35607538'])[:22]
south=joined(['1103543886','1559317282','35607537','1559317281','106462800'])
d['interchange']={'center':[-210,41],'routes':[
 {'q':north,'width':4.8,'cover':[[-178.71,20.88],[-248.25,52.87]],'lanes':1},
 {'q':south,'width':7.4,'cover':[[-237.12,68.32],[-175.4,28.18]],'lanes':2}],
 'footbridge':coordinates('1102984374')}
sub={tuple(map(tuple, coordinates(i))) for i in ('35607537','106462800','106462819','1103543885')}
d['r']=[a for a in d['r'] if tuple(map(tuple,a[0])) not in sub]
d['poi']=[x for x in d['poi'] if x[0]!='LA ESPIRAL']+[['LA ESPIRAL',[-210,41]]]
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
h=json.load(open('relief.json'))
for r in d['interchange']['routes']:
 print('route')
 for x,z in r['q']:
  i=round((x-h['x0'])/h['step']);j=round((z-h['z0'])/h['step']);print([x,z],h['data'][j*h['cols']+i]/100)
