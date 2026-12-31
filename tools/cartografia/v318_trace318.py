"""Conservative representative public gravel clearing from IGN PNOA and
municipal 2024 gravel leveling report; no aerial image pixels are shipped.
Trace in cropped WMS pixel coordinates, project to existing map coordinates,
then subtract real mapped paths, roadside, footprints, parcels and prior
detailed areas. Inward-only shader mask, not a new walkable surface.
"""
from pathlib import Path
import json,sys,math,statistics
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely import make_valid
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
R=Path(sys.argv[1]);F=Path(__file__).parent
D=json.load(open(R/'data/sector.json'));E=json.load(open(R/'data/expansion.json'));H=json.load(open(R/'data/relief.json'))
e,n,ex,nx,ez,nz=H['georef'];det=ex*nz-ez*nx;L,T=454770,4467630;x0,y0=575,62
def loc(p):
    u,v=p;A=L+(u+x0)/2-e;B=T-(v+y0)/2-n
    return ((nz*A-ez*B)/det,(-nx*A+ex*B)/det)
def pix(p):
    x,z=p
    return ((e+x*ex+z*ez-L)*2-x0,(T-n-x*nx-z*nz)*2-y0)
def poly(q,holes=()): return make_valid(Polygon(q,holes))
def members(g):
    if g.is_empty:return
    if g.geom_type=='Polygon':yield g
    elif g.geom_type in ('MultiPolygon','GeometryCollection'):
        for p in g.geoms:yield from members(p)
def union(gs):
    a=[g for g in gs if not g.is_empty]
    return unary_union(a) if a else Polygon()
# Hand trace from the viewed image. Deliberately omit the screenshot borders,
# woods, southeast planted strip and road. Holes enclose visible shrubs/soil.
outer=[[34,6],[66,6],[75,12],[78,23],[88,30],[97,41],[101,52],[108,59],[99,64],[85,70],[72,76],[63,83],[57,90],[43,94],[35,96],[33,88],[36,78],[36,66],[39,54],[38,43],[33,37],[27,30],[30,20]]
holes=[[[53,56],[57,53],[63,54],[67,59],[65,64],[59,66],[54,63]],[[59,67],[65,65],[69,69],[68,76],[62,78],[58,74]],[[81,57],[86,55],[90,58],[91,64],[86,66],[81,63]]]
raw=poly([loc(p)for p in outer],[[loc(p)for p in h]for h in holes]);assert raw.is_valid and raw.area>500
ROI=raw.buffer(30)
def near(g):return g.intersects(ROI)
roads=[];paths=[]
for q,w,k,*_ in D['r']+E['r']:
    if len(q)<2:continue
    g=LineString(q)
    if not near(g):continue
    if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway')or k.endswith('_link'):roads.append(g.buffer(w*.5+1,quad_segs=4))
    if k in ('footway','path','pedestrian','steps','track','cycleway'):paths.append(g.buffer(w*.5+.7,quad_segs=4))
buildings=union([g.buffer(.35,quad_segs=4)for q,*_ in D['b']+E['b'] if len(q)>=3 for g in [poly(q)]if near(g)])
plots=json.load(open(R/'data/urban_plots.json'))
yards=union([g.buffer(.5,quad_segs=4)for q in plots['plots']for g in [poly(q[0],q[1:])]if near(g)])
edges=union([g.buffer(.6,quad_segs=4)for _,x,z,u,v in plots['edges']for g in [LineString([(x,z),(u,v)])]if near(g)])
def read(name,variable):
    for directory in ('src/game','src/places','src/terrain'):
        p=R/directory/name
        if p.is_file():return json.JSONDecoder().raw_decode(p.read_text().split('const '+variable+'=',1)[1])[0]
    raise ValueError(name)
prior_files=[('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData'),('chopera_courts_data.js','choperaCourtData')]
areas=[read(f,v)for f,v in prior_files]+list(read('oeste_verde_data.js','westGreenData').values())+list(read('ciclo_este_data.js','cycleNet198Data').values())
previous=[g for a in areas for rr in a.get('features',{}).values()for q in rr for g in [poly(q[0],q[1:])]if near(g)]
previous += [g for q in read('suelo300_data.js','soil300Data') for g in [poly(q[0],q[1:])]if near(g)]
oldtree=[Point(t[:2]).buffer(1.0,quad_segs=4)for t in D['t']+E['t']if math.hypot(t[0]-1584.5,t[1]+236.3)<45]
guards={'road':union(roads+paths),'building':buildings,'plot':yards.union(edges),'prior':union(previous).buffer(.2),'trees':union(oldtree)}
p=raw
counts={}
for k,g in guards.items():
    counts[k]=round(p.intersection(g).area,3)
    p=p.difference(g)
p=p.buffer(-.15,quad_segs=4)
out=[]
for g in members(p):
    if g.area<3:continue
    g=g.simplify(.045,preserve_topology=True)
    for h in members(g):
        out.append([[[round(x,3),round(z,3)]for x,z in list(q.coords)[:-1]]for q in [h.exterior,*h.interiors]])
assert out
final=union([poly(q[0],q[1:])for q in out])
assert raw.buffer(.002).covers(final)
for k,g in guards.items():assert final.intersection(g).area<.005,(k,final.intersection(g).area)
im=Image.open(F.parent/'ref317material/ortos/454800-4467000.jpg').convert('RGB');assert im.size==(1320,1320)
crop=im.crop((575,62,701,192));mask=Image.new('L',crop.size);dr=ImageDraw.Draw(mask)
for q in out:
    dr.polygon([pix(p)for p in q[0]],fill=255)
    for rr in q[1:]:dr.polygon([pix(p)for p in rr],fill=0)
a=np.asarray(crop,dtype=np.int16);valid=np.asarray(mask)>0;lum=a.mean(axis=2);rgb=a.max(axis=2)-a.min(axis=2)
# Confirm pale neutral substrate is the dominant class; this is a visual
# corroboration statistic, not a resampled color texture.
pale=(lum>=140)&(lum<=239)&(rgb<=55)
fraction=float((pale&valid).sum()/valid.sum())
median=[int(round(statistics.median(a[:,:,k][valid])))for k in range(3)]
d={'source':'IGN PNOA WMS CC BY 4.0, official 2024 municipal gravel leveling report; approximate hand-traced public gravel clearing only, no imagery copied','official':'https://www.rivasciudad.es/wp-content/uploads/2024/09/RDRC-Septiembre-2024-ok-1.pdf#page=41','sourceFrame':'454800-4467000','bboxEPSG25830':[454770,4466970,455430,4467630],'cropPixels':[575,62,701,192],'tracePixels':outer,'exclusionPixels':holes,'rawArea':round(raw.area,3),'removedAreaByKnownGuard':counts,'area':round(final.area,3),'polygons':out,'paleFraction':fraction,'medianRGB':median,'samplePixels':int(valid.sum()),'tone':'#c3bba8'}
(F/'gravel318.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
# Private inspection outline, never distributed.
dr=ImageDraw.Draw(crop)
for q in out:
    for rr in q:
        dr.line([pix(x)for x in rr+[rr[0]]],fill='#ffd330',width=1)
crop.resize((630,650)).save(F/'preview318.png')
print(json.dumps({k:v for k,v in d.items()if k!='polygons'},ensure_ascii=False))
