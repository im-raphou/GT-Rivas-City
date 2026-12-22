"""Generate La Higuera surface geometry from stored OSM axes + IGN PNOA review.
Run using Python with GDAL/OGR. No aerial pixels are included in output.
"""
import json
from pathlib import Path
from osgeo import ogr
root=Path(__file__).resolve().parents[2]
load=lambda f:json.loads((root/'data'/f).read_text())
d=load('sector.json')
e,n,a,b,c,h=load('citywide.json')['georef']
det=a*h-b*c
def loc(u,v,scale=2):
    K,L=454190+u/scale-e,4468290-v/scale-n
    return ((K*h-L*c)/det,(L*a-K*b)/det)
def geom(q, poly=False):
    s=','.join(f'{x} {z}' for x,z in q)
    return ogr.CreateGeometryFromWkt(('POLYGON (('+s+'))') if poly else ('LINESTRING ('+s+')'))
frame=geom([loc(*p) for p in [(0,1),(650,1),(650,430),(0,430),(0,1)]],True)
def combined(seq):
    acc=ogr.CreateGeometryFromWkt('POLYGON EMPTY')
    for s in seq:
        if not s.IsEmpty(): acc=acc.Union(s)
    return acc
def exposed(q,w):
    return geom(q).Intersection(frame.Buffer(12)).Buffer(w,5).Intersection(frame)
mask=combined(exposed(q,w/2+.63) for q,w,k,*_ in d['r'] if k in ('residential','service','tertiary','secondary','unclassified','living_street','primary','motorway','primary_link','tertiary_link'))
bld=combined(p.Buffer(.23,4) for q,*_ in d['b'] if (p:=geom(q if q[0]==q[-1] else q+[q[0]],True)).IsValid() and frame.Intersects(p))
mask=mask.Union(bld)
def ribbon(i,w):
    return exposed(d['r'][i][0],w/2).Difference(mask)
walking=[2365,2366,2415,2525,2698,2699,2700,2403]
side=[2524,2532]
shared=combined([ribbon(i,1.9) for i in [2366,2415,2525]])
bike=ribbon(2126,2.1).Difference(shared.Buffer(.15,4))
foot=combined([ribbon(i,2.20 if i in (2365,2415) else 1.7) for i in walking]).Difference(bike.Buffer(.025,4))
side=combined([ribbon(i,1.45) for i in side]).Difference(foot).Difference(bike.Buffer(.12,4))
def rings(g):
    if g.GetGeometryName()=='POLYGON':
        if g.GetArea()<.007: return []
        return [[[[round(x,3),round(z,3)] for x,z,*_ in ring.GetPoints()[:-1]] for ring in g]]
    return [p for child in g for p in rings(child)] if g.GetGeometryCount() else []
# Individual crowns recognizable in the publicly mapped strip in this PNOA crop,
# not a species or exact trunk survey. 3 px/m coordinate picks, southwest to northeast.
crowns=[(29,492,2.4),(62,487,3.8),(91,464,3.5),(114,437,3.2),(151,459,3.6),(180,432,3.7),(207,406,3.5),(218,380,3.6),(244,399,4.0),(264,364,4.3),(291,375,3.5),(310,342,3.8),(329,322,3.5),(347,299,3.2),(372,309,3.1),(433,252,4.6),(461,223,4.2),(491,240,4.2),(523,209,4.3),(550,187,4.6),(575,159,5.1),(606,170,4.1),(638,151,4.6),(662,125,5.8),(700,112,5.8),(734,97,5.4),(760,76,6.1),(791,56,4.6)]
shapes={'bike':bike,'paseo':foot,'vereda':side}
features={'shapes':{k:rings(v) for k,v in shapes.items()},
          'coverage':{k:round(v.GetArea(),2) for k,v in shapes.items()},
          'lengths':{k:round(geom(d['r'][i][0]).Intersection(g).Length(),2) for k,i,g in [('bike',2126,bike),('paseo',2365,foot)]},
          'trees':[[round(x,3),round(z,3),rad] for u,v,rad in crowns for x,z in [loc(u,v,3)]],
          'axes':{k:ii for k,ii in [('bike',[2126]),('paseo',walking),('vereda',[2524,2532])]},
          'frame':[list(loc(*uv)) for uv in [(0,1),(650,1),(650,430),(0,430)]],
          'picture':list(loc(256,167))}
(root/'src/places/higuera_corredor_data.js').write_text('const higueraCorridorData='+json.dumps(features,separators=(',',':'))+';\n')
print(features['coverage'],features['lengths'])
