"""Candidate plan for a reviewed visual-only sidewalk correction at Boras.
Use actual emitted asphalt + physical car corridor and exact original sidewalk
triangles. Never infer access; no physical road changes. By default produce a
plan/report only, not a runtime patch. Explicit --accept after scope review.
"""
from pathlib import Path
from shapely import Polygon,LineString,Point,union_all,box
from collections import Counter,defaultdict
import json,sys,math
from clip_helpers315 import uv,poly_parts,top_tri_clip,wall_quad_clip
R,F=map(Path,sys.argv[1:3]);scan=json.load(open(F/'scan315.log'));assert not scan['errors'] and not scan['network'];q=scan['q'];rows=q['rows'];reference=json.load(open(F/'boras-reference.json'))[0];X,Z=reference['x'],reference['z'];D=json.load(open(R/'data/sector.json'))
# Path indices from existing model source at the verified crossing. Confirm
# named public street and two parallel footways, not inferred entrances.
assert D['r'][85][3]=='Calle de Boras' and D['r'][85][2]=='residential';paths={i:LineString(D['r'][i][0])for i in [742,1159]};assert all(D['r'][i][2]=='footway' for i in paths)
actual=json.load(open(F/'analisis315.json'));assert actual
# All observed visual obstacles must trace to one of these public sidewalk
# top source quads; cannot fix an unidentified building/fence or other mesh.
def provenance(r):
 return next((i for i,l in paths.items()if all(l.distance(Point(p))<.0005 for p in r['source'])) ,None)
for a in actual:
 assert a['status']=='occluded' and a['sourceQuad'] and a['sourceQuad']['type']=='top' and a['carriageway'] and a['rise']==0 and provenance(a['sourceQuad']) is not None, a
# Physical curbGrid carriageway: strict distance to current D.r road segments
# below width/2-.24. Use union of rounded segment corridors (polygonal circle
# approximation, tested again by actual game rays), intersect actual rendered
# asphalt triangles. Clip never extends beyond either model roadway support.
supported={'residential','tertiary','secondary','unclassified','living_street','primary','service'};bounds=box(X-38,Z-38,X+38,Z+38);roads=[]
for points,width,k,*_ in D['r']:
 if k not in supported:continue
 for a,b in zip(points,points[1:]):
  if math.dist(a,b)**2<=.05:continue
  r=width*.5-.24
  if r<=0 or min(a[0],b[0])-r>X+38 or max(a[0],b[0])+r<X-38 or min(a[1],b[1])-r>Z+38 or max(a[1],b[1])+r<Z-38:continue
  l=LineString([a,b]);g=l.buffer(r,quad_segs=32)
  if not g.intersects(bounds):continue
  roads.append(g)
asphalt=[]
for a in q['asphalt']:
 p=Polygon([uv(v)for v in a['triangle']]);
 if p.is_valid and p.area>1e-8:asphalt.append(p)
assert roads and asphalt
road=union_all(roads).intersection(union_all(asphalt)).intersection(bounds)
# Select only actual local quads sourced from the identified footways.
affected=[];dropped=[];audit=[];by_source=defaultdict(list)
for r in rows:
 source=provenance(r)
 if source is not None:by_source[(source,tuple(r['source'][0]),tuple(r['source'][1]),r['segment'],r['n'],r['w'])].append(r)
for group,rs in by_source.items():
 tops=[r for r in rs if r['type']=='top'];assert len(tops)==1;top=tops[0];quad=top['quad'];p=Polygon([uv(v)for v in quad]);assert p.is_valid
 if not p.intersects(road) or p.intersection(road).area<.002:continue
 # Only intervention on quads fully inside the captured local source crop.
 if any(math.hypot(v[0]-X,v[2]-Z)>36.75 for v in quad):dropped.append((group,'crop boundary',p.intersection(road).area));continue
 retained=[];newWalls=[];removed=0;total=0
 for t in ((quad[0],quad[1],quad[2]),(quad[0],quad[2],quad[3])):
  a,b,c,d=top_tri_clip(t,road);retained.extend(a);newWalls.extend(b);removed+=c;total+=d
 if removed/total>.62 or not retained:dropped.append((group,'retained walkway less than 38%',removed/total));continue
 # Prevent artificial gap from removing full quad; exact original source keys.
 key=lambda r:'%s|%s|%s|%s|%s|%s'%(','.join(f'{v:.7f}' for p in r['source']for v in p),r['segment'],r['n'],r['w'],r['type'],'' if r['type']=='top' else r['side'])
 affected.append({'key':key(top),'orig':quad,'color':top['color'],'type':'top','tris':retained,'newWalls':newWalls,'source':top['source'],'footwayIndex':group[0],'removedArea':removed,'oldArea':total});
 for r in rs:
  if r['type']!='wall':continue
  a,b,c=wall_quad_clip(r['quad'],road)
  if b>1e-5:affected.append({'key':key(r),'orig':r['quad'],'color':r['color'],'type':'wall','tris':a,'newWalls':[],'source':r['source'],'footwayIndex':group[0],'removedLength':b,'oldLength':c})
 audit.append({'group':group,'removedArea':removed,'oldArea':total,'newWallSegments':len(newWalls),'boundaryAtCrop':min(math.hypot(v[0]-X,v[2]-Z)for v in quad)})
keys=[a['key']for a in affected];assert len(keys)==len(set(keys));covered=[]
# Confirm every previously obscured probe has a specific top patch and is
# inside the actual roadway polygon; no arbitrary polygon paint mask.
for row in actual:
 r=row['sourceQuad'];key=','.join(f'{v:.7f}'for p in r['source']for v in p)+f'|{r["segment"]}|{r["n"]}|{r["w"]}|top|';assert key in keys,(row,key)
 probe=next(p for p in q['probes'] if [p[k]for k in ('k','f','w')]==row['probe']);assert road.covers(Point(probe['x'],probe['z']));covered.append(row['probe'])
# Report continuity at intervention boundary for human review; no automatic
# acceptance based solely on the 45 stripe probes.
plan={'verifiedSourceProvenance':True,'patches':affected,'audit':audit,'excluded':dropped,'occludedProbesCovered':covered,'source':'OSM current D.r / actual generated road and curb support; PNOA public visual check; local model alignment, not an engineering survey','roadArea':road.area}
(F/'boras-clip-plan315.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n')
print('patches',len(affected),'top',sum(a['type']=='top'for a in affected),'wall',sum(a['type']=='wall'for a in affected),'removed m2',sum(a.get('removedArea',0)for a in affected),'removed curb m',sum(a.get('removedLength',0)for a in affected),'excluded',dropped,'covered',len(covered))
print('footways',Counter(a['footwayIndex']for a in affected),'newWallSegments',sum(len(a['newWalls'])for a in affected))
if '--accept' in sys.argv:
 assert not any(a[1]!='crop boundary' for a in dropped),'unresolved sidewalk continuity'
 (F/'boras-clip315.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':')))
