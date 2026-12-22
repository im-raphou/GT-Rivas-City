"""Verify serialized roof partitions against original OSM footprints (GDAL/OGR)."""
from pathlib import Path
import json
from osgeo import ogr
from collections import Counter
root=Path(__file__).resolve().parents[1]
src=json.loads((root/'data/sector.json').read_text())
cfg=json.loads((root/'src/places/almendros_cuerpos_data.js').read_text().split('=',1)[1].strip().rstrip(';'))
envelopes={b[3]:b[0] for b in src['b']}
def poly(q):
    p=q+[q[0]] if q[0]!=q[-1] else q
    return ogr.CreateGeometryFromWkt('POLYGON (('+','.join(f'{x} {z}' for x,z in p)+'))')
count=Counter(); worst=0
for key,v in cfg.items():
    if len(v)<3:continue
    group,parts,axis=v
    outline=poly(envelopes[key]); assert outline.IsValid()
    union=None; sum_area=0
    for level,q in parts:
        patch=poly(q); assert 1<=level<=3 and patch.IsValid(), (key,level)
        union=patch.Clone() if union is None else union.Union(patch)
        sum_area+=patch.GetArea()
    gap=outline.SymDifference(union).GetArea(); overlap=sum_area-union.GetArea()
    assert gap<.003 and overlap<.002,(key,gap,overlap)
    worst=max(worst,gap); count[group]+=1
assert sorted(count.values())==[9,9,13],count
print(dict(count),'max footprint difference',worst)
