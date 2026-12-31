"""Choose entire continuous affected source walkway components containing
actual occlusion probes, not unrelated road/crop edges. Reject connections to
unresolved retained-width/crop-boundary cases rather than truncate them.
"""
from pathlib import Path
import json,sys,math
from shapely import Polygon
F=Path(sys.argv[1]);plan=json.load(open(F/'boras-clip-plan315.json'));a=json.load(open(F/'analisis315.json'));rows=[r for r in plan['patches'] if r['type']=='top'];keys=set()
for x in a:
 r=x['sourceQuad'];keys.add(','.join(f'{v:.7f}'for q in r['source']for v in q)+f'|{r["segment"]}|{r["n"]}|{r["w"]}|top|')
polys=[Polygon([(v[0],v[2])for v in r['orig']])for r in rows];graph={i:[]for i in range(len(rows))}
for i,r in enumerate(rows):
 for j in range(i):
  if r['footwayIndex']==rows[j]['footwayIndex'] and polys[i].distance(polys[j])<.00005 and polys[i].buffer(.0001).intersection(polys[j].buffer(.0001)).area>.000025:graph[i].append(j);graph[j].append(i)
seen=set();parts=[]
for i in graph:
 if i in seen:continue
 group=[];stack=[i];seen.add(i)
 while stack:
  x=stack.pop();group.append(x)
  for y in graph[x]:
   if y not in seen:seen.add(y);stack.append(y)
 parts.append(group)
selected=[];other=[];components=[]
for g in parts:
 roots=[i for i in g if rows[i]['key'] in keys];r0=rows[g[0]];info={'footway':r0['footwayIndex'],'topQuads':len(g),'occludingRoots':len(roots),'removedArea':sum(rows[i]['removedArea']for i in g),'extent':[min(polys[i].bounds[0]for i in g),max(polys[i].bounds[2]for i in g),min(polys[i].bounds[1]for i in g),max(polys[i].bounds[3]for i in g)]};components.append(info)
 if roots:selected.extend(g)
 else:other.extend(g)
# Ensure chosen continuous components are not adjacent to rejected quad of the
# same path. This prevents a sharp change at the reviewed crop boundary or a
# local near-total sidewalk loss from being silently ignored.
for row in plan['excluded']:
 g,reason,n=row;path,A,B,j,N,w=g;dx=B[0]-A[0];dz=B[1]-A[1];L=math.hypot(dx,dz);q=Polygon([(A[0]+t*dx-o*dz/L,A[1]+t*dz+o*dx/L)for t,o in (((j-1)/N,-w/2),(j/N,-w/2),(j/N,w/2),((j-1)/N,w/2))])
 for i in selected:
  if rows[i]['footwayIndex']==path and polys[i].distance(q)<.00005 and polys[i].buffer(.0001).intersection(q.buffer(.0001)).area>.000025:raise ValueError(('selected component adjacent to unresolved',row))
selectedKeys={rows[i]['key'].split('|top|')[0] for i in selected};patches=[r for r in plan['patches']if r['key'].split('|top|' if r['type']=='top' else '|wall|')[0] in selectedKeys]
assert keys<={r['key']for r in patches};assert patches;plan['patches']=patches;plan['componentReview']=components;plan['excludedUnrelatedTopQuads']=len(other);plan['review']='Only complete connected source walkway-overlap groups containing measured occluding roots. No neighboring unresolved same-path quads share boundary with selected groups. Unrelated road corners, crop-boundary sections, and near-degenerate retained widths excluded.'
(F/'boras-clip-connected315.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n')
print('selected',len(patches),'top',len(selected),'other top',len(other),'removedArea',sum(r.get('removedArea',0)for r in patches),'newWalls',sum(len(r['newWalls'])for r in patches),'components',components)
if '--accept' in sys.argv:(F/'boras-clip315.json').write_text(json.dumps(plan,ensure_ascii=False,separators=(',',':')))
