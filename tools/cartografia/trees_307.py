"""Remove only PNOA-derived false tree estimates clearly on open sports turf.
No mapped OSM tree point removed; two boundary cases retained. Keep candidate
indices for random visual seed order and old placement guards."""
from pathlib import Path
import json,sys
from osgeo import ogr
ROOT=Path(sys.argv[1]);F=Path(__file__).parent
D=json.load(open(ROOT/'data/sector.json'));G=json.load(open(ROOT/'data/relief.json'));e,n,ex,nx,ez,nz=G['georef'];E,N=453600,4467000
j=json.load(open(F/'diamonds307.json'))['pixelTraces']['outer']
p=ogr.Geometry(ogr.wkbPolygon);l=ogr.Geometry(ogr.wkbLinearRing)
for x,y in j:l.AddPoint_2D(x,y)
l.CloseRings();p.AddGeometry(l)
def px(x,z):return ((e+x*ex+z*ez-E+30)*2,(N+630-(n+x*nx+z*nz))*2)
removed=[];deferred=[]
for r in D['coreSurvey']['treeCandidates']:
 x,z=r[:2];u,v=px(x,z);q=ogr.Geometry(ogr.wkbPoint);q.AddPoint_2D(u,v)
 if not p.Contains(q):continue
 dist=q.Distance(p.Boundary());rec={'point':[x,z],'pixel':[round(u,2),round(v,2)],'distanceEdgePx':round(dist,2),'source':'coreSurvey.treeCandidates (estimated)'}
 (removed if dist>=5 else deferred).append(rec)
assert len(removed)==15 and len(deferred)==2
allMapped=D['t']+json.load(open(ROOT/'data/expansion.json'))['t']+[r[0] for r in D['coreDetails']['treeInfo']]
assert not any(r['point']==a[:2]for r in removed for a in allMapped)
keys=[','.join(map(str,r['point']))for r in removed];p=ROOT/'src/places/core_trees.js';s=p.read_text();a='const coreTrees=(()=>{';assert s.count(a)==1;s=s.replace(a,a+'\n const cerroRemoved307=new Set('+json.dumps(keys,separators=(',',':'))+');')
a='const [x,z,r,lift=0]=estimates[i],g=heightAt(x,z)+lift,j=random(x*.13+z*2.7),d=random(i*.39);';b="const [x,z,r,lift=0]=estimates[i];if(cerroRemoved307.has(x+','+z))continue;const g=heightAt(x,z)+lift,j=random(x*.13+z*2.7),d=random(i*.39);";assert s.count(a)==1;s=s.replace(a,b)
a='return {isCore:p=>treeIndex.has(p.join(\',\')),';assert s.count(a)==1;s=s.replace(a,"return {cerroRemoved307,isCore:p=>treeIndex.has(p.join(',')),",1);p.write_text(s)
p=ROOT/'src/game/diamonds307.js';s=p.read_text();a='...coreTrees.positions,';assert s.count(a)==1;s=s.replace(a,"...coreTrees.positions.filter(([x,z])=>!coreTrees.cerroRemoved307.has(x+','+z)),");p.write_text(s)
record={'removed':removed,'deferred':deferred,'reason':'PNOA visible open playing surface, no crown. Only generated coreSurvey candidates, all mapped trees retained. Other random seeds and conservative old occupancy positions unchanged.'};(ROOT/'inventario/DIAMANTES-ARBOLES-v307.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n');print(keys)
