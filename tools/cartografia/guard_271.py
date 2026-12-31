import json,sys,math,collections
from pathlib import Path
from osgeo import ogr
R,F=map(Path,sys.argv[1:])
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);t=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:t.AddPoint_2D(x,z)
 t.CloseRings();p.AddGeometry(t)
 return p if p.IsValid()else p.Buffer(0)
def dec(f,v):return json.JSONDecoder().raw_decode((R/f).read_text().split('const '+v+'=',1)[1])[0]
plants=[]
for i in [227,250,251,253,267]:
 a=dec(f'src/game/jardines{i}_data.js',f'jardines{i}Data');plants.extend((t[0],t[1],t[2]+.3)for rows in a.values()for t in rows)
for f in ['sector','expansion']:
 s=json.load(open(R/'data'/f'{f}.json'));plants.extend((t[0],t[1],2)for t in s['t'])
for rows in dec('src/game/oeste_verde_data.js','westGreenData').values():plants.extend((t[0],t[1],2.7)for t in rows['crowns'])
for rows in dec('src/game/olivar_partija_data.js','olivarPartijaData').values():plants.extend((t[0],t[1],2.7)for t in rows)
# Additional broad guard from hedge candidate source; preserve prior
# approved shapes if this work follows v270.
if (F.parent/'ref270/hedges-selected270.json').exists():
 h=json.load(open(F.parent/'ref270/hedges-selected270.json'))['records']
 for r in h:
  (a,b),(c,d)=r['q'];N=max(2,math.ceil(r['length']/.5));plants.extend((a+(c-a)*i/N,b+(d-b)*i/N,1.0)for i in range(N+1))
out=[];rej=[]
for a in json.load(open(F/'visual271.json')):
 g=poly(a['q']).SymmetricDifference(poly(a['old']));l,r,b,t=g.GetEnvelope();found=False
 for x,z,rad in plants:
  if not(l-rad<x<r+rad and b-rad<z<t+rad):continue
  p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
  if g.Distance(p)<rad:found=True;break
 if found:rej.append(a['sample'])
 else:out.append(a)
(F/'guarded271.json').write_text(json.dumps(out,separators=(',',':')));print('kept',len(out),'reclassified',sum(r['oldProfile']!=r['profile']for r in out),'plant guarded',rej)
