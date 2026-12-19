from pathlib import Path
import xml.etree.ElementTree as T,math,json
p=Path('sector.json');d=json.loads(p.read_text());r=T.parse('plaza.osm')
def pp(a):return [round((float(a.get('lon'))+3.547585)*111320*math.cos(math.radians(40.35533355)),2),round((40.35533355-float(a.get('lat')))*111132,2)]
m={a.get('id'):pp(a) for a in r.findall('node')}
w={e.get('id'):e for e in r.findall('way')}
def points(i):
 q=[m[x.get('ref')] for x in w[i].findall('nd') if x.get('ref') in m]
 return q[:-1] if q[0]==q[-1] else q
d['h2o']={'lake':points('189184510'),'pier':points('189184508'),'cinema':points('365397262'),
 'bldg':[m['11036881203'],m['1998376474'],m['11036881202'],m['12416782858']],
 'futuraDoor':[1903.83,1484.2],'lift':points('1347295178'),'stationApproaches':[points('664094093'),points('664094087')]}
d['poi']=[x for x in d['poi'] if x[0] not in ('H2O CENTRO COMERCIAL','LAGO H2O','METRO RIVAS FUTURA')]+[
 ['H2O CENTRO COMERCIAL',[1796,2045]],['LAGO H2O',[1666,1927]],['METRO RIVAS FUTURA',[1903.83,1484.20]]]
for b in d['b']:
 if b[3]=='54241763':b[1]=15.0;b[2]='h2o';b[4:]=['shops',2,'curved']
 if b[3]=='719397715':b[1]=5.6;b[2]='futura';b[4:]=['institution',1,'flat']
 if b[3] in ('565675153','1455867820','365355704','1074630668'):b[1]=4.6 if b[3]=='1074630668' else 6.1;b[4:]=['shops',1,'flat']
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
