"""Conservative source-vector clipping, no imagery copied. The game runtime
also protects actual roads, parcels, tree centres and existing surfaces."""
from pathlib import Path
import json,collections
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import unary_union
R=Path('tmp/rivas-v325/GT-Rivas-City');F=Path(__file__).parent
d=json.load(open(F/'path328-candidates.json'));g=unary_union([Polygon(r[0],r[1:]) for r in d['polygons']]);initial=g.area;roi=box(*g.bounds).buffer(5)
D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));P=json.load(open(R/'data/urban_plots.json'))
def fix(p):return p if p.is_valid else p.buffer(0)
roads=[]
for q,w,k,*_ in D['r']+E['r']:
 if len(q)<2 or k not in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') and not k.endswith('_link'):continue
 z=LineString(q)
 if roi.intersects(z):roads.append(z.buffer(w*.5+.35))
buildings=[z.buffer(.3)for q,*_ in D['b']+E['b'] if len(q)>=3 for z in [fix(Polygon(q))]if roi.intersects(z)]
plots=[z.buffer(.2)for q in P['plots'] for z in [fix(Polygon(q[0],q[1:]))]if roi.intersects(z)]
# Only actual current accepted .326 rows (not rejected source candidates).
actual_rows=json.load(open('tmp/ref326trees/qa326-pc.log'))['trees']['rows']
roots=[(r['x'],r['z'],.40 if r['style'] else min(1.0,r['r']*.65))for r in actual_rows]
roots.extend((float(x),float(z),.45)for x,z,*_ in D['t']+E['t'] if roi.intersects(Point(x,z)))
roots.extend((float(x),float(z),.45)for x,z,*_ in json.load(open(R/'inventario/CORE-ARBOLADO-BASE-v230.json'))if roi.intersects(Point(x,z)))
trees=[Point(x,z).buffer(r)for x,z,r in roots if roi.intersects(Point(x,z))]
removed={}
for k,m in [('roads',roads),('buildings',buildings),('plots',plots),('trees',trees)]:
 before=g.area
 if m:g=g.difference(unary_union(m))
 removed[k]=round(before-g.area,6)
parts=[g]if g.geom_type=='Polygon'else [p for p in g.geoms if p.geom_type=='Polygon']
def serial(p):
 p=p.simplify(.003,preserve_topology=True)
 return [[[round(x,3),round(z,3)]for x,z in list(r.coords)[:-1]]for r in [p.exterior,*p.interiors]]
polys=[serial(p)for p in parts if p.area>.15];assert polys
v=unary_union([Polygon(p[0],p[1:])for p in polys]);assert v.is_valid and abs(v.area-g.area)<max(.15,g.area*.0001)
rec={'source':d['source'],'frame':d['frame'],'sourceAreaM2':initial,'clippedAreaM2':v.area,'removed':removed,'polygons':polys,'roots':[r for r in roots if roi.intersects(Point(r[0],r[1]))]}
(F/'camino328-ready.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2))
(F/'camino328_data.js').write_text('const camino328Data='+json.dumps(rec,separators=(',',':'))+';\n')
print('source',initial,'clipped',v.area,'removed',removed,'parts',len(polys),'roots',len(rec['roots']))
